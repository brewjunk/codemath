"""Account store: PIN hashing, lockout, sessions and progress merging (DECISIONS.md 13-18)."""
import secrets
import sqlite3
import time

import pytest

from app import accounts as A


@pytest.fixture()
def store(tmp_path):
    return A.Accounts(tmp_path / "t.db", secrets.token_bytes(32))


def test_join_generates_seven_digit_pin_and_rejects_duplicates(store):
    pin = store.join("Ada_L", ip="1")
    assert len(pin) == 7 and pin.isdigit()
    with pytest.raises(A.AuthError, match="taken"):
        store.join("ada_l", ip="2")  # usernames are case-insensitive


@pytest.mark.parametrize("bad", ["ab", "a" * 21, "has space", "-dash", "é_accent", ""])
def test_username_rules(store, bad):
    with pytest.raises(A.AuthError, match="Usernames"):
        store.join(bad, ip="1")


def test_pin_never_stored_in_clear_and_needs_pepper(store, tmp_path):
    pin = store.join("grace", ip="1")
    salt, stored = sqlite3.connect(tmp_path / "t.db").execute("SELECT salt, pin_hash FROM users").fetchone()
    assert pin.encode() not in stored and len(stored) == 32
    other = A.Accounts(tmp_path / "t.db", secrets.token_bytes(32))  # same database, different pepper
    with pytest.raises(A.AuthError):
        other.verify("grace", pin, ip="1")
    assert store.verify("grace", pin, ip="1")


def test_verify_accepts_spaces_and_rejects_wrong_or_unknown(store):
    pin = store.join("alan", ip="1")
    uid = store.verify("ALAN", " ".join(pin), ip="1")
    assert isinstance(uid, int)
    with pytest.raises(A.AuthError, match="don't match"):
        store.verify("alan", "0000000" if pin != "0000000" else "1111111", ip="1")
    with pytest.raises(A.AuthError, match="don't match"):
        store.verify("nobody", pin, ip="1")
    with pytest.raises(A.AuthError, match="don't match"):
        store.verify("alan", "abc", ip="1")


def test_lockout_after_five_wrong_pins(store, monkeypatch):
    pin = store.join("edsger", ip="1")
    wrong = str((int(pin) + 1) % 10 ** 7).zfill(7)
    for _ in range(A.MAX_FAILS):
        with pytest.raises(A.AuthError, match="don't match"):
            store.verify("edsger", wrong, ip="x")
    with pytest.raises(A.AuthError, match="Too many wrong PINs"):
        store.verify("edsger", pin, ip="y")  # even the right PIN is refused while locked
    later = time.time() + A.LOCK_SECONDS + 1
    monkeypatch.setattr(A.time, "time", lambda: later)
    assert store.verify("edsger", pin, ip="z")


def test_ip_rate_limits(store, monkeypatch):
    monkeypatch.setattr(A, "IP_JOIN_LIMIT", (2, 3600))
    store.join("usr1", ip="9.9.9.9"); store.join("usr2", ip="9.9.9.9")
    with pytest.raises(A.AuthError, match="Too many new accounts"):
        store.join("usr3", ip="9.9.9.9")
    store.join("usr3", ip="8.8.8.8")
    monkeypatch.setattr(A, "IP_LOGIN_LIMIT", (3, 3600))
    for _ in range(3):
        with pytest.raises(A.AuthError):
            store.verify("usr1", "0000000", ip="7.7.7.7")
    with pytest.raises(A.AuthError, match="Too many attempts"):
        store.verify("usr1", "0000000", ip="7.7.7.7")


def test_sessions_hashed_sliding_and_revocable(store, tmp_path, monkeypatch):
    uid = store.verify("ada", store.join("ada", ip="1"), ip="1")
    tok = store.start_session(uid)
    assert len(tok) >= 43  # 256 bits, url-safe base64
    stored = sqlite3.connect(tmp_path / "t.db").execute("SELECT token_hash FROM sessions").fetchone()[0]
    assert tok.encode() not in stored
    assert store.session_user(tok) == (uid, "ada")
    assert store.session_user("forged") is None and store.session_user(None) is None
    # sliding: a visit after 20 days pushes expiry to 30 days from then
    t0 = time.time()
    monkeypatch.setattr(A.time, "time", lambda: t0 + 20 * 86400)
    assert store.session_user(tok)
    monkeypatch.setattr(A.time, "time", lambda: t0 + 45 * 86400)
    assert store.session_user(tok), "still alive 25 days after the last visit"
    monkeypatch.setattr(A.time, "time", lambda: t0 + 80 * 86400)
    assert store.session_user(tok) is None, "expired 35 days after the last visit"
    monkeypatch.undo()
    tok2 = store.start_session(uid)
    store.end_session(tok2)
    assert store.session_user(tok2) is None


def test_reset_pin_changes_pin_and_signs_out(store):
    old = store.join("barbara", ip="1")
    tok = store.start_session(store.verify("barbara", old, ip="1"))
    new = store.reset_pin("barbara")
    assert store.session_user(tok) is None
    assert store.verify("barbara", new, ip="1")
    if new != old:
        with pytest.raises(A.AuthError):
            store.verify("barbara", old, ip="1")


def test_progress_merge_is_a_union_and_kept(store):
    uid = store.verify("kurt", store.join("kurt", ip="1"), ip="1")
    store.merge(uid, {"limits": {"s": 1, "ok": [0, 2]}, "sets": {"s": 1, "ok": []}})
    merged = store.merge(uid, {"limits": {"s": 1, "ok": [1, 2]}, "rsa": {"s": 1, "ok": [3]}})
    assert merged == {"limits": {"s": 1, "ok": [0, 1, 2]}, "sets": {"s": 1, "ok": []}, "rsa": {"s": 1, "ok": [3]}}
    assert store.progress(uid) == merged


@pytest.mark.parametrize("junk", [None, [], "x", {"Bad Slug!": {"ok": [1]}}, {"ok": "nope"}, {"a": {"ok": [-1, 999, True, "2"]}}])
def test_progress_cleaning_drops_junk(junk):
    cleaned = A.clean_progress(junk)
    assert all(v["ok"] == [] for v in cleaned.values())
    assert "Bad Slug!" not in cleaned


def test_parallel_guesses_cannot_beat_lockout(store):
    """Many simultaneous wrong guesses: no more than MAX_FAILS are ever checked before the lock."""
    import threading
    store.join("target", ip="1")
    checked, results = [], []
    real = store._hash_pin
    store._hash_pin = lambda pin, salt: (checked.append(1), real(pin, salt))[1]
    def guess(i):
        try:
            store.verify("target", f"{i:07d}", ip=f"ip{i}")
        except A.AuthError as e:
            results.append(str(e))
    ts = [threading.Thread(target=guess, args=(i,)) for i in range(20)]
    [t.start() for t in ts]; [t.join() for t in ts]
    assert len(checked) <= A.MAX_FAILS + 1  # +1: a correct guess may land on the locking attempt
    assert sum("Too many wrong PINs" in r for r in results) >= 20 - A.MAX_FAILS - 1


def test_connection_reopens_after_fork(store, monkeypatch):
    store.join("forky", ip="1")
    monkeypatch.setattr(A.os, "getpid", lambda: -1)  # pretend we're a forked child
    assert store.verify("forky", store.reset_pin("forky"), ip="1")
