"""The quiz text tidy-up must only make value-preserving rewrites."""
from app.quiz import _tidy


def test_sign_artefacts_are_cleaned():
    assert _tidy("3 + -6 + 12") == "3 - 6 + 12"
    assert _tidy("a_{n-1} - -2") == "a_{n-1} + 2"
    assert _tidy("21\\cdot-1") == "21\\cdot (-1)"
    assert _tidy("A - -1I") == "A + I"


def test_unit_coefficients_are_dropped():
    assert _tidy("\\lambda^2 - 1\\lambda") == "\\lambda^2 - \\lambda"
    assert _tidy("$-1x + 3$") == "$-x + 3$"
    assert _tidy("= 1e^{x^2} + C") == "= e^{x^2} + C"
    assert _tidy("Ce^{1x^2}") == "Ce^{x^2}"


def test_numbers_that_merely_contain_1_are_left_alone():
    for s in ["x^{-1}", "21x", "10x + 1", "0.1x", "a_{n-1}", "2^{-1}", "11\\lambda", "e^{-x}"]:
        assert _tidy(s) == s
