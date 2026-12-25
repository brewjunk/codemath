"""Content loading: sections.yaml + one Markdown file (with YAML front matter) per topic.

Maths is written in TeX between $...$ (inline) or $$...$$ (display). It is pulled out
before Markdown runs, so Markdown never mangles underscores or asterisks inside
formulas, and put back afterwards as elements that KaTeX renders in the browser.
"""
from __future__ import annotations

import html
import re
import threading
from dataclasses import dataclass, field
from pathlib import Path

import markdown
import yaml

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content"

_DISPLAY = re.compile(r"\$\$(.+?)\$\$", re.S)
_INLINE = re.compile(r"(?<![\\$])\$(?!\s)(.+?)(?<![\s\\])\$(?!\$)")
_TOKEN = "KTXPH{}XHPK"
_TOKEN_RE = re.compile(r"KTXPH(\d+)XHPK")
_FRONT = re.compile(r"\A---\s*\n(.*?)\n---\s*\n", re.S)


@dataclass(eq=False)  # identity equality: topics and sections reference each other
class Topic:
    slug: str
    title: str
    section: "Section"
    summary: str = ""
    group: str = ""  # sub-section heading within the section (consecutive topics share one)
    visualiser: str | None = None
    options: dict = field(default_factory=dict)  # passed to the visualiser as JSON
    quiz: bool = False
    html: str = ""
    toc: list[dict] = field(default_factory=list)
    text: str = ""  # plain text for the search index
    needs: list["Topic"] = field(default_factory=list)  # prerequisites, resolved from slugs after loading
    school: bool = False  # school-level maths: flagged so people who know it can skip it

    @property
    def ready(self) -> bool:
        return bool(self.html)

    @property
    def url(self) -> str:
        return f"/{self.section.slug}/{self.slug}"


@dataclass(eq=False)
class Section:
    slug: str
    title: str
    blurb: str
    icon: str
    short: str = ""
    stage: int = 1
    topics: list[Topic] = field(default_factory=list)
    formulas_html: str = ""  # optional content/<section>/formulas.md
    formulas_toc: list[dict] = field(default_factory=list)
    formulas_text: str = ""

    @property
    def groups(self) -> list[tuple[str, list[Topic]]]:
        """Consecutive topics sharing a group heading, in reading order."""
        out: list[tuple[str, list[Topic]]] = []
        for t in self.topics:
            if out and out[-1][0] == t.group:
                out[-1][1].append(t)
            else:
                out.append((t.group, [t]))
        return out

    @property
    def formulas_url(self) -> str:
        return f"/{self.slug}/formulas"

    @property
    def ready_count(self) -> int:
        return sum(t.ready for t in self.topics)


@dataclass(eq=False)
class Stage:
    n: int
    title: str
    blurb: str
    sections: list[Section] = field(default_factory=list)

    @property
    def topics(self) -> list[Topic]:
        return [t for s in self.sections for t in s.topics]


def render_markdown(source: str) -> tuple[str, list[dict]]:
    """Render Markdown with TeX maths protected. Returns (html, toc)."""
    maths: list[tuple[str, bool]] = []

    def stash(display: bool):
        def _sub(m: re.Match) -> str:
            maths.append((m.group(1).strip(), display))
            return _TOKEN.format(len(maths) - 1)
        return _sub

    source = _DISPLAY.sub(stash(True), source)
    source = _INLINE.sub(stash(False), source)

    md = markdown.Markdown(
        extensions=["extra", "admonition", "toc", "sane_lists"],
        extension_configs={"toc": {"toc_depth": "2-3", "permalink": False}},
    )
    out = md.convert(source)

    def restore(m: re.Match) -> str:
        tex, display = maths[int(m.group(1))]
        tag = "div" if display else "span"
        cls = "math display" if display else "math"
        return f'<{tag} class="{cls}">{html.escape(tex)}</{tag}>'

    # A display formula alone in a paragraph should not be wrapped in <p>.
    out = re.sub(r"<p>\s*(KTXPH\d+XHPK)\s*</p>", r"\1", out)
    # Headings containing maths: drop the placeholder from generated ids…
    out = re.sub(r'id="([^"]*)"', lambda m: 'id="%s"' % _clean_id(m.group(1)), out)
    out = _TOKEN_RE.sub(restore, out)
    # …and give the table of contents a plain name and a version with rendered maths.
    toc = [{
        "id": _clean_id(t["id"]),
        # toc names arrive HTML-escaped; unescape so Jinja escapes exactly once
        "name": html.unescape(_TOKEN_RE.sub(lambda m: maths[int(m.group(1))][0].replace("\\", ""), t["name"])),
        # t["name"] is already escaped; maths become spans that KaTeX renders client-side
        "html": _TOKEN_RE.sub(lambda m: '<span class="math">%s</span>' % html.escape(maths[int(m.group(1))][0]), t["name"]),
    } for t in md.toc_tokens]
    return out, toc


def _clean_id(anchor: str) -> str:
    """Drop maths placeholders from a heading's generated anchor id."""
    return re.sub(r"-+", "-", re.sub(r"ktxph\d+xhpk", "", anchor)).strip("-") or "section"


def _plain(source: str) -> str:
    text = re.sub(r"\$\$.+?\$\$", " ", source, flags=re.S)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[#*_`>\[\]()!|-]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def load_topic_file(path: Path) -> tuple[dict, str]:
    raw = path.read_text(encoding="utf-8")
    m = _FRONT.match(raw)
    if not m:
        raise ValueError(f"{path}: missing YAML front matter")
    return yaml.safe_load(m.group(1)) or {}, raw[m.end():]


class Library:
    """All sections and topics, loaded once."""

    def __init__(self, root: Path = CONTENT_DIR):
        self.root = root
        self.sections: list[Section] = []
        self.stages: list[Stage] = []
        self._topics: dict[tuple[str, str], Topic] = {}
        self._lock = threading.Lock()
        self._signature = self._fingerprint()
        self.load()

    def _fingerprint(self) -> tuple:
        return tuple(sorted((str(p), p.stat().st_mtime_ns) for p in self.root.rglob("*")
                            if p.suffix in (".md", ".yaml")))

    def reload_if_changed(self) -> None:
        """Development helper: rebuild only when a content file was added, removed or edited."""
        sig = self._fingerprint()
        if sig == self._signature:
            return
        with self._lock:
            if sig != self._signature:
                self.load()
                self._signature = sig

    def load(self) -> None:
        # Build into locals and swap at the end, so concurrent readers never see a half-built library.
        spec = yaml.safe_load((self.root / "sections.yaml").read_text(encoding="utf-8"))
        sections: list[Section] = []
        topics: dict[tuple[str, str], Topic] = {}
        stages = {st["n"]: Stage(st["n"], st["title"], st.get("blurb", "")) for st in spec.get("stages", [{"n": 1, "title": ""}])}
        wanted: dict[Topic, list[str]] = {}
        for s in spec["sections"]:
            section = Section(s["slug"], s["title"], s.get("blurb", ""), s.get("icon", ""),
                              s.get("short", s["title"]), stage=s.get("stage", 1))
            stages[section.stage].sections.append(section)
            for t in s["topics"]:
                topic = Topic(slug=t["slug"], title=t["title"], section=section,
                              summary=t.get("summary", ""), group=t.get("group", ""),
                              school=bool(t.get("school", False)))
                wanted[topic] = t.get("needs", [])
                path = self.root / section.slug / f"{topic.slug}.md"
                if path.exists():
                    meta, body = load_topic_file(path)
                    topic.title = meta.get("title", topic.title)
                    topic.summary = meta.get("summary", topic.summary)
                    topic.visualiser = meta.get("visualiser")
                    topic.options = meta.get("options") or {}
                    topic.quiz = bool(meta.get("quiz", False))
                    topic.html, topic.toc = render_markdown(body)
                    topic.text = _plain(body)
                section.topics.append(topic)
                topics[(section.slug, topic.slug)] = topic
            sheet = self.root / section.slug / "formulas.md"
            if sheet.exists():
                raw = sheet.read_text(encoding="utf-8")
                body = load_topic_file(sheet)[1] if raw.startswith("---") else raw  # front matter optional
                section.formulas_html, section.formulas_toc = render_markdown(body)
                section.formulas_text = _plain(body)
            sections.append(section)
        by_slug = {t.slug: t for t in topics.values()}
        for topic, slugs in wanted.items():
            missing = [n for n in slugs if n not in by_slug]
            if missing:
                raise ValueError(f"{topic.url}: unknown prerequisite(s) {missing}")
            topic.needs = [by_slug[n] for n in slugs]
        self.sections, self._topics = sections, topics
        self.stages = [stages[n] for n in sorted(stages)]

    def section(self, slug: str) -> Section | None:
        return next((s for s in self.sections if s.slug == slug), None)

    def topic(self, section: str, slug: str) -> Topic | None:
        return self._topics.get((section, slug))

    def ordered_all(self) -> list[Topic]:
        """Every topic, ready or not, in reading order."""
        return [t for s in self.sections for t in s.topics]

    def ordered(self) -> list[Topic]:
        """Every ready topic in reading order (for prev/next links)."""
        return [t for s in self.sections for t in s.topics if t.ready]

    def neighbours(self, topic: Topic) -> tuple[Topic | None, Topic | None]:
        seq = self.ordered()
        key = (topic.section.slug, topic.slug)
        i = next(k for k, t in enumerate(seq) if (t.section.slug, t.slug) == key)
        return (seq[i - 1] if i else None, seq[i + 1] if i + 1 < len(seq) else None)

    def search_index(self) -> list[dict]:
        items = [
            {"t": t.title, "s": t.section.title, "u": t.url, "d": t.summary,
             "r": t.ready, "x": t.text[:2000]}
            for s in self.sections for t in s.topics
        ]
        items += [
            {"t": f"{s.short or s.title} formula sheet", "s": s.title, "u": s.formulas_url,
             "d": "Every key formula and rule in this section, on one page.", "r": True, "x": s.formulas_text[:2000]}
            for s in self.sections if s.formulas_html
        ]
        return items
