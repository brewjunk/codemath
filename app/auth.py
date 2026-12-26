"""Join the class / Return to class: routes, session cookie, progress sync and admin commands.

See accounts.py for the cryptography and DECISIONS.md (10-20) for the reasoning.
"""
from __future__ import annotations

import os
from ipaddress import IPv6Address, ip_address, ip_network
from pathlib import Path
from urllib.parse import urlsplit

import click
from flask import Blueprint, Flask, abort, current_app, g, jsonify, request

from .accounts import SESSION_DAYS, Accounts, AuthError, clean_progress, load_pepper

bp = Blueprint("auth", __name__)
MAX_BODY = 64 * 1024

# Cloudflare's addresses, from https://www.cloudflare.com/ips/ (checked 2026-12-26). If a new range is missing here,
# visitors who come through it share one rate limit; nothing becomes less safe.
CLOUDFLARE = [ip_network(n) for n in """
173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22 141.101.64.0/18 108.162.192.0/18 190.93.240.0/20
188.114.96.0/20 197.234.240.0/22 198.41.128.0/17 162.158.0.0/15 104.16.0.0/13 104.24.0.0/14 172.64.0.0/13 131.0.72.0/22
2400:cb00::/32 2606:4700::/32 2803:f800::/32 2405:b500::/32 2405:8100::/32 2a06:98c0::/29 2c0f:f248::/32
""".split()]


def store() -> Accounts:
    return current_app.extensions["accounts"]


def cookie_name() -> str:
    # __Host- cookies must be Secure, host-only and Path=/ : browsers enforce that, so a subdomain can't plant one.
    return "__Host-cm_session" if current_app.config["COOKIE_SECURE"] else "cm_session"


def _address(text: str | None):
    try:
        ip = ip_address((text or "").strip())
    except ValueError:
        return None
    return getattr(ip, "ipv4_mapped", None) or ip   # ::ffff:1.2.3.4 is 1.2.3.4


def client_ip() -> str:
    """The visitor's address, as the key for the per-IP rate limits.

    The header (CF-Connecting-IP) counts only on a connection from Cloudflare: anyone else can write what they like in it.
    An IPv6 visitor is keyed by their /64 network, because one connection usually has all 2^64 addresses in it.
    """
    peer = _address(request.remote_addr)
    if peer is None:
        return request.remote_addr or ""
    header = current_app.config.get("TRUSTED_IP_HEADER")
    if header and any(peer in network for network in CLOUDFLARE):
        peer = _address(request.headers.get(header)) or peer
    return str(ip_network((int(peer), 64), strict=False)) if isinstance(peer, IPv6Address) else str(peer)


def current_user() -> tuple[int, str] | None:
    if "cm_user" not in g:
        g.cm_user = store().session_user(request.cookies.get(cookie_name()))
    return g.cm_user


def _same_origin() -> None:
    """Block cross-site requests: the Origin header must be ours, and bodies must be JSON
    (a cross-site form can't send application/json without a CORS preflight, which we never answer)."""
    origin = request.headers.get("Origin")
    if origin and urlsplit(origin).netloc != request.host:
        abort(403)
    if request.headers.get("Sec-Fetch-Site") not in (None, "same-origin", "none"):
        abort(403)
    if not request.is_json:
        abort(415)
    if (request.content_length or 0) > MAX_BODY:
        abort(413)


def _body() -> dict:
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def _known(progress) -> dict:
    """Keep only real topics and real quick-check indices, so a client can't fill an account with junk."""
    from . import quiz
    counts = {t.slug: (quiz.count(t.slug) if t.ready and t.quiz else 0)
              for t in current_app.extensions["library"].ordered_all()}
    out = {}
    for slug, e in clean_progress(progress).items():
        if slug in counts:
            out[slug] = {"s": 1, "ok": [i for i in e["ok"] if i < max(counts[slug], 1)]}
    return out


def _set_cookie(resp, token: str):
    resp.set_cookie(cookie_name(), token, max_age=SESSION_DAYS * 86400, path="/",
                    secure=current_app.config["COOKIE_SECURE"], httponly=True, samesite="Lax")
    return resp


def _login(user_id: int, username: str, progress, extra: dict | None = None):
    token = store().start_session(user_id)
    merged = store().merge(user_id, _known(progress))
    return _set_cookie(jsonify({"user": username, "progress": merged, **(extra or {})}), token)


def _error(e: AuthError, status: int = 400):
    return jsonify({"error": str(e)}), status


@bp.post("/api/auth/join")
def join():
    _same_origin()
    data = _body()
    try:
        pin = store().join(str(data.get("username", "")), ip=client_ip())
        uid = store().verify(str(data["username"]), pin, ip=client_ip())
    except AuthError as e:
        return _error(e)
    return _login(uid, str(data["username"]).strip().lower(), data.get("progress"), {"pin": pin})


@bp.post("/api/auth/return")
def return_():
    _same_origin()
    data = _body()
    try:
        uid = store().verify(str(data.get("username", "")), str(data.get("pin", "")), ip=client_ip())
    except AuthError as e:
        return _error(e, 401)
    return _login(uid, str(data["username"]).strip().lower(), data.get("progress"))


@bp.post("/api/auth/logout")
def logout():
    _same_origin()
    store().end_session(request.cookies.get(cookie_name()))
    resp = jsonify({"user": None})
    resp.delete_cookie(cookie_name(), path="/", secure=current_app.config["COOKIE_SECURE"], httponly=True, samesite="Lax")
    return resp


@bp.post("/api/progress")
def sync():
    """Merge the browser's progress into the account and return the union."""
    _same_origin()
    me = current_user()
    if not me:
        return jsonify({"user": None}), 401
    return jsonify({"user": me[1], "progress": store().merge(me[0], _known(_body().get("progress")))})


@bp.post("/api/progress/reset")
def reset():
    _same_origin()
    me = current_user()
    if not me:
        return jsonify({"user": None}), 401
    store().clear_progress(me[0])
    return jsonify({"user": me[1], "progress": {}})


def init_app(app: Flask) -> None:
    production = os.environ.get("CODEMATH_ENV") == "production"
    instance = Path(app.instance_path)
    if app.testing and "ACCOUNTS_DB" not in app.config:
        import secrets, tempfile
        app.config["ACCOUNTS_DB"] = str(Path(tempfile.mkdtemp(prefix="cm-test-")) / "accounts.db")
        app.config.setdefault("PEPPER", secrets.token_bytes(32))
    app.config.setdefault("COOKIE_SECURE", production)
    app.config.setdefault("TRUSTED_IP_HEADER", os.environ.get("CODEMATH_IP_HEADER") or None)
    app.config.setdefault("ACCOUNTS_DB", os.environ.get("CODEMATH_DB") or str(instance / "accounts.db"))
    pepper_file = Path(os.environ.get("CODEMATH_PEPPER_FILE") or instance / "pepper")
    # Locally a pepper is created on first run; in production it must be provided (docs/DEPLOY.md).
    app.extensions["accounts"] = Accounts(Path(app.config["ACCOUNTS_DB"]),
                                          app.config.get("PEPPER") or load_pepper(pepper_file, allow_create=not production))
    app.config.setdefault("MAX_CONTENT_LENGTH", 256 * 1024)
    app.register_blueprint(bp)

    @app.context_processor
    def inject_user():
        me = current_user()
        return {"current_user": me[1] if me else None}

    @app.after_request
    def headers(resp):
        if request.path.startswith("/api/"):
            resp.headers["Cache-Control"] = "no-store"
        elif g.get("cm_user"):
            resp.headers["Cache-Control"] = "private, no-store"  # pages show the username
        resp.headers.setdefault("X-Content-Type-Options", "nosniff")
        resp.headers.setdefault("Referrer-Policy", "same-origin")
        resp.headers.setdefault("X-Frame-Options", "DENY")
        # keep the 30-day cookie in step with the server's sliding expiry
        if g.get("cm_user") and request.path != "/api/auth/logout" and "Set-Cookie" not in resp.headers:
            _set_cookie(resp, request.cookies[cookie_name()])
        return resp

    @app.cli.group("accounts")
    def accounts_cli():
        """Manage learner accounts."""

    @accounts_cli.command("reset-pin")
    @click.argument("username")
    def reset_pin(username):
        """Give USERNAME a new PIN (signs out their devices)."""
        try:
            pin = store().reset_pin(username)
        except AuthError as e:
            raise click.ClickException(str(e))
        click.echo(f"New PIN for {username.lower()}: {pin[:3]} {pin[3:]}  (tell them; it isn't stored anywhere readable)")

    @accounts_cli.command("list")
    def list_users():
        """List accounts with topic counts."""
        for name, created, topics in store().summary():
            click.echo(f"{name:20}  joined {created}  {topics} topics")
