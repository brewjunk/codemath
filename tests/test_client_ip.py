"""The per-IP rate limits must use an address the visitor can't choose."""
import pytest

from app import create_app
from app import accounts as A
from app.auth import client_ip

CLOUDFLARE_V4, CLOUDFLARE_V6, DIRECT = "172.70.1.2", "2606:4700::1234", "203.0.113.9"


@pytest.fixture()
def app(tmp_path):
    return create_app({"TESTING": True, "ACCOUNTS_DB": str(tmp_path / "a.db"), "PEPPER": b"p" * 32,
                       "TRUSTED_IP_HEADER": "CF-Connecting-IP"})


def seen(app, peer, header=None):
    headers = {"CF-Connecting-IP": header} if header is not None else {}
    with app.test_request_context("/", headers=headers, environ_base={"REMOTE_ADDR": peer}):
        return client_ip()


@pytest.mark.parametrize("peer, header, expected", [
    (CLOUDFLARE_V4, "198.51.100.7", "198.51.100.7"),
    (CLOUDFLARE_V6, "198.51.100.7", "198.51.100.7"),
    ("::ffff:" + CLOUDFLARE_V4, "198.51.100.7", "198.51.100.7"),
    (DIRECT, "198.51.100.7", DIRECT),              # not from Cloudflare: the header is ignored
    ("::ffff:" + DIRECT, "198.51.100.7", DIRECT),
    ("127.0.0.1", "198.51.100.7", "127.0.0.1"),
    (CLOUDFLARE_V4, None, CLOUDFLARE_V4),
    (CLOUDFLARE_V4, "junk", CLOUDFLARE_V4),
    (CLOUDFLARE_V4, "1.2.3.4, 5.6.7.8", CLOUDFLARE_V4),
    (CLOUDFLARE_V4, "2001:db8:1:2:3:4:5:6", "2001:db8:1:2::/64"),   # one visitor, whichever address in it they pick
    ("2001:db8:1:2::9", "198.51.100.7", "2001:db8:1:2::/64"),
])
def test_client_ip(app, peer, header, expected):
    assert seen(app, peer, header) == expected


def test_header_is_ignored_unless_configured(app):
    app.config["TRUSTED_IP_HEADER"] = None
    assert seen(app, CLOUDFLARE_V4, "198.51.100.7") == CLOUDFLARE_V4


@pytest.mark.parametrize("peer, blocked", [(DIRECT, True), (CLOUDFLARE_V4, False)])
def test_faking_the_header_does_not_reset_the_join_limit(app, monkeypatch, peer, blocked):
    monkeypatch.setattr(A, "IP_JOIN_LIMIT", (2, 3600))
    client = app.test_client()
    codes = [client.post("/api/auth/join", json={"username": f"visitor{i}"}, headers={"CF-Connecting-IP": f"198.51.100.{i}"},
                         environ_base={"REMOTE_ADDR": peer}).status_code for i in range(3)]
    assert (codes[2] != codes[0]) is blocked
    assert codes[0] < 300
