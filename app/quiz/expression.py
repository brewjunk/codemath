"""A small parser and evaluator for typed maths answers such as ``2x sin(3x) - e^(2x)/4``.

Answers come from anonymous visitors, so nothing here uses eval, exec or a computer algebra system.
The text becomes a flat list of steps, which is then run on plain floats (or complex numbers, for
example inside sqrt(-1)). Every step takes constant time and the text is short, so no answer is slow.

How an answer is read:
- ``2xy`` is 2*x*y, and multiplication signs are optional. ``1/2x`` is (1/2)*x, as in most languages.
- ``^`` and ``**`` are the same, and group to the right.
- ``sin 2x`` needs no brackets: the argument runs on through products and powers, up to the next +, -, / or bracket.
- ``sin**2(x)``, ``sin**(2)(x)`` and ``sin**2 x`` are all (sin(x))^2.
"""
from __future__ import annotations

import cmath
import math
import operator
import re

MAX_LEN = 120
MAX_DEPTH = 60   # nested brackets, powers and functions: far below Python's recursion limit

_VARS = "xyt"
_CONSTANTS = {"e": math.e, "pi": math.pi}
_TOKEN = re.compile(r"""\s*(?:
    (?P<num> 0x[0-9][0-9e]* | (?:[0-9]+\.?[0-9]* | \.[0-9]+) (?:e[+-]?[0-9]+)? )
  | (?P<name> [a-zA-Z]+ ) (?![0-9])
  | (?P<op> \*\s*\* | // | [-+*/^(),] )
)""", re.X)


class InvalidExpression(ValueError):
    """The text can't be read, or has no finite value at the point asked for."""


# ---- the operations: each takes and returns floats or complex numbers ----

def _function(real, general, domain=lambda v: True):
    """The real version where it is defined, the complex one elsewhere."""
    return lambda v: real(v) if isinstance(v, float) and domain(v) else general(v)


_ln = _function(math.log, cmath.log, lambda v: v > 0)
_arctan = _function(math.atan, cmath.atan)
_arcsin = _function(math.asin, cmath.asin, lambda v: -1 <= v <= 1)
_FUNCTIONS = {
    "sin": _function(math.sin, cmath.sin),
    "cos": _function(math.cos, cmath.cos),
    "tan": _function(math.tan, cmath.tan),
    "exp": _function(math.exp, cmath.exp),
    "sqrt": _function(math.sqrt, cmath.sqrt, lambda v: v >= 0),
    "ln": _ln, "log": _ln,
    "arctan": _arctan, "atan": _arctan,
    "arcsin": _arcsin, "asin": _arcsin,
}


def _log_base(v, base):
    return _ln(v) / _ln(base)


def _floor_divide(a, b):
    if isinstance(a, complex) or isinstance(b, complex):
        raise InvalidExpression("// needs real numbers")
    return float(math.floor(a / b))


_BINARY = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv, "//": _floor_divide}


# ---- parsing ----

def _tokens(text: str) -> list[tuple[str, object]]:
    out: list[tuple[str, object]] = []
    text, pos = text.replace("\u2212", "-").strip(), 0
    if not text or len(text) > MAX_LEN:
        raise InvalidExpression("empty or too long")
    while pos < len(text):
        m = _TOKEN.match(text, pos)
        if not m:
            raise InvalidExpression(f"unexpected character at {pos}")
        pos = m.end()
        word = m.group(m.lastgroup)
        if m.lastgroup == "num":
            out.append(("num", float(int(word, 16)) if word.startswith("0x") else float(word)))
        elif m.lastgroup == "op":
            out.append(("op", "^" if word[0] == "*" and len(word) > 1 else word))
        elif word in _FUNCTIONS:
            out.append(("func", word))
        elif word in _CONSTANTS:
            out.append(("num", _CONSTANTS[word]))
        elif set(word) <= set(_VARS):
            out += [("var", v) for v in word]   # "xy" is x*y
        else:
            raise InvalidExpression(f"unknown name {word!r}")
    return out


class _Parser:
    """Recursive descent. Appends steps to ``self.steps`` in the order they run (reverse Polish notation).

    A step is (number of operands, what): 0 operands is a number or a variable's name, otherwise a function.
    """

    def __init__(self, text: str):
        self.tokens = _tokens(text) + [("end", None)]
        self.pos = self.depth = 0
        self.steps: list[tuple[int, object]] = []

    def parse(self) -> list[tuple[int, object]]:
        self.sum()
        if self.tokens[self.pos][0] != "end":
            raise InvalidExpression("unexpected text after the expression")
        return self.steps

    def at(self, *ops: str) -> bool:
        kind, value = self.tokens[self.pos]
        return kind == "op" and value in ops

    def take(self, op: str) -> bool:
        found = self.at(op)
        self.pos += found
        return found

    def expect(self, op: str) -> None:
        if not self.take(op):
            raise InvalidExpression(f"expected {op}")

    def at_operand(self) -> bool:
        return self.tokens[self.pos][0] in ("num", "var", "func") or self.at("(")

    def sum(self) -> None:
        self.product()
        while self.at("+", "-"):
            op = self.tokens[self.pos][1]
            self.pos += 1
            self.product()
            self.steps.append((2, _BINARY[op]))

    def product(self) -> None:
        self.signed()
        while True:
            op = "*"
            if self.at("*", "/", "//"):
                op = self.tokens[self.pos][1]
                self.pos += 1
                self.signed()
            elif self.at_operand():
                self.power()
            else:
                return
            self.steps.append((2, _BINARY[op]))

    def signed(self) -> None:
        negative = False
        while self.at("+", "-"):
            negative ^= self.at("-")
            self.pos += 1
        self.power()
        if negative:
            self.steps.append((1, operator.neg))

    def power(self, bare: bool = False) -> None:
        """An operand and any powers. ``bare``: inside a function's argument written without brackets."""
        self.depth += 1
        if self.depth > MAX_DEPTH:
            raise InvalidExpression("nested too deeply")
        self.operand(bare)
        if self.take("^"):
            self.power(bare) if bare else self.signed()
            self.steps.append((2, operator.pow))
        self.depth -= 1

    def operand(self, bare: bool) -> None:
        kind, value = self.tokens[self.pos]
        self.pos += 1
        if kind in ("num", "var"):
            self.steps.append((0, value))
        elif kind == "func":
            self.call(value)
        elif (kind, value) == ("op", "(") and not bare:   # "sin x(x+1)" could mean two things: refuse it
            self.sum()
            self.expect(")")
        else:
            raise InvalidExpression("expected a number, a variable, a function or a bracket")

    def call(self, name: str) -> None:
        exponent = self.function_power() if self.take("^") else None
        step = (1, _FUNCTIONS[name])
        if self.take("("):
            self.sum()
            if name in ("ln", "log") and self.take(","):   # log(8, 2) is log base 2
                self.sum()
                step = (2, _log_base)
            self.expect(")")
        else:
            self.power(bare=True)
            while self.take("*") or self.at_operand():
                self.power(bare=True)
                self.steps.append((2, operator.mul))
        self.steps.append(step)
        if exponent:
            self.steps += [*exponent, (2, operator.pow)]

    def function_power(self) -> list[tuple[int, object]]:
        """The 2 in sin**2(x): a number, a variable or a bracket, perhaps signed. It applies after the function."""
        start = len(self.steps)
        negative = False
        while self.at("+", "-"):
            negative ^= self.at("-")
            self.pos += 1
        if self.tokens[self.pos][0] == "func":
            raise InvalidExpression("a function can't be the power of a function")
        self.operand(bare=False)
        if negative:
            self.steps.append((1, operator.neg))
        self.take("*")   # "sin**2*x" is read as sin**2 x
        exponent = self.steps[start:]
        del self.steps[start:]
        return exponent


def parse(text: str) -> list[tuple[int, object]]:
    """The steps that work out ``text``, or InvalidExpression."""
    return _Parser(text).parse()


# ---- evaluation ----

def evaluate(steps: list[tuple[int, object]], **variables: float) -> float | complex:
    """The value at a point. InvalidExpression if any step overflows, divides by zero or is otherwise undefined."""
    stack: list = []
    try:
        for operands, what in steps:
            if operands == 0:
                value = variables[what] if isinstance(what, str) else what
            else:
                args = stack[-operands:]
                del stack[-operands:]
                value = what(*args)
            if not cmath.isfinite(value):
                raise InvalidExpression("not finite")
            stack.append(value.real if isinstance(value, complex) and value.imag == 0 else value)
    except (ValueError, ZeroDivisionError, OverflowError) as e:
        raise InvalidExpression(str(e)) from None
    return stack.pop()


# ---- comparing an answer with the reference ----

REL_TOL, ABS_TOL = 1e-6, 1e-9
MIN_POINTS = 4   # the reference must be defined at this many sample points

# Fixed, irregular points: an answer that is only right at round numbers must not pass.
_POINTS = [dict(x=x, y=y, t=t) for x, y, t in [
    (0.3171, 1.9373, 0.8819), (0.5437, 0.4129, 2.2391), (0.7793, 2.5171, 1.3627), (0.9649, 1.1287, 0.4583),
    (1.2311, 0.6917, 1.7459), (1.4867, 2.2093, 2.6113), (1.7389, 1.4653, 0.6271), (2.0593, 0.8537, 1.1149),
    (2.3657, 1.7011, 2.0347), (2.6321, 2.3879, 1.5233)]]
# One interval, (0, 1), where every reference antiderivative is defined. Only x moves.
_INTERVAL = [dict(x=x, y=1.3717, t=0.8293) for x in
             (0.1531, 0.2417, 0.3309, 0.4273, 0.5147, 0.6091, 0.6983, 0.7879, 0.8737, 0.9463)]


def _values(answer: str, reference: str, points: list[dict]) -> list[tuple]:
    """(answer, reference) wherever the reference is defined. InvalidExpression if the answer is undefined there."""
    steps, ref_steps = parse(answer), parse(reference)
    out = []
    for p in points:
        try:
            ref = evaluate(ref_steps, **p)
        except InvalidExpression:
            continue
        out.append((evaluate(steps, **p), ref))
    if len(out) < MIN_POINTS:
        raise InvalidExpression("the reference is defined at too few points")
    return out


def same_expression(answer: str, reference: str) -> bool:
    """Equal at every sample point, within a relative or absolute tolerance. False for an invalid answer."""
    try:
        pairs = _values(answer, reference, _POINTS)
    except InvalidExpression:
        return False
    return all(cmath.isclose(a, r, rel_tol=REL_TOL, abs_tol=ABS_TOL) for a, r in pairs)


def same_up_to_constant(answer: str, reference: str) -> bool:
    """answer - reference is constant across the interval. False for an invalid answer.

    Changes since the first point are compared, not the differences themselves: with a huge constant such
    as 1e20 + x, the differences would round to the same number whatever the answer.
    """
    try:
        pairs = _values(answer, reference, _INTERVAL)
    except InvalidExpression:
        return False
    a0, r0 = pairs[0]
    tolerance = ABS_TOL + REL_TOL * max(abs(r - r0) for _, r in pairs)
    return all(abs((a - a0) - (r - r0)) <= tolerance for a, r in pairs)
