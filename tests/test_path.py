"""Stages, prerequisites and the learning path (DECISIONS.md 1-6)."""
import json
import re

import pytest

from app import create_app
from app.content import Library


@pytest.fixture(scope="module")
def library():
    return Library()


@pytest.fixture(scope="module")
def client():
    return create_app({"TESTING": True}).test_client()


def test_four_stages_in_order(library):
    assert [st.n for st in library.stages] == [1, 2, 3, 4]
    assert [s.slug for st in library.stages for s in st.sections] == [s.slug for s in library.sections], \
        "sections.yaml must list sections in stage order"
    assert all(len(st.sections) <= 5 for st in library.stages)


def test_topic_slugs_unique_and_prerequisites_resolve(library):
    slugs = [t.slug for t in library.ordered_all()]
    assert len(slugs) == len(set(slugs)), "progress is keyed by topic slug, so slugs must be unique site-wide"
    for t in library.ordered_all():
        assert t not in t.needs


def test_ready_prerequisites_come_earlier_in_reading_order(library):
    """A published topic shouldn't depend on a published topic that comes after it, except for known
    forward references that later phases fix (see GAPS.md G9, G39)."""
    known = {("partial-derivatives", "vectors")}
    pos = {t.slug: i for i, t in enumerate(library.ordered_all())}
    late = [(t.slug, n.slug) for t in library.ordered_all() if t.ready for n in t.needs
            if n.ready and pos[n.slug] > pos[t.slug] and (t.slug, n.slug) not in known]
    assert not late, late


def test_home_has_path_with_every_section(client, library):
    html = client.get("/").get_data(as_text=True)
    assert html.count('data-pt-section="') == len(library.sections)
    for st in library.stages:
        assert f'id="stage-{st.n}"' in html


def test_section_path_and_topic_needs(client, library):
    s = library.section("calculus")
    html = client.get("/calculus").get_data(as_text=True)
    assert html.count('data-pt-topic="') == len(s.topics)
    page = client.get("/calculus/limits").get_data(as_text=True)
    for n in library.topic("calculus", "limits").needs:
        assert f'data-need-topic="{n.slug}"' in page


def test_topic_index_matches_library(client, library):
    html = client.get("/").get_data(as_text=True)
    data = json.loads(re.search(r'<script type="application/json" id="cm-topics">(.*?)</script>', html, re.S).group(1))
    assert [d["s"] for d in data] == [t.slug for t in library.ordered_all()]
    assert all(d["n"] > 0 for d in data if d["r"]), "every published topic needs quick checks to count as done"


def test_planned_sections_render(client):
    for slug in ("statistics", "multivariable", "numerical", "computation"):
        assert client.get(f"/{slug}").status_code == 200


def test_moved_topic_redirects(client):
    r = client.get("/logic-proof/countability")
    assert r.status_code == 301 and r.headers["Location"].endswith("/discrete/countability")
    assert client.get("/discrete/countability").status_code == 200
