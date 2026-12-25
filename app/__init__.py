from __future__ import annotations

import hashlib
import json
import os
import secrets
from datetime import date
from pathlib import Path

from flask import Flask, abort, jsonify, redirect, render_template, request

from . import auth, quiz
from .content import Library, render_markdown

STATIC = Path(__file__).parent / "static"


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__)
    app.config.update(
        SEND_FILE_MAX_AGE_DEFAULT=60 * 60 * 24 * 30,  # static files are cache-busted below
        JSON_SORT_KEYS=False,
    )
    if test_config:
        app.config.update(test_config)

    library = Library()
    app.extensions["library"] = library
    auth.init_app(app)

    # Cache-busting: /static/css/main.css?v=<hash of file contents>
    asset_cache: dict[str, str] = {}

    @app.template_global()
    def asset(path: str) -> str:
        if path not in asset_cache or app.debug:
            file = STATIC / path
            digest = hashlib.md5(file.read_bytes()).hexdigest()[:8] if file.exists() else "0"
            asset_cache[path] = f"/static/{path}?v={digest}"
        return asset_cache[path]

    @app.template_global()
    def qcount(topic) -> int:
        return quiz.count(topic.slug) if topic.ready and topic.quiz else 0

    @app.template_global()
    def topic_index() -> list[dict]:
        """Every topic in reading order, for the progress script (path map, sidebar, continue link)."""
        return [{"s": t.slug, "u": t.url, "t": t.title, "n": qcount(t), "r": t.ready, "sec": t.section.slug}
                for t in library.ordered_all()]

    @app.context_processor
    def inject():
        topics = [t for s in library.sections for t in s.topics]
        return {
            "sections": library.sections,
            "stages": library.stages,
            "today": date.today().strftime("%A, %B %-d, %Y" if os.name != "nt" else "%A, %B %#d, %Y"),
            "ready_count": sum(t.ready for t in topics),
            "topic_count": len(topics),
        }

    @app.before_request
    def reload_in_debug():
        # Edit a Markdown file, refresh the browser: no restart needed while developing.
        if app.debug and request.endpoint not in ("static", None):
            library.reload_if_changed()

    @app.get("/")
    def home():
        return render_template("home.html")

    @app.get("/<section_slug>")
    def section(section_slug: str):
        s = library.section(section_slug)
        if not s:
            abort(404)
        return render_template("section.html", section=s)

    @app.get("/<section_slug>/formulas")
    def formulas(section_slug: str):
        s = library.section(section_slug)
        if not s or not s.formulas_html:
            abort(404)
        return render_template("formulas.html", section=s)

    @app.get("/<section_slug>/<topic_slug>")
    def topic(section_slug: str, topic_slug: str):
        t = library.topic(section_slug, topic_slug)
        if not t:
            # Topic slugs are unique site-wide, so a topic that moved section keeps working at its old URL.
            moved = next((m for m in library.ordered_all() if m.slug == topic_slug), None)
            if moved:
                return redirect(moved.url, 301)
            abort(404)
        if not t.ready:
            return render_template("coming_soon.html", topic=t), 200
        prev, nxt = library.neighbours(t)
        return render_template("topic.html", topic=t, prev=prev, next=nxt,
                               quiz_count=quiz.count(t.slug) if t.quiz else 0)

    @app.get("/search.json")
    def search_index():
        resp = app.response_class(json.dumps(library.search_index()), mimetype="application/json")
        resp.cache_control.public = True
        resp.cache_control.max_age = 300
        return resp

    # ---- Quick-check API -------------------------------------------------------------

    def _question_payload(slug: str, i: int, seed: int) -> dict:
        q = quiz.generate(slug, i, seed)
        return {
            "index": i,
            "seed": seed,
            "kind": q.kind,
            "prompt": render_markdown(q.prompt)[0],
            "choices": [render_markdown(c)[0] for c in q.choices],
            "placeholder": q.placeholder,
        }

    @app.get("/api/quiz/<slug>/<int:i>")
    def quiz_question(slug: str, i: int):
        if not 0 <= i < quiz.count(slug):
            abort(404)
        seed = request.args.get("seed", type=int)
        if seed is None:
            seed = secrets.randbelow(2**31)
        return jsonify(_question_payload(slug, i, seed))

    @app.post("/api/quiz/<slug>/<int:i>/check")
    def quiz_check(slug: str, i: int):
        if not 0 <= i < quiz.count(slug):
            abort(404)
        data = request.get_json(silent=True) or {}
        try:
            seed = int(data.get("seed"))
        except (TypeError, ValueError):
            abort(400)
        correct, q = quiz.check(slug, i, seed, str(data.get("answer", "")))
        reveal = correct or bool(data.get("reveal"))
        return jsonify({
            "correct": correct,
            "solution": render_markdown(q.solution)[0] if reveal else None,
        })

    @app.errorhandler(404)
    def not_found(_e):
        return render_template("404.html"), 404

    return app
