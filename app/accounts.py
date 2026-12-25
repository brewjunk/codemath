"""Accounts that save learning progress: a username and a site-generated 7-digit PIN.

Cryptography is hash-based and symmetric only, so nothing here relies on RSA or elliptic curves
(which a quantum computer would break); Grover's algorithm only halves symmetric strength.

- PIN storage: scrypt(HMAC-SHA256(pepper, pin), salt). The pepper is a secret kept outside the
  database, so a leaked database alone can't be brute-forced, even though a PIN has only 10^7 values.
- Sessions: a random 256-bit token in a cookie; the server stores only SHA-256(token).
- Online guessing: 5 wrong PINs lock the account for 15 minutes, plus per-IP limits.

Progress has the same shape as the browser's localStorage: {topic slug: {"s": 1, "ok": [indices]}}.
It's merged as a union, so nothing is ever lost.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import threading
import time
from pathlib import Path

PIN_DIGITS = 7
USERNAME_RE = re.compile(r"[a-z0-9][a-z0-9_-]{2,19}")
SESSION_DAYS = 30
MAX_FAILS = 5
LOCK_SECONDS = 15 * 60
IP_LOGIN_LIMIT = (30, 3600)   # attempts per window (seconds)
IP_JOIN_LIMIT = (5, 3600)
SCRYPT = dict(n=2 ** 14, r=8, p=1, dklen=32)
MAX_TOPICS, MAX_OK = 500, 64  # bounds on stored progress

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  salt BLOB NOT NULL,
  pin_hash BLOB NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until REAL NOT NULL DEFAULT 0,
  created REAL NOT NULL,
  progress TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash BLOB PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  kind TEXT NOT NULL,
  ip TEXT NOT NULL,
  ts REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS attempts_ip ON attempts(kind, ip, ts);
"""


class AuthError(Exception):
    """A message that is safe to show the user."""


def normalise_username(name: str) -> str:
    return (name or "").strip().lower()


def clean_progress(data) -> dict:
    """Keep only well-formed entries: {slug: {"s": 1, "ok": [small ints]}}."""
    out: dict[str, dict] = {}
    if not isinstance(data, dict):
        return out
    for slug, e in list(data.items())[:MAX_TOPICS]:
        if not (isinstance(slug, str) and re.fullmatch(r"[a-z0-9-]{1,60}", slug) and isinstance(e, dict)):
            continue
        ok = e.get("ok", [])
        ok = sorted({i for i in ok if isinstance(i, int) and not isinstance(i, bool) and 0 <= i < MAX_OK}) if isinstance(ok, list) else []
        out[slug] = {"s": 1, "ok": ok}
    return out


def merge_progress(a: dict, b: dict) -> dict:
    """Union of two progress maps: a topic seen in either is seen; a check answered in either counts."""
    out = {k: {"s": 1, "ok": list(v["ok"])} for k, v in clean_progress(a).items()}
    for k, v in clean_progress(b).items():
        if k in out:
            out[k]["ok"] = sorted(set(out[k]["ok"]) | set(v["ok"]))
        else:
            out[k] = v
    return out


def load_pepper(path: Path, allow_create: bool) -> bytes:
    """The pepper comes from CODEMATH_PEPPER (hex), or a file outside the web root."""
    env = os.environ.get("CODEMATH_PEPPER")
    if env:
        pepper = bytes.fromhex(env)
    elif path.exists():
        pepper = bytes.fromhex(path.read_text().strip())
    elif allow_create:
        path.parent.mkdir(parents=True, exist_ok=True)
        pepper = secrets.token_bytes(32)
        path.write_text(pepper.hex())
        try:
            path.chmod(0o600)
        except OSError:
            pass
    else:
        raise RuntimeError(f"No pepper: set CODEMATH_PEPPER or create {path} (see docs/DEPLOY.md)")
    if len(pepper) < 32:
        raise RuntimeError("The pepper must be at least 32 bytes (64 hex characters)")
    return pepper


class Accounts:
    def __init__(self, db_path: Path, pepper: bytes):
        self.db_path = Path(db_path)
        self.pepper = pepper
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._local = threading.local()
        # A short-lived connection: servers such as Passenger load the app and then fork, and an
        # SQLite connection must not be shared across a fork. Each thread opens its own later.
        init = sqlite3.connect(self.db_path, timeout=10)
        try:
            init.execute("PRAGMA journal_mode = WAL")
            init.executescript(SCHEMA)
        finally:
            init.close()
        self._dummy_salt = secrets.token_bytes(16)

    # ---- plumbing ----
    def _db(self) -> sqlite3.Connection:
        db = getattr(self._local, "db", None)
        if db is None:
            db = sqlite3.connect(self.db_path, timeout=10, isolation_level=None)
            db.execute("PRAGMA foreign_keys = ON")
            self._local.db = (os.getpid(), db)
            return db
        if db[0] != os.getpid():  # inherited through a fork: start afresh in this process
            self._local.db = None
            return self._db()
        db = db[1]
        return db

    def _hash_pin(self, pin: str, salt: bytes) -> bytes:
        keyed = hmac.new(self.pepper, pin.encode(), hashlib.sha256).digest()
        return hashlib.scrypt(keyed, salt=salt, maxmem=64 * 1024 * 1024, **SCRYPT)

    @staticmethod
    def _token_hash(token: str) -> bytes:
        return hashlib.sha256(token.encode()).digest()

    def _rate_limited(self, kind: str, ip: str, limit: tuple[int, int], record: bool = True) -> bool:
        n, window = limit
        now = time.time()
        db = self._db()
        db.execute("DELETE FROM attempts WHERE ts < ?", (now - 86400,))
        count = db.execute("SELECT COUNT(*) FROM attempts WHERE kind = ? AND ip = ? AND ts > ?",
                           (kind, ip, now - window)).fetchone()[0]
        if count >= n:
            return True
        if record:
            db.execute("INSERT INTO attempts (kind, ip, ts) VALUES (?, ?, ?)", (kind, ip, now))
        return False

    # ---- accounts ----
    @staticmethod
    def new_pin() -> str:
        return f"{secrets.randbelow(10 ** PIN_DIGITS):0{PIN_DIGITS}d}"

    def join(self, username: str, ip: str = "") -> str:
        """Create an account and return its PIN (shown once)."""
        name = normalise_username(username)
        if not USERNAME_RE.fullmatch(name):
            raise AuthError("Usernames are 3–20 characters: letters, numbers, - and _.")
        if self._rate_limited("join", ip, IP_JOIN_LIMIT):
            raise AuthError("Too many new accounts from here. Try again later.")
        pin, salt = self.new_pin(), secrets.token_bytes(16)
        try:
            self._db().execute("INSERT INTO users (username, salt, pin_hash, created) VALUES (?, ?, ?, ?)",
                               (name, salt, self._hash_pin(pin, salt), time.time()))
        except sqlite3.IntegrityError:
            raise AuthError("That username is taken. Pick another, or Return to class.") from None
        return pin

    def verify(self, username: str, pin: str, ip: str = "") -> int:
        """Return the user id, or raise AuthError. Constant work whether or not the user exists."""
        name = normalise_username(username)
        pin = (pin or "").strip().replace(" ", "")
        if self._rate_limited("login", ip, IP_LOGIN_LIMIT):
            raise AuthError("Too many attempts from here. Try again later.")
        db = self._db()
        now = time.time()
        # Reserve this attempt atomically *before* the slow hash, so parallel guesses can't
        # all read the same failure count and slip past the lockout.
        db.execute("BEGIN IMMEDIATE")
        try:
            row = db.execute("SELECT id, salt, pin_hash, fails, locked_until FROM users WHERE username = ?", (name,)).fetchone()
            if row and row[4] > now:
                db.execute("COMMIT")
                raise AuthError(f"Too many wrong PINs. Try again in {int((row[4] - now) // 60) + 1} minutes.")
            if row:
                fails = row[3] + 1
                if fails >= MAX_FAILS:
                    db.execute("UPDATE users SET fails = 0, locked_until = ? WHERE id = ?", (now + LOCK_SECONDS, row[0]))
                else:
                    db.execute("UPDATE users SET fails = ? WHERE id = ?", (fails, row[0]))
            db.execute("COMMIT")
        except AuthError:
            raise
        except Exception:
            db.execute("ROLLBACK")
            raise
        salt = row[1] if row else self._dummy_salt
        good = bool(re.fullmatch(rf"\d{{{PIN_DIGITS}}}", pin))
        digest = self._hash_pin(pin if good else "0" * PIN_DIGITS, salt)
        if row and good and hmac.compare_digest(digest, row[2]):
            db.execute("UPDATE users SET fails = 0, locked_until = 0 WHERE id = ?", (row[0],))
            return row[0]
        raise AuthError("That username and PIN don't match.")

    def reset_pin(self, username: str) -> str:
        """Admin: give an account a new PIN, clear its lockout and sign out its devices."""
        name = normalise_username(username)
        db = self._db()
        row = db.execute("SELECT id FROM users WHERE username = ?", (name,)).fetchone()
        if not row:
            raise AuthError(f"No account called {name!r}.")
        pin, salt = self.new_pin(), secrets.token_bytes(16)
        db.execute("UPDATE users SET salt = ?, pin_hash = ?, fails = 0, locked_until = 0 WHERE id = ?",
                   (salt, self._hash_pin(pin, salt), row[0]))
        db.execute("DELETE FROM sessions WHERE user_id = ?", (row[0],))
        return pin

    # ---- sessions ----
    def start_session(self, user_id: int) -> str:
        token = secrets.token_urlsafe(32)  # 256 bits
        self._db().execute("INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)",
                           (self._token_hash(token), user_id, time.time() + SESSION_DAYS * 86400))
        return token

    def session_user(self, token: str | None, touch: bool = True) -> tuple[int, str] | None:
        """(user id, username) for a live session; slides the 30-day expiry forward."""
        if not token or len(token) > 100:
            return None
        db, th, now = self._db(), self._token_hash(token), time.time()
        row = db.execute("SELECT s.user_id, u.username, s.expires FROM sessions s JOIN users u ON u.id = s.user_id "
                         "WHERE s.token_hash = ?", (th,)).fetchone()
        if not row or row[2] < now:
            if row:
                db.execute("DELETE FROM sessions WHERE token_hash = ?", (th,))
            return None
        if touch and row[2] - now < (SESSION_DAYS - 1) * 86400:  # refresh at most daily
            db.execute("UPDATE sessions SET expires = ? WHERE token_hash = ?", (now + SESSION_DAYS * 86400, th))
        return row[0], row[1]

    def end_session(self, token: str | None) -> None:
        if token:
            self._db().execute("DELETE FROM sessions WHERE token_hash = ?", (self._token_hash(token),))

    def purge_expired(self) -> None:
        self._db().execute("DELETE FROM sessions WHERE expires < ?", (time.time(),))

    # ---- progress ----
    def progress(self, user_id: int) -> dict:
        row = self._db().execute("SELECT progress FROM users WHERE id = ?", (user_id,)).fetchone()
        return clean_progress(json.loads(row[0])) if row else {}

    def merge(self, user_id: int, incoming: dict) -> dict:
        """Merge incoming progress into the account (atomically) and return the result."""
        db = self._db()
        db.execute("BEGIN IMMEDIATE")
        try:
            merged = merge_progress(self.progress(user_id), incoming)
            db.execute("UPDATE users SET progress = ? WHERE id = ?", (json.dumps(merged, separators=(",", ":")), user_id))
            db.execute("COMMIT")
        except Exception:
            db.execute("ROLLBACK")
            raise
        return merged

    def clear_progress(self, user_id: int) -> None:
        self._db().execute("UPDATE users SET progress = '{}' WHERE id = ?", (user_id,))

    def summary(self) -> list[tuple[str, str, int]]:
        rows = self._db().execute("SELECT username, created, progress FROM users ORDER BY created").fetchall()
        return [(n, time.strftime("%Y-%m-%d", time.localtime(c)), len(json.loads(p))) for n, c, p in rows]
