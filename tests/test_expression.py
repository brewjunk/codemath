"""Typed expressions: every accepted format, invalid answers, and hostile input that must be refused quickly."""
import time

import pytest

from app import create_app, quiz
from app.quiz.answers import check_answer
from app.quiz.expression import InvalidExpression, evaluate, parse


@pytest.fixture(scope="module")
def client():
    return create_app({"TESTING": True}).test_client()


def close(a, b):
    return abs(a - b) < 1e-9


@pytest.mark.parametrize("text, plain", [
    # optional multiplication signs, and spaces
    ("2x", "2*x"), ("2 x", "2*x"), ("x 2", "2*x"), ("2xy", "2*x*y"), ("xx", "x^2"), ("2(3)", "6"), ("2 3x", "6*x"),
    ("(x+1)(x-1)", "x^2 - 1"), ("(x+1)x", "x^2 + x"), ("x(x+1)", "x^2 + x"), ("(x)2", "2*x"), ("2pi x", "2*pi*x"),
    ("x sin(x)", "x*sin(x)"), ("sin(x)cos(x)", "sin(x)*cos(x)"), ("exp(x)(2)", "2*exp(x)"), ("sin(x)2", "2*sin(x)"),
    # powers
    ("x**2", "x^2"), ("x* *2", "x^2"), ("2^3^2", "512"), ("-x^2", "0 - x*x"), ("x^-2y", "y/(x*x)"), ("e^2x", "x*exp(2)"),
    ("e^(2x)", "exp(2*x)"), ("e^-x", "1/exp(x)"), ("x^.5", "sqrt(x)"), ("x^1/2", "x/2"),
    # signs, division, numbers
    ("--x", "x"), ("x*-2", "0-2*x"), ("x - -2", "x+2"), ("\u22122x", "0-2*x"), ("1/2x", "x/2"), ("x/2y", "x*y/2"),
    ("1.x", "x"), (".5x", "x/2"), ("1.5e3", "1500"), ("1e-3x", "x/1000"), ("2e", "2*exp(1)"), ("2e-1", "0.2"), ("4//2", "2"), ("0x10", "16"),
    # functions without brackets
    ("sin x", "sin(x)"), ("sin 2x", "sin(2*x)"), ("sin 2x y", "sin(2*x*y)"), ("sin x^2", "sin(x^2)"), ("sin 2x/3", "sin(2*x)/3"),
    ("sin 2x + 1", "sin(2*x) + 1"), ("sin 2x*3", "sin(6*x)"), ("ln sin x", "log(sin(x))"), ("2^x ln 2", "2^x*log(2)"),
    ("e^sin x", "exp(sin(x))"), ("sin(2x) cos 3x", "sin(2*x)*cos(3*x)"), ("arctan x/2", "atan(x)/2"),
    # powers of functions
    ("sin(x)^2", "sin(x)*sin(x)"), ("sin**2(x)", "sin(x)*sin(x)"), ("sin**(2)(x)", "sin(x)*sin(x)"), ("sin**2 x", "sin(x)*sin(x)"),
    ("sin**(2) x", "sin(x)*sin(x)"), ("sin**2x", "sin(x)*sin(x)"), ("sin**2 2x", "sin(2*x)*sin(2*x)"), ("sin**2*x", "sin(x)*sin(x)"),
    ("sin**-1(x)", "1/sin(x)"), ("sin**(1/2)(x)", "sqrt(sin(x))"), ("sin**2(x)^2", "sin(x)^4"), ("sin**2(x)cos(x)", "sin(x)^2*cos(x)"),
    ("sin**2 x + cos**2 x", "1"),
    # two names for the same function, and logs to a base
    ("asin(x)", "arcsin(x)"), ("atan(x)", "arctan(x)"), ("log(x)", "ln(x)"), ("log(8,2)", "3"), ("ln(x, 2)", "ln(x)/ln(2)"),
])
def test_formats(text, plain):
    at = dict(x=0.7311, y=1.2713, t=0.4177)
    assert close(evaluate(parse(text), **at), evaluate(parse(plain), **at))
    assert check_answer("expr", plain, text) is True


INVALID = [
    "", " ", "(x, 1)", "x, 1", "x,", "sin", "sin()", "sin(x, 1)", "sqrt(x, 1)", "()", "(", ")", ")x(", "(x", "x)", "+", "x+", "*x", "x^", "x^^2",
    "x2", "sin2x", "1e", "xsin(x)", "z", "E", "1/0", "x/(x-x)", "ln(0)", "ln(x-x)", "0^-1", "exp(1000)", "9e307*99", "x.x", "x.", ".", "x!",
    "sin x(x+1)", "sin**", "sin**2", "sin**sin(x)", "log(8,2,2)", "log(x,1)", "sqrt(-1)//2", "nan", "inf", "\0", "\U0001d465", "\u0662x", "x_1", "[x]", "x=1",
    "__import__('os')", "x.__class__", "eval(1)", "lambda: 1", "().e", "e.exp",
]


@pytest.mark.parametrize("kind", ["expr", "antideriv"])
@pytest.mark.parametrize("text", INVALID)
def test_invalid_answers_are_wrong_not_errors(kind, text):
    assert check_answer(kind, "x", text) is False


@pytest.mark.parametrize("slug, i, kind", [("derivatives", 0, "expr"), ("integration-techniques", 0, "antideriv"), ("rsa", 0, "number")])
def test_invalid_answers_through_the_api(client, slug, i, kind):
    assert quiz.generate(slug, i, 1).kind == kind
    for text in [*INVALID, "10e308"]:
        r = client.post(f"/api/quiz/{slug}/{i}/check", json={"seed": 1, "answer": text})
        assert (r.status_code, r.get_json()["correct"]) == (200, False), text


HOSTILE = [
    "9^9^9", "9**9**9", "9^9^9^9^9^9", "9* *9* *9", "((9^50)^50)^50", "(x+1)^99999", "((x+1)^10+1)^9", "1e999999999", "10^999999999",
    "ln(tan(arcsin(9)*150000000))", "(tan(arcsin(9)*150000000))^x", "sqrt(sin(e^(1/(pi-3.14159265)))^3,1)",
    "(1+9^(-1/(pi-3.14159265))*sqrt(-1))^x", "sin(9^300)", "sqrt(-1)^999999999", "(1+sqrt(-1))^99999999",
    # deep nesting
    "(" * 59 + "x" + ")" * 59 + "+1", "(" * 120, "(" * 100_000, "-" * 119 + "x", "x^" * 59 + "x", "x^-" * 39 + "x", "sin " * 29 + "x", "sin(" * 24 + "x" + ")" * 24,
    "sqrt**2(" * 13 + "x" + ")" * 13, "sin**(" * 20,
    # long input
    "x+" * 100_000, "9" * 200_000, "1/" * 60, "sin x " * 20, " " * 200_000, "x" * 200_000,
]


@pytest.mark.parametrize("slug, i, kind", [("derivatives", 0, "expr"), ("integration-techniques", 0, "antideriv")])
@pytest.mark.parametrize("text", HOSTILE, ids=lambda t: t[:24])
def test_hostile_answers_are_quick(client, slug, i, kind, text):
    assert quiz.generate(slug, i, 1).kind == kind
    start = time.perf_counter()
    r = client.post(f"/api/quiz/{slug}/{i}/check", json={"seed": 1, "answer": text})
    assert time.perf_counter() - start < 0.5
    assert (r.status_code, r.get_json()["correct"]) == (200, False)


def test_brackets_up_to_the_length_limit_still_work():
    assert check_answer("expr", "x", "(" * 59 + "x" + ")" * 59)
    with pytest.raises(InvalidExpression):
        parse("(" * 61 + "x")


@pytest.mark.parametrize("text, ok", [
    ("sin(x)^2/2", True), ("-cos(x)^2/2", True), ("-cos(2x)/4", True), ("sin(x)^2/2 + 1000", True), ("sin(x)^2/2 - pi^2 + C", True),
    ("sin**(2)(x)/2 + c", True), ("sin(x)^2/2 + y", True),
    ("sin(x)^2", False), ("sin(x)^2/2 + x/1000", False), ("cos(x)^2/2", False), ("sin(x)^2/2*y", False), ("0", False),
    ("1e20", False), ("sin(x)^2/2 + 1e20", False),   # the constant swallows the answer, so there is nothing to check
    ("ln(x-5)", False),
])
def test_antiderivatives_may_differ_by_a_constant(text, ok):
    assert check_answer("antideriv", "sin(x)^2/2", text) is ok


def test_antiderivative_forms_that_are_complex_or_defined_only_on_the_interval():
    assert check_answer("antideriv", "ln(x)", "ln(-x)")   # ln(-x) = ln(x) + a constant, pi*i
    assert check_answer("antideriv", "arcsin(x)", "-2arctan(sqrt((1-x)/(1+x)))")


def test_function_power_answers():
    assert check_answer("antideriv", "sin(2x)/4 - x*cos(2x)/2", "x*sin**(2)(x) - x/2 + sin(2x)/4")
    assert check_answer("expr", "3*log(5)*5^(3*x)", "ln(125)*e^(x*ln(125))")


def test_tolerance():
    assert check_answer("expr", "x/3", "0.33333333x")
    assert not check_answer("expr", "x/3", "0.3333x")
    assert not check_answer("expr", "x", "x + 0.001")


def test_reference_antiderivatives_differentiate_to_the_integrand():
    h, points = 1e-5, (0.2, 0.45, 0.7, 0.9)
    checked = 0
    for slug in quiz.REGISTRY:
        for i in range(quiz.count(slug)):
            for seed in range(25):
                q = quiz.generate(slug, i, seed)
                if q.kind != "antideriv":
                    break
                f, F = parse(q.answer), parse(q.accept)
                for x in points:
                    slope = (evaluate(F, x=x + h) - evaluate(F, x=x - h)) / (2 * h)
                    assert slope == pytest.approx(evaluate(f, x=x), rel=1e-6, abs=1e-6), (slug, i, seed)
                checked += 1
    assert checked
