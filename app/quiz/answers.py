"""Answer checking: numbers, vectors, choices and symbolic expressions."""
from __future__ import annotations

import math
import re
from fractions import Fraction

from .expression import MAX_LEN, same_expression, same_up_to_constant


def parse_number(text: str) -> float | None:
    text = text.strip().replace(" ", "").replace("\u2212", "-")
    if not text or _oversized(text):
        return None
    try:
        return float(Fraction(text))
    except (ValueError, ZeroDivisionError, OverflowError):
        try:
            return float(text)
        except ValueError:
            return None


MAX_EXP = 308  # the largest power of ten a float can hold
# The exponent of a literal such as 1.5e-3. In "2*e-400" the e is Euler's number: no digit or point before it.
_EXPONENT = re.compile(r"(?<=[\d.])[eE][+\-\u2212]?(\d[\d_]*)")


def _oversized(text: str) -> bool:
    """Too long to convert, or holds a number whose exponent is too big: Fraction
    would work out 10**999999999 exactly for "1e999999999"."""
    return len(text) > MAX_LEN or any(int(d.replace("_", "")) > MAX_EXP for d in _EXPONENT.findall(text))


def _vector_parts(text: str) -> list[str]:
    return [p for p in re.split(r"[,\s;]+", text.strip().strip("()[]<>")) if p]


def parse_vector(text: str) -> list[float] | None:
    parts = _vector_parts(text)
    nums = [parse_number(p) for p in parts]
    return None if not nums or None in nums else nums  # type: ignore[return-value]


def _close(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-12)


def exprs_equal(user_text: str, answer_text: str) -> bool:
    return same_expression(user_text, answer_text)


_PLUS_C = re.compile(r"\+\s*[cC]\s*$")


def antiderivative_ok(user_text: str, reference_text: str) -> bool:
    """Any antiderivative is right: it may differ from the reference one by a constant."""
    return same_up_to_constant(_PLUS_C.sub("", user_text.strip()), reference_text)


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
    if kind == "antideriv":  # answer holds one antiderivative; any other is accepted
        return not _oversized(response) and antiderivative_ok(response, str(answer))
    raise ValueError(f"unknown answer kind {kind!r}")
