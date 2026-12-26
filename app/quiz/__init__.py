"""Quick-check questions.

Each topic registers question *generators*: functions taking a seeded ``random.Random``
and returning a ``Question``. Because questions are a pure function of (topic, index,
seed), the server never stores them: to check an answer it simply regenerates the
question from the seed the client sends back.
"""
from __future__ import annotations

import random
import re
from dataclasses import dataclass, field
from typing import Callable

from .answers import check_answer


@dataclass
class Question:
    prompt: str                 # Markdown + TeX
    kind: str                   # "number" | "vector" | "expr" | "antideriv" | "choice"
    answer: object              # canonical answer (number, tuple, expression str, choice index; the integrand for antideriv)
    solution: str               # Markdown + TeX worked solution
    choices: list[str] = field(default_factory=list)
    placeholder: str = ""
    accept: str = ""            # a known-correct response, when it differs from str(answer); antideriv needs it


Generator = Callable[[random.Random], Question]
REGISTRY: dict[str, list[Generator]] = {}


def quiz(topic: str):
    """Decorator registering a generator for a topic slug."""
    def deco(fn: Generator) -> Generator:
        REGISTRY.setdefault(topic, []).append(fn)
        return fn
    return deco


# Value-preserving clean-ups of generated text: "a + -3" -> "a - 3", "a - -3" -> "a + 3", "2\\cdot-1" -> "2\\cdot(-1)".
_TIDY = [
    (re.compile(r"(?<=\s)\+ -(?=[\d\\(a-zA-Z])"), "- "),
    (re.compile(r"(?<=\s)- -(?=[\d\\(a-zA-Z])"), "+ "),
    (re.compile(r"\\(cdot|times) ?-(\d+(?:\.\d+)?)"), r"\\\1 (-\2)"),
    (re.compile(r"e\^\{1x"), "e^{x"),
    (re.compile(r"(?<=[\s(\[=$-])1(?=\\lambda|I\b|a_\{|x\b|e\^)"), ""),   # unit coefficients: "+ 1\lambda" -> "+ \lambda"
]


def _tidy(text: str) -> str:
    for pat, rep in _TIDY:
        text = pat.sub(rep, text)
    return text


def generate(topic: str, index: int, seed: int) -> Question:
    gens = REGISTRY[topic]
    q = gens[index](random.Random(f"{topic}:{index}:{seed}"))
    q.prompt, q.solution = _tidy(q.prompt), _tidy(q.solution)
    q.choices = [_tidy(c) for c in q.choices]
    return q


def count(topic: str) -> int:
    return len(REGISTRY.get(topic, []))


def check(topic: str, index: int, seed: int, response: str) -> tuple[bool, Question]:
    q = generate(topic, index, seed)
    return check_answer(q.kind, q.accept if q.kind == "antideriv" else q.answer, response), q


# Register generators (import for side effects).
from . import calculus, complex_numbers, computation, discrete, foundations, linear_algebra, logic, number_theory, numerical, probability, algebra, school, statistics, multivariable  # noqa: E402,F401
