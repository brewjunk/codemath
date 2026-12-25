"""Answer-checker tolerance (MATH_AUDIT C-W5 and its follow-ups)."""
import pytest

from app.quiz.answers import check_answer


@pytest.mark.parametrize("kind, answer, response, ok", [
    # Tiny probabilities: an absolute tolerance used to accept answers that were off by a large factor.
    ("number", 2.56e-6, "0.000002", False),
    ("number", 2.56e-6, "0.000003", False),
    ("number", 2.56e-6, "0.00000256", True),
    ("number", 2.56e-6, "2.56e-6", True),
    # Rounded decimals need at least 3 significant figures, within half a unit in the last digit.
    ("number", 1 / 3, "0.333", True),
    ("number", 1 / 3, "0.33", False),
    ("number", 1 / 3, "0.334", False),
    ("number", 0.04327, "4.327e-02", True),
    ("number", 1 / 729, "1.372e-03", True),
    ("number", 0.04327, "4.3e-2", False),
    # Integer answers must be exact.
    ("number", 3, "3", True),
    ("number", 3, "3.001", False),
    ("number", 0, "0", True),
    # Vectors: each component may be rounded the same way.
    ("vector", (2 / 13, -3 / 13), "(0.153846, -0.230769)", True),
    ("vector", (8 / 3, -2 / 3), "(2.67, -0.667)", True),
    ("vector", (1, 4 / 3), "(1, 1.33)", True),
    ("vector", (1, 4 / 3), "(1, 1.3)", False),
    ("vector", (1, 4 / 3), "(2, 1.33)", False),
    ("vector", (1, 4 / 3), "(1, 1.33, 0)", False),
])
def test_tolerance(kind, answer, response, ok):
    assert check_answer(kind, answer, response) is ok
