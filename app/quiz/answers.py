"""Answer checking: numbers, vectors, choices and symbolic expressions."""
from __future__ import annotations

import math
import random
import re
from fractions import Fraction

MAX_LEN = 120
_ALLOWED_CHARS = re.compile(r"^[0-9a-zA-Z+\-*/^().,\s]*$")
_ALLOWED_WORDS = {"x", "e", "pi", "sin", "cos", "tan", "exp", "ln", "log", "sqrt"}


def parse_number(text: str) -> float | None:
    text = text.strip().replace(" ", "").replace("\u2212", "-")
    if not text:
        return None
    try:
        return float(Fraction(text))
    except (ValueError, ZeroDivisionError):
        try:
            return float(text)
        except ValueError:
            return None


def parse_vector(text: str) -> list[float] | None:
    parts = [p for p in re.split(r"[,\s;]+", text.strip().strip("()[]<>")) if p]
    nums = [parse_number(p) for p in parts]
    return None if not nums or None in nums else nums  # type: ignore[return-value]


def _close(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-6)


def parse_expr_safe(text: str):
    """Parse a single-variable expression in x. Input is whitelisted before SymPy sees it."""
    text = text.strip().replace("\u2212", "-")
    if not text or len(text) > MAX_LEN or not _ALLOWED_CHARS.match(text):
        return None
    if any(w not in _ALLOWED_WORDS for w in re.findall(r"[a-zA-Z]+", text)):
        return None
    if "__" in text:
        return None

    import sympy as sp  # imported lazily: SymPy is slow to load
    from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application,
                                            parse_expr, standard_transformations)

    x = sp.Symbol("x")
    local = {"x": x, "e": sp.E, "pi": sp.pi, "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
             "exp": sp.exp, "ln": sp.log, "log": sp.log, "sqrt": sp.sqrt}
    try:
        return parse_expr(text, local_dict=local, global_dict={"__builtins__": {}, **_sympy_globals()},
                          transformations=standard_transformations
                          + (implicit_multiplication_application, convert_xor))
    except Exception:
        return None


def _sympy_globals() -> dict:
    import sympy as sp
    # The names SymPy's generated code needs, and nothing else.
    return {"Integer": sp.Integer, "Float": sp.Float, "Rational": sp.Rational, "Symbol": sp.Symbol}


def exprs_equal(user_text: str, answer_text: str) -> bool:
    import sympy as sp

    user, ans = parse_expr_safe(user_text), parse_expr_safe(answer_text)
    if user is None or ans is None:
        return False
    x = sp.Symbol("x")
    if user.free_symbols - {x}:
        return False
    try:
        if sp.simplify(user - ans) == 0:
            return True
    except Exception:
        pass
    # Numerical fallback at a few random points.
    rng = random.Random(0)
    f_u, f_a = sp.lambdify(x, user, "math"), sp.lambdify(x, ans, "math")
    hits = 0
    for _ in range(8):
        p = rng.uniform(0.3, 2.7)
        try:
            if not _close(complex(f_u(p)).real, complex(f_a(p)).real):
                return False
            hits += 1
        except (ValueError, ZeroDivisionError, OverflowError, TypeError):
            continue
    return hits >= 4


def check_answer(kind: str, answer, response: str) -> bool:
    response = (response or "")[:MAX_LEN]
    if kind == "number":
        n = parse_number(response)
        return n is not None and _close(n, float(answer))
    if kind == "vector":
        v = parse_vector(response)
        return v is not None and len(v) == len(answer) and all(map(_close, v, answer))
    if kind == "choice":
        return response.strip() == str(answer)
    if kind == "expr":
        return exprs_equal(response, str(answer))
    raise ValueError(f"unknown answer kind {kind!r}")
