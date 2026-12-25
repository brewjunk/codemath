"""Join / Return / Logout / sync over HTTP (DECISIONS.md 16-19)."""
import pytest

from app import create_app

J = {"Content-Type": "application/json"}


@pytest.fixture()
def app():
    return create_app({"TESTING": True})


def post(c, url, body=None, **headers):
    return c.post(url, json=body or {}, headers=headers)


def test_join_logs_in_merges_guest_progress_and_shows_user(app):
    c = app.test_client()
    r = post(c, "/api/auth/join", {"username": "Ada", "progress": {"limits": {"s": 1, "ok": [0, 1]}}})
    assert r.status_code == 200, r.json
    assert r.json["user"] == "ada" and len(r.json["pin"]) == 7
    assert r.json["progress"] == {"limits": {"s": 1, "ok": [0, 1]}}
    cookie = r.headers["Set-Cookie"]
    assert "HttpOnly" in cookie and "SameSite=Lax" in cookie and "Max-Age=2592000" in cookie
    page = c.get("/").get_data(as_text=True)
    assert "ada" in page and "data-logout" in page
    assert "no-store" in c.get("/").headers["Cache-Control"]


def test_second_device_returns_and_sees_union(app):
    a, b = app.test_client(), app.test_client()
    pin = post(a, "/api/auth/join", {"username": "grace", "progress": {"sets": {"s": 1, "ok": [0]}}}).json["pin"]
    r = post(b, "/api/auth/return", {"username": "GRACE", "pin": pin, "progress": {"rsa": {"s": 1, "ok": [2]}}})
    assert r.status_code == 200
    assert r.json["progress"] == {"sets": {"s": 1, "ok": [0]}, "rsa": {"s": 1, "ok": [2]}}
    r = post(a, "/api/progress", {"progress": {"sets": {"s": 1, "ok": [1]}}})
    assert r.json["progress"]["sets"]["ok"] == [0, 1] and "rsa" in r.json["progress"]


def test_wrong_pin_and_guest_sync(app):
    c = app.test_client()
    pin = post(c, "/api/auth/join", {"username": "alan"}).json["pin"]
    d = app.test_client()
    wrong = str((int(pin) + 1) % 10 ** 7).zfill(7)
    r = post(d, "/api/auth/return", {"username": "alan", "pin": wrong})
    assert r.status_code == 401 and "don't match" in r.json["error"]
    assert post(d, "/api/progress", {"progress": {}}).status_code == 401


def test_logout_revokes_session(app):
    c = app.test_client()
    post(c, "/api/auth/join", {"username": "kurt"})
    assert post(c, "/api/progress", {"progress": {}}).status_code == 200
    token = c.get_cookie("cm_session").value
    assert post(c, "/api/auth/logout").status_code == 200
    assert c.get_cookie("cm_session") is None
    c.set_cookie("cm_session", token)  # a copied cookie no longer works
    assert post(c, "/api/progress", {"progress": {}}).status_code == 401


def test_reset_clears_account_progress(app):
    c = app.test_client()
    post(c, "/api/auth/join", {"username": "emmy", "progress": {"groups": {"s": 1, "ok": [0]}}})
    assert post(c, "/api/progress/reset").json["progress"] == {}
    assert post(c, "/api/progress", {"progress": {}}).json["progress"] == {}


@pytest.mark.parametrize("headers", [{"Origin": "https://evil.example"}, {"Sec-Fetch-Site": "cross-site"}])
def test_cross_site_requests_refused(app, headers):
    c = app.test_client()
    assert post(c, "/api/auth/join", {"username": "mallory"}, **headers).status_code == 403


def test_form_posts_refused(app):
    c = app.test_client()
    assert c.post("/api/auth/join", data={"username": "mallory"}).status_code == 415


def test_admin_reset_pin_command(app):
    c = app.test_client()
    old = post(c, "/api/auth/join", {"username": "barbara"}).json["pin"]
    out = app.test_cli_runner().invoke(args=["accounts", "reset-pin", "barbara"]).output
    new = out.split(":")[1].split("(")[0].replace(" ", "")
    assert len(new) == 7 and new.isdigit()
    assert post(c, "/api/progress", {"progress": {}}).status_code == 401  # devices signed out
    assert post(app.test_client(), "/api/auth/return", {"username": "barbara", "pin": new}).status_code == 200
    assert "barbara" in app.test_cli_runner().invoke(args=["accounts", "list"]).output
    if new != old:
        assert post(app.test_client(), "/api/auth/return", {"username": "barbara", "pin": old}).status_code == 401


def test_secure_cookie_in_production_mode():
    app = create_app({"TESTING": True, "COOKIE_SECURE": True})
    c = app.test_client()
    r = post(c, "/api/auth/join", {"username": "linus"})
    assert r.headers["Set-Cookie"].startswith("__Host-cm_session=") and "Secure" in r.headers["Set-Cookie"]


def test_unknown_topics_and_indices_dropped(app):
    c = app.test_client()
    r = post(c, "/api/auth/join", {"username": "junky", "progress": {
        "limits": {"s": 1, "ok": [0, 3, 4, 40]},  # limits has 4 checks: 4 and 40 aren't real
        "not-a-topic": {"s": 1, "ok": [0]}}})
    assert r.json["progress"] == {"limits": {"s": 1, "ok": [0, 3]}}


def test_oversized_body_refused(app):
    c = app.test_client()
    big = {"username": "big", "progress": {"x" * 50: {"ok": list(range(60))} for _ in range(1)}, "pad": "y" * 300_000}
    assert post(c, "/api/auth/join", big).status_code == 413
