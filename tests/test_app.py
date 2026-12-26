import re

import pytest

from app import create_app, quiz
from app.content import Library, render_markdown
from app.quiz.answers import check_answer


@pytest.fixture(scope="module")
def client():
    return create_app({"TESTING": True}).test_client()


@pytest.fixture(scope="module")
def library():
    return Library()


# ---------- Content ----------

def test_every_ready_topic_has_a_visualiser_file_and_quiz(library):
    from app import STATIC
    for t in library.ordered():
        if t.visualiser:
            assert (STATIC / "js" / "viz" / f"{t.visualiser}.js").exists(), t.slug
        if t.quiz:
            assert quiz.count(t.slug) > 0, f"{t.slug} says quiz: true but has no generators"


def test_no_orphan_content_files(library):
    known = {(s.slug, t.slug) for s in library.sections for t in s.topics}
    for path in library.root.glob("*/*.md"):
        if path.stem == "formulas":  # section formula sheet, not a topic
            continue
        assert (path.parent.name, path.stem) in known, f"{path} is not listed in sections.yaml"


def test_math_is_protected_from_markdown():
    out, _ = render_markdown("Area $a_1 * b_2 * c$ and $$x_{i}^{*}$$ done")
    assert '<span class="math">a_1 * b_2 * c</span>' in out
    assert '<div class="math display">x_{i}^{*}</div>' in out
    assert "<em>" not in out


def test_rendered_pages_have_no_leftover_dollars(library):
    for t in library.ordered():
        text = re.sub(r'<(span|div) class="math[^"]*">.*?</\1>', "", t.html, flags=re.S)
        assert "$" not in text, f"unbalanced $ in {t.slug}"
        assert "KTXPH" not in t.html, f"math placeholder leaked in {t.slug}"


# ---------- Pages ----------

def test_pages(client, library):
    assert client.get("/").status_code == 200
    for s in library.sections:
        assert client.get(f"/{s.slug}").status_code == 200
        for t in s.topics:
            r = client.get(t.url)
            assert r.status_code == 200, t.url
    assert client.get("/nope").status_code == 404
    assert client.get("/calculus/nope").status_code == 404
    sheets = [s for s in library.sections if s.formulas_html]
    assert len(client.get("/search.json").get_json()) == sum(len(s.topics) for s in library.sections) + len(sheets)


def test_formula_sheets(client, library):
    import re
    for s in library.sections:
        r = client.get(f"/{s.slug}/formulas")
        if not s.formulas_html:
            assert r.status_code == 404
            continue
        assert r.status_code == 200, s.slug
        text = re.sub(r'<(span|div) class="math[^"]*">.*?</\1>', "", s.formulas_html, flags=re.S)
        assert "$" not in text, f"unbalanced $ in {s.slug} formula sheet"
        for link in re.findall(r'href="(/[^"]+)"', s.formulas_html):  # lesson links must resolve
            assert client.get(link).status_code == 200, link


# ---------- Quiz generators ----------

@pytest.mark.parametrize("slug", sorted(quiz.REGISTRY))
def test_generators_accept_their_own_answers(slug):
    for i in range(quiz.count(slug)):
        for seed in range(25):
            q = quiz.generate(slug, i, seed)
            render_markdown(q.prompt); render_markdown(q.solution)
            if q.accept:
                reply = q.accept
            elif q.kind == "vector":
                reply = "(" + ", ".join(str(v) for v in q.answer) + ")"
            else:
                reply = str(q.answer)
            assert quiz.check(slug, i, seed, reply)[0], (slug, i, seed, q.prompt)
            assert quiz.generate(slug, i, seed) == q, "generation must be deterministic"


def test_quiz_api_roundtrip(client):
    q = client.get("/api/quiz/rsa/0?seed=7").get_json()
    real = quiz.generate("rsa", 0, 7)
    r = client.post("/api/quiz/rsa/0/check", json={"seed": q["seed"], "answer": str(real.answer)}).get_json()
    assert r["correct"] and r["solution"]
    r = client.post("/api/quiz/rsa/0/check", json={"seed": 7, "answer": "-1"}).get_json()
    assert not r["correct"] and r["solution"] is None
    assert client.post("/api/quiz/rsa/0/check", json={"seed": "x"}).status_code == 400
    assert client.get("/api/quiz/rsa/99").status_code == 404


# ---------- Answer checking ----------

@pytest.mark.parametrize("user,answer,ok", [
    ("6x^5 - 8x", "6*x^5 - 8*x", True),
    ("2x(3x^4 - 4)", "6*x^5 - 8*x", True),
    ("3cos(3x)", "3*cos(3*x)", True),
    ("3 cos 3x", "3*cos(3*x)", True),
    ("cos(3x)", "3*cos(3*x)", False),
    ("6x(x^2+2)^2", "6*x*(x^2+2)^2", True),
])
def test_expression_equivalence(user, answer, ok):
    assert check_answer("expr", answer, user) is ok


@pytest.mark.parametrize("evil", [
    "__import__('os')", "x.__class__", "eval(1)", "open(x)", "lambda: 1", "x" * 500, "y + 1",
])
def test_expression_parser_rejects_unsafe_input(evil):
    assert check_answer("expr", "x", evil) is False


def test_numbers_and_vectors():
    assert check_answer("number", 0.75, "3/4")
    assert check_answer("number", -2, "−2")
    assert check_answer("vector", (1, -1), "[1 -1]")
    assert not check_answer("vector", (1, -1), "(1, -1, 0)")
    assert not check_answer("number", 3, "abc")
    assert check_answer("vector", (0, 1, 1, 0, 0, 1, 1), "0110011")      # bit strings for codewords
    assert not check_answer("vector", (0, 1, 1, 0, 0, 1, 1), "011001")
    assert not check_answer("vector", (2, 1), "21")


def test_headings_with_math_have_clean_ids_and_toc(library):
    for t in library.ordered():
        assert "ktxph" not in t.html.lower()
        for entry in t.toc:
            assert "ktxph" not in (entry["id"] + entry["name"]).lower(), t.slug


def test_neighbours_survive_concurrent_reload(library):
    stale = library.topic("linear-algebra", "matrix-transformations")
    library.load()  # another request rebuilt the library meanwhile
    fresh = library.topic("linear-algebra", "matrix-transformations")
    assert stale is not fresh
    assert [t.slug for t in library.neighbours(stale)] == [t.slug for t in library.neighbours(fresh)]


def test_home_header_and_footer(client):
    from app import VERSION
    html = client.get("/").get_data(as_text=True)
    assert f'<p class="site-version">V{VERSION}</p>' in html
    assert html.count("data-reset-progress") == 1   # moved here from the footer
    assert "See the maths move" not in html and "Interactive mathematics for" not in html
    assert '<p class="lede">Some simple explanations and toy examples for many of the key concepts in computer science mathematics.</p>' in html
