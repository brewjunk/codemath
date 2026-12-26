"""Numbers with a huge exponent are refused before any conversion; normal answers of every kind still work."""
import pytest

from app import create_app, quiz
from app.quiz import answers
from app.quiz.answers import MAX_LEN, _rounded_ok, check_answer, parse_number, parse_vector

HUGE_NUMBERS = [
    "1e999999999",
    "-1e999999999",
    "+1E+999999999",
    "1e-999999999",
    "-1e-999999999",
    "\u22121e999999999",
    "1e\u2212999999999",
    "1.00e999999999",
    ".5e999999999",
    "5.e999999999",
    "0e999999999",
    "1e0999999999",
    "1e" + "9" * (MAX_LEN - 2),
    "1e" + "9" * 200_000,
    "1e309",
    "1e-309",
]
# Spellings Fraction reads but the expression parser doesn't.
HUGE_FOR_FRACTION = [
    "1 e 999 999 999",
    " 1e999999999\t",
    "1e999_999_999",
    "1_0e999999999",
    "\u0661e\u0669\u0669\u0669\u0669\u0669\u0669\u0669\u0669\u0669",  # Arabic-Indic digits
    "\uff11e\uff19\uff19\uff19\uff19\uff19\uff19\uff19\uff19\uff19",  # full-width digits
]
HUGE_IN_AN_EXPRESSION = [
    "x + 1e999999999",
    "1e999999999*x",
    "2x^1e-999999999",
    "sin(1e999999999)",
    "1e5*x + 1e2 - 3.5e-999999999",  # not the first number
    "1e999999999 + 1e5",
    "1e999999999 + C",
]


@pytest.fixture
def no_conversion(monkeypatch):
    """Fail at once, instead of hanging, if a refused answer gets as far as Fraction or SymPy."""
    real = answers.Fraction

    def fraction(text):
        if "e" in text.lower():
            pytest.fail(f"{text[:40]!r} reached Fraction")
        return real(text)

    def symbolic(user_text, _answer_text):
        pytest.fail(f"{user_text[:40]!r} reached the expression parser")

    monkeypatch.setattr(answers, "Fraction", fraction)
    monkeypatch.setattr(answers, "exprs_equal", symbolic)
    monkeypatch.setattr(answers, "antiderivative_ok", symbolic)


@pytest.mark.parametrize("text", HUGE_NUMBERS + HUGE_FOR_FRACTION)
def test_huge_exponent_number_is_refused(no_conversion, text):
    assert parse_number(text) is None
    assert check_answer("number", 0.5, text) is False
    assert check_answer("number", 0, text) is False


@pytest.mark.parametrize("text", HUGE_NUMBERS)
def test_huge_exponent_in_a_vector_is_refused(no_conversion, text):
    assert parse_vector(text) is None
    assert parse_vector(f"(1, {text})") is None
    assert check_answer("vector", (0.5,), text) is False
    assert check_answer("vector", (1, 0.5), f"(1, {text})") is False
    assert check_answer("vector", (0.5, 1), f"[{text} 1]") is False


@pytest.mark.parametrize("kind", ["expr", "antideriv"])
@pytest.mark.parametrize("text", HUGE_NUMBERS + HUGE_IN_AN_EXPRESSION)
def test_huge_exponent_in_an_expression_is_refused(no_conversion, kind, text):
    assert check_answer(kind, "x", text) is False


@pytest.mark.parametrize("text", ["1e999999999", "1e-999999999"])
@pytest.mark.parametrize("slug, i, kind", [
    ("rsa", 0, "number"), ("derivatives", 0, "expr"), ("integration-techniques", 0, "antideriv"),
])
def test_huge_exponent_through_the_api(no_conversion, slug, i, kind, text):
    assert quiz.generate(slug, i, 1).kind == kind
    client = create_app({"TESTING": True}).test_client()
    r = client.post(f"/api/quiz/{slug}/{i}/check", json={"seed": 1, "answer": text})
    assert r.status_code == 200
    assert r.get_json() == {"correct": False, "solution": None}


@pytest.mark.parametrize("text", ["1.00e400", "1.00e-400", "-123e400", "1.00e\u2212400"])
def test_rounding_check_refuses_large_exponents_itself(text):
    # Small enough to be quick without the limit, where 10**398 overflows a float.
    assert _rounded_ok(text, 0.5) is False


@pytest.mark.parametrize("kind, answer, text", [
    ("number", 1 / 3, "0." + "3" * 125),
    ("number", 3, "3" + " " * 130),
    ("vector", (1, 2), "(1, 2)" + " " * 130),
    ("choice", 1, "1" + " " * 130),
    ("expr", "2*x", "2x" + " " * 130),
    ("antideriv", "x^2", "x^2" + " " * 130),
])
def test_long_answer_is_still_cut_and_marked(kind, answer, text):
    assert len(text) > MAX_LEN
    assert check_answer(kind, answer, text) is True


@pytest.mark.parametrize("kind, answer", [
    ("number", 1), ("vector", (1, 1)), ("choice", 1), ("expr", "x"), ("antideriv", "x"),
])
@pytest.mark.parametrize("text", ["1" * 200_000, "1/" + "1" * 200_000, "1 " * 100_000, "a" * 200_000])
def test_very_long_junk_is_wrong(kind, answer, text):
    assert check_answer(kind, answer, text) is False


def test_long_number_is_refused_by_the_parsers():
    assert parse_number("1" * (MAX_LEN + 1)) is None
    assert parse_vector("1 " + "1" * (MAX_LEN + 1)) is None
    assert _rounded_ok("0." + "3" * MAX_LEN, 1 / 3) is False


@pytest.mark.parametrize("answer, text", [
    (3, "3"), (-3, "-3"), (-3, "\u22123"), (3, "+3"), (3, " 3 "), (0, "0"), (3, "3.0"), (3, "3."),
    (0.75, "3/4"), (0.75, " 3 / 4 "), (-0.75, "-3/4"), (-0.75, "\u22123/4"), (0.75, "0.75"), (0.75, ".75"),
    (1 / 3, "1/3"), (1 / 3, "0.333"),
    (1200, "1.2e3"), (1200, "1.2E+3"), (1200, "1.2e0003"), (1200, "1.2 e 3"), (1000, "1_000"),
    (0.0012, "1.2e-3"), (0.0012, "1.2e\u22123"), (-0.0012, "\u22121.2e\u22123"), (0.04327, "4.33e-2"),
    (6.02e23, "6.02e23"), (2.5e-300, "2.5e-300"), (1e308, "1e308"),
])
def test_normal_numbers_are_accepted(answer, text):
    assert check_answer("number", answer, text) is True


@pytest.mark.parametrize("answer, text", [
    ((1, -1), "(1, -1)"), ((1, -1), "[1 \u22121]"), ((0.5, 1200), "1/2; 1.2e3"), ((1 / 3, 0.0012), "<0.333, 1.2e\u22123>"),
    ((0, 1, 1, 0), "0110"),
])
def test_normal_vectors_are_accepted(answer, text):
    assert check_answer("vector", answer, text) is True


@pytest.mark.parametrize("kind, answer, text", [
    ("expr", "2*x", "2x"),
    ("expr", "x/2", "0.5x"),
    ("expr", "x/2", "x/2"),
    ("expr", "1200*x", "1.2e3x"),
    ("expr", "x/1000 - 3", "1e-3*x \u2212 3"),
    ("expr", "3*exp(2*x)", "3e^(2x)"),
    # Here e is Euler's number, however large the number after it.
    ("expr", "2*exp(1) - 400", "2*e-400"),
    ("expr", "2*exp(1) - 400", "2*e\u2212400"),
    ("expr", "x + exp(1) + 999", "x+e+999"),
    ("antideriv", "x^2", "x^2 + C"),
    ("antideriv", "x^2/2000", "5e-4*x^2"),
    ("antideriv", "exp(2*x)/2", "e^(2x)/2 + e-400"),
])
def test_normal_expressions_are_accepted(kind, answer, text):
    assert check_answer(kind, answer, text) is True


@pytest.mark.parametrize("text", ["", " ", "abc", "e", "1e", "1/0", "nan", "inf", "1e5e5", "1/2e3"])
def test_other_invalid_numbers_are_still_wrong(text):
    assert check_answer("number", 3, text) is False
