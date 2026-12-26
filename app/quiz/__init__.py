"""Quick-check questions.

Each topic registers question *generators*: functions taking a seeded ``random.Random``
and returning a ``Question``. Because questions are a pure function of (topic, index,
seed), the server never stores them: to check an answer it simply regenerates the
question from the seed the client sends back.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Callable

from .answers import check_answer


@dataclass
class Question:
    prompt: str                 # Markdown + TeX
    kind: str                   # "number" | "vector" | "expr" | "antideriv" | "choice"
    answer: object              # canonical answer (number, tuple, sympy-parsable str, choice index)
    solution: str               # Markdown + TeX worked solution
    choices: list[str] = field(default_factory=list)
    placeholder: str = ""
    accept: str = ""            # a known-correct response, when it differs from str(answer)


Generator = Callable[[random.Random], Question]
REGISTRY: dict[str, list[Generator]] = {}


def quiz(topic: str):
    """Decorator registering a generator for a topic slug."""
    def deco(fn: Generator) -> Generator:
        REGISTRY.setdefault(topic, []).append(fn)
        return fn
    return deco


def generate(topic: str, index: int, seed: int) -> Question:
    gens = REGISTRY[topic]
    return gens[index](random.Random(f"{topic}:{index}:{seed}"))


def count(topic: str) -> int:
    return len(REGISTRY.get(topic, []))


def check(topic: str, index: int, seed: int, response: str) -> tuple[bool, Question]:
    q = generate(topic, index, seed)
    return check_answer(q.kind, q.answer, response), q


# Register generators (import for side effects).
from . import calculus, complex_numbers, computation, discrete, foundations, linear_algebra, logic, number_theory, numerical, probability, algebra, school, statistics, multivariable  # noqa: E402,F401
