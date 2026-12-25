from __future__ import annotations

import random

from . import Question, quiz


def _mat(a, b, c, d) -> str:
    return rf"\begin{{pmatrix}} {a} & {b} \\ {c} & {d} \end{{pmatrix}}"


def _entries(rng: random.Random, lo=-3, hi=3):
    while True:
        a, b, c, d = (rng.randint(lo, hi) for _ in range(4))
        if (a, b, c, d) != (0, 0, 0, 0):
            return a, b, c, d


@quiz("matrix-transformations")
def image_of_vector(rng: random.Random) -> Question:
    a, b, c, d = _entries(rng)
    x, y = rng.randint(-3, 3), rng.randint(-3, 3)
    ox, oy = a * x + b * y, c * x + d * y
    return Question(
        prompt=f"Where does $A = {_mat(a, b, c, d)}$ send the vector $\\mathbf v = ({x}, {y})$?",
        kind="vector",
        answer=(ox, oy),
        placeholder="(x, y)",
        solution=(
            f"Take $x$ copies of column 1 plus $y$ copies of column 2:\n\n"
            f"$$A\\mathbf v = {x}\\begin{{pmatrix}}{a}\\\\{c}\\end{{pmatrix}} + "
            f"{y}\\begin{{pmatrix}}{b}\\\\{d}\\end{{pmatrix}} = "
            f"\\begin{{pmatrix}}{ox}\\\\{oy}\\end{{pmatrix}}$$"
        ),
    )


@quiz("matrix-transformations")
def area_scale(rng: random.Random) -> Question:
    a, b, c, d = _entries(rng, -4, 4)
    det = a * d - b * c
    area = rng.choice([1, 2, 3, 5])
    return Question(
        prompt=(f"A shape with area ${area}$ is transformed by ${_mat(a, b, c, d)}$. "
                "What is the area of the image?"),
        kind="number",
        answer=abs(det) * area,
        placeholder="area",
        solution=(
            f"Areas scale by $|\\det A|$. Here $\\det A = ({a})({d}) - ({b})({c}) = {det}$, "
            f"so the new area is $|{det}| \\times {area} = {abs(det) * area}$."
            + (" The determinant is zero: the plane is squashed onto a line (or a point)."
               if det == 0 else "")
            + (" The negative sign tells you orientation is flipped, but area is never negative."
               if det < 0 else "")
        ),
    )


_NAMED = [
    ("a rotation by $90^\\circ$ anticlockwise", (0, -1, 1, 0)),
    ("a reflection in the $x$-axis", (1, 0, 0, -1)),
    ("a reflection in the line $y = x$", (0, 1, 1, 0)),
    ("a horizontal shear by factor $1$", (1, 1, 0, 1)),
    ("a projection onto the $x$-axis", (1, 0, 0, 0)),
    ("a scaling by $2$ in every direction", (2, 0, 0, 2)),
]


@quiz("matrix-transformations")
def name_the_matrix(rng: random.Random) -> Question:
    picks = rng.sample(_NAMED, 4)
    correct = rng.randrange(4)
    name, m = picks[correct]
    return Question(
        prompt=f"Which matrix represents {name}?",
        kind="choice",
        answer=correct,
        choices=[f"${_mat(*p[1])}$" for p in picks],
        solution=(
            "Ask where the basis vectors go: column 1 is the image of $\\hat\\imath = (1,0)$ "
            f"and column 2 is the image of $\\hat\\jmath = (0,1)$. For {name} that gives "
            f"${_mat(*m)}$."
        ),
    )
