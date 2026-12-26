"""Answer checking: numbers, vectors, choices and symbolic expressions."""
from __future__ import annotations

import math
import random
import re
from fractions import Fraction

MAX_LEN = 120
_ALLOWED_CHARS = re.compile(r"^[0-9a-zA-Z+\-*/^().,\s]*$")
_VARS = ("x", "y", "t")
_ALLOWED_WORDS = {"x", "y", "t", "e", "pi", "sin", "cos", "tan", "exp", "ln", "log", "sqrt", "arctan", "atan", "arcsin", "asin"}


def parse_number(text: str) -> float | None:
    text = text.strip().replace(" ", "").replace("\u2212", "-")
    if not text or _oversized(text):
        return None
    try:
        return float(Fraction(text))
    except (ValueError, ZeroDivisionError):
        try:
            return float(text)
        except ValueError:
            return None


MAX_EXP = 308  # the largest power of ten a float can hold
# The exponent of a literal such as 1.5e-3. In "2*e-400" the e is Euler's number: no digit or point before it.
_EXPONENT = re.compile(r"(?<=[\d.])[eE][+\-\u2212]?(\d[\d_]*)")


def _oversized(text: str) -> bool:
    """Too long to convert, or holds a number whose exponent is too big: Fraction and SymPy's Float
    would both work out 10**999999999 exactly for "1e999999999"."""
    return len(text) > MAX_LEN or any(int(d.replace("_", "")) > MAX_EXP for d in _EXPONENT.findall(text))


def _vector_parts(text: str) -> list[str]:
    return [p for p in re.split(r"[,\s;]+", text.strip().strip("()[]<>")) if p]


def parse_vector(text: str) -> list[float] | None:
    parts = _vector_parts(text)
    nums = [parse_number(p) for p in parts]
    return None if not nums or None in nums else nums  # type: ignore[return-value]


def _close(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-12)


def parse_expr_safe(text: str):
    """Parse an expression in x (and y, t). Input is whitelisted before SymPy sees it."""
    text = text.strip().replace("\u2212", "-")
    if not text or len(text) > MAX_LEN or not _ALLOWED_CHARS.match(text):
        return None
    # "2xy" means 2*x*y: split runs of variable letters that aren't a known word
    text = re.sub(r"[a-zA-Z]+", lambda m: m.group(0) if m.group(0) in _ALLOWED_WORDS or set(m.group(0)) - set(_VARS)
                  else "*".join(m.group(0)), text)
    if any(w not in _ALLOWED_WORDS for w in re.findall(r"[a-zA-Z]+", text)):
        return None
    if "__" in text:
        return None

    import sympy as sp  # imported lazily: SymPy is slow to load
    from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application,
                                            parse_expr, standard_transformations)

    local = {v: sp.Symbol(v) for v in _VARS}
    local.update({"e": sp.E, "pi": sp.pi, "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
             "exp": sp.exp, "ln": sp.log, "log": sp.log, "sqrt": sp.sqrt,
             "arctan": sp.atan, "atan": sp.atan, "arcsin": sp.asin, "asin": sp.asin})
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


def _same(user, ans) -> bool:
    """Symbolic equality with a numerical fallback (SymPy expressions in x, y, t)."""
    import sympy as sp

    syms = sorted(ans.free_symbols | {sp.Symbol("x")}, key=str)
    if user.free_symbols - set(syms):
        return False
    try:
        if sp.simplify(user - ans) == 0:
            return True
    except Exception:
        pass
    rng = random.Random(0)
    f_u, f_a = sp.lambdify(syms, user, "math"), sp.lambdify(syms, ans, "math")
    hits = 0
    for _ in range(10):
        p = [rng.uniform(0.3, 2.7) for _ in syms]
        try:
            if not _close(complex(f_u(*p)).real, complex(f_a(*p)).real):
                return False
            hits += 1
        except (ValueError, ZeroDivisionError, OverflowError, TypeError):
            continue
    return hits >= 4


def exprs_equal(user_text: str, answer_text: str) -> bool:
    user, ans = parse_expr_safe(user_text), parse_expr_safe(answer_text)
    return user is not None and ans is not None and _same(user, ans)


_PLUS_C = re.compile(r"\+\s*[cC]\s*$")


def antiderivative_ok(user_text: str, integrand_text: str) -> bool:
    """Any antiderivative is right: differentiate the answer and compare with the integrand."""
    import sympy as sp

    user = parse_expr_safe(_PLUS_C.sub("", user_text.strip()))
    integrand = parse_expr_safe(integrand_text)
    if user is None or integrand is None:
        return False
    return _same(sp.diff(user, sp.Symbol("x")), integrand)


def _rounded_ok(text: str, answer: float) -> bool:
    """Accept a decimal rounded to at least 3 significant figures, e.g. 0.224 for 9/(2e^3) or 4.33e-2.

    The error must be within half a unit in the last digit typed. Integer answers must be exact:
    rounding only applies when the true answer isn't whole."""
    t = text.strip().replace("\u2212", "-").replace(" ", "")
    if _oversized(t):
        return False
    m = re.fullmatch(r"[+-]?(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?", t)
    if not m or not (m.group(1) or m.group(2)) or (m.group(2) is None and m.group(3) is None):
        return False
    if float(answer).is_integer():
        return False
    whole, frac, exp = m.group(1), m.group(2) or "", int(m.group(3) or 0)
    sig = len((whole + frac).lstrip("0"))
    return sig >= 3 and abs(float(t) - answer) <= 0.5 * 10 ** (exp - len(frac)) * (1 + 1e-9) + 1e-15


def check_answer(kind: str, answer, response: str) -> bool:
    response = (response or "")[:MAX_LEN]
    if kind == "number":
        n = parse_number(response)
        return n is not None and (_close(n, float(answer)) or _rounded_ok(response, float(answer)))
    if kind == "vector":
        bits = response.strip()
        if len(answer) > 1 and set(bits) <= {"0", "1"} and len(bits) == len(answer) and all(a in (0, 1) for a in answer):
            return [int(b) for b in bits] == list(answer)   # a bit string such as 0110011
        v = parse_vector(response)
        return v is not None and len(v) == len(answer) and all(
            _close(x, a) or _rounded_ok(str(t), a) for x, a, t in zip(v, answer, _vector_parts(response)))
    if kind == "choice":
        return response.strip() == str(answer)
    if kind == "expr":
        return not _oversized(response) and exprs_equal(response, str(answer))
    if kind == "antideriv":  # answer holds the integrand; any F with F' = integrand is accepted
        return not _oversized(response) and antiderivative_ok(response, str(answer))
    raise ValueError(f"unknown answer kind {kind!r}")
