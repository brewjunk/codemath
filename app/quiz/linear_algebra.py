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


# ---------------------------------------------------------------------------
# Vectors
# ---------------------------------------------------------------------------

def _vec(*xs) -> str:
    return r"\begin{pmatrix}" + r" \\ ".join(str(x) for x in xs) + r"\end{pmatrix}"


@quiz("vectors")
def dot_product(rng: random.Random) -> Question:
    u = [rng.randint(-5, 5) for _ in range(3)]
    v = [rng.randint(-5, 5) for _ in range(3)]
    d = sum(a * b for a, b in zip(u, v))
    terms = " + ".join(f"({a})({b})" for a, b in zip(u, v))
    return Question(
        prompt=f"Compute $\\mathbf u\\cdot\\mathbf v$ for $\\mathbf u = {_vec(*u)}$ and $\\mathbf v = {_vec(*v)}$.",
        kind="number", answer=d, placeholder="value",
        solution=f"Multiply matching components and add: ${terms} = {d}$."
                 + (" The dot product is zero, so the vectors are perpendicular." if d == 0 else ""),
    )


@quiz("vectors")
def magnitude(rng: random.Random) -> Question:
    x, y, z = rng.choice([(1, 2, 2), (2, 3, 6), (1, 4, 8), (2, 6, 9), (4, 4, 7), (3, 4, 12), (2, 10, 11), (6, 6, 7)])
    sx, sy, sz = (rng.choice([-1, 1]) for _ in range(3))
    x, y, z = x * sx, y * sy, z * sz
    order = [x, y, z]
    rng.shuffle(order)
    n = round(sum(t * t for t in order) ** 0.5)
    return Question(
        prompt=f"Find the length $\\lVert\\mathbf v\\rVert$ of $\\mathbf v = {_vec(*order)}$.",
        kind="number", answer=n, placeholder="length",
        solution=(f"$\\lVert\\mathbf v\\rVert = \\sqrt{{{' + '.join(f'({t})^2' for t in order)}}} = "
                  f"\\sqrt{{{n * n}}} = {n}$."),
    )


@quiz("vectors")
def perpendicular_k(rng: random.Random) -> Question:
    while True:
        a, b, c = (rng.randint(-4, 4) for _ in range(3))
        p, q = rng.randint(-4, 4), rng.choice([-3, -2, -1, 1, 2, 3])
        if c == 0:
            continue
        # u = (a, b, c), v = (p, q, k): a p + b q + c k = 0
        num = -(a * p + b * q)
        if num % c == 0:
            k = num // c
            break
    return Question(
        prompt=(f"For which $k$ are $\\mathbf u = {_vec(a, b, c)}$ and $\\mathbf v = {_vec(p, q, 'k')}$ perpendicular?"),
        kind="number", answer=k, placeholder="k",
        solution=(f"Perpendicular means $\\mathbf u\\cdot\\mathbf v = 0$: $({a})({p}) + ({b})({q}) + ({c})k = 0$, so "
                  f"${a * p + b * q} + {c}k = 0$ and $k = {k}$."),
    )


# ---------------------------------------------------------------------------
# Linear systems
# ---------------------------------------------------------------------------

def _lin(a: int, b: int, names=("x", "y")) -> str:
    out = ""
    for coef, v in ((a, names[0]), (b, names[1])):
        if coef == 0:
            continue
        mag = "" if abs(coef) == 1 else str(abs(coef))
        if not out:
            out = f"{'-' if coef < 0 else ''}{mag}{v}"
        else:
            out += f" {'-' if coef < 0 else '+'} {mag}{v}"
    return out or "0"


@quiz("linear-systems")
def solve_2x2(rng: random.Random) -> Question:
    while True:
        a, b, c, d = (rng.randint(-4, 4) for _ in range(4))
        if a * d - b * c != 0 and 0 not in (a, d):
            break
    x, y = rng.randint(-5, 5), rng.randint(-5, 5)
    e, f = a * x + b * y, c * x + d * y
    det = a * d - b * c
    return Question(
        prompt=f"Solve the system $\\begin{{aligned}} {_lin(a, b)} &= {e} \\\\ {_lin(c, d)} &= {f} \\end{{aligned}}$. Give $(x, y)$.",
        kind="vector", answer=(x, y), placeholder="(x, y)",
        solution=(f"The determinant is $({a})({d}) - ({b})({c}) = {det} \\ne 0$, so there is exactly one solution. "
                  f"Cramer's rule: $x = \\frac{{({e})({d}) - ({b})({f})}}{{{det}}} = {x}$, "
                  f"$y = \\frac{{({a})({f}) - ({e})({c})}}{{{det}}} = {y}$. Check by substituting back."),
    )


@quiz("linear-systems")
def how_many_solutions(rng: random.Random) -> Question:
    a, b = rng.choice([(1, 2), (2, -1), (3, 1), (1, -3), (2, 3)])
    m = rng.choice([2, 3, -2])
    c = rng.randint(-6, 6)
    kind = rng.choice(["one", "none", "many"])
    if kind == "one":
        a2, b2, c2 = a * m + 1, b * m, rng.randint(-6, 6)
    elif kind == "none":
        a2, b2, c2 = a * m, b * m, c * m + rng.choice([-3, -1, 2, 5])
    else:
        a2, b2, c2 = a * m, b * m, c * m
    opts = ["Exactly one", "None", "Infinitely many"]
    ans = {"one": 0, "none": 1, "many": 2}[kind]
    why = {
        "one": f"The determinant is $({a})({b2}) - ({b})({a2}) = {a * b2 - b * a2} \\ne 0$: the lines have different slopes and cross once.",
        "none": f"Row 2 is ${m}\\times$ row 1 on the left but not on the right (${c2} \\ne {c * m}$): parallel lines, which never meet.",
        "many": f"Row 2 is exactly ${m}\\times$ row 1, including the right-hand side: both equations describe the same line.",
    }[kind]
    return Question(
        prompt=f"How many solutions does $\\begin{{aligned}} {_lin(a, b)} &= {c} \\\\ {_lin(a2, b2)} &= {c2} \\end{{aligned}}$ have?",
        kind="choice", answer=ans, choices=opts, solution=why,
    )


@quiz("linear-systems")
def back_substitution(rng: random.Random) -> Question:
    x, y, z = (rng.randint(-4, 4) for _ in range(3))
    a, b = rng.randint(-3, 3), rng.randint(-3, 3)
    c = rng.randint(-3, 3)
    r1 = x + a * y + b * z
    r2 = y + c * z
    m = (rf"\left[\begin{{array}}{{rrr|r}} 1 & {a} & {b} & {r1} \\ 0 & 1 & {c} & {r2} \\ 0 & 0 & 1 & {z} \end{{array}}\right]")
    return Question(
        prompt=f"The augmented matrix is in row echelon form: $${m}$$ Back-substitute to find $(x, y, z)$.",
        kind="vector", answer=(x, y, z), placeholder="(x, y, z)",
        solution=(f"From the bottom up: $z = {z}$. Row 2: $y + ({c})({z}) = {r2}$, so $y = {y}$. "
                  f"Row 1: $x + ({a})({y}) + ({b})({z}) = {r1}$, so $x = {x}$."),
    )


# ---------------------------------------------------------------------------
# Determinants
# ---------------------------------------------------------------------------

def _det3(m):
    (a, b, c), (d, e, f), (g, h, i) = m
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


def _mat3(m) -> str:
    return r"\begin{pmatrix}" + r" \\ ".join(" & ".join(str(v) for v in row) for row in m) + r"\end{pmatrix}"


@quiz("determinants")
def det_3x3(rng: random.Random) -> Question:
    m = [[rng.randint(-3, 3) for _ in range(3)] for _ in range(3)]
    (a, b, c), (d, e, f), (g, h, i) = m
    D = _det3(m)
    return Question(
        prompt=f"Compute $\\det {_mat3(m)}$.",
        kind="number", answer=D, placeholder="value",
        solution=(f"Expand along the first row (signs $+,-,+$):\n\n"
                  f"$$({a})\\begin{{vmatrix}}{e}&{f}\\\\{h}&{i}\\end{{vmatrix}} - ({b})\\begin{{vmatrix}}{d}&{f}\\\\{g}&{i}\\end{{vmatrix}}"
                  f" + ({c})\\begin{{vmatrix}}{d}&{e}\\\\{g}&{h}\\end{{vmatrix}}$$\n\n"
                  f"$= ({a})({e * i - f * h}) - ({b})({d * i - f * g}) + ({c})({d * h - e * g}) = {D}$."),
    )


@quiz("determinants")
def det_row_operation(rng: random.Random) -> Question:
    D = rng.choice([-6, -4, -3, -2, 2, 3, 4, 5, 6])
    op = rng.choice(["swap", "scale", "add", "scale_all"])
    k = rng.choice([2, 3, -2, 5])
    if op == "swap":
        txt, ans, why = "swapping two rows of $A$", -D, "A row swap flips the sign."
    elif op == "scale":
        txt, ans, why = f"multiplying one row of $A$ by ${k}$", k * D, f"Scaling one row scales the determinant by ${k}$."
    elif op == "add":
        txt, ans, why = f"adding ${k}$ times row 1 to row 3 of $A$", D, "Adding a multiple of one row to another leaves the determinant unchanged."
    else:
        txt, ans, why = f"$B = {k}A$ (every entry times ${k}$)", k ** 3 * D, f"Each of the 3 rows is scaled by ${k}$, so the determinant scales by ${k}^3 = {k ** 3}$."
    return Question(
        prompt=f"$A$ is $3\\times 3$ with $\\det A = {D}$. Find $\\det B$, where $B$ is obtained by {txt}." if op != "scale_all"
        else f"$A$ is $3\\times 3$ with $\\det A = {D}$. Find $\\det B$ for {txt}.",
        kind="number", answer=ans, placeholder="value",
        solution=f"{why} So $\\det B = {ans}$.",
    )


@quiz("determinants")
def det_product_inverse(rng: random.Random) -> Question:
    p, q = rng.choice([2, 3, -2, 4, -1]), rng.choice([2, 3, -3, 5])
    which = rng.choice(["AB", "A^{-1}", "A^T B", "A^2"])
    from fractions import Fraction
    ans = {"AB": p * q, "A^{-1}": Fraction(1, p), "A^T B": p * q, "A^2": p * p}[which]
    why = {
        "AB": f"$\\det(AB) = \\det A\\,\\det B = ({p})({q})$",
        "A^{-1}": f"$\\det(A^{{-1}}) = 1/\\det A = 1/({p})$",
        "A^T B": f"$\\det(A^T) = \\det A$, so $\\det(A^TB) = ({p})({q})$",
        "A^2": f"$\\det(A^2) = (\\det A)^2 = ({p})^2$",
    }[which]
    return Question(
        prompt=f"$\\det A = {p}$ and $\\det B = {q}$ (both $n\\times n$). Find $\\det({which})$.",
        kind="number", answer=ans, placeholder="value",
        solution=f"{why} $= {ans}$." if not isinstance(ans, Fraction) or ans.denominator == 1
        else f"{why} $= \\tfrac{{{ans.numerator}}}{{{ans.denominator}}}$.",
    )


# ---------------------------------------------------------------------------
# Eigenvalues
# ---------------------------------------------------------------------------

def _int_eigen_matrix(rng: random.Random):
    """A 2x2 integer matrix with distinct integer eigenvalues l1 < l2 (built from them)."""
    while True:
        l1, l2 = sorted(rng.sample(range(-3, 6), 2))
        a = rng.randint(-3, 5)
        d = l1 + l2 - a
        bc = a * d - l1 * l2
        # factor bc = b * c with small b
        divisors = [b for b in range(-4, 5) if b and bc % b == 0 and abs(bc // b) <= 6]
        if bc == 0:
            b, c = rng.choice([(0, rng.randint(1, 3)), (rng.randint(1, 3), 0)])
        elif divisors:
            b = rng.choice(divisors)
            c = bc // b
        else:
            continue
        return (a, b, c, d), (l1, l2)


@quiz("eigenvalues")
def eigenvalues_2x2(rng: random.Random) -> Question:
    (a, b, c, d), (l1, l2) = _int_eigen_matrix(rng)
    tr, det = a + d, a * d - b * c
    return Question(
        prompt=f"Find the eigenvalues of $A = {_mat(a, b, c, d)}$. Give them smallest first, as $(\\lambda_1, \\lambda_2)$.",
        kind="vector", answer=(l1, l2), placeholder="(λ₁, λ₂)",
        solution=(f"Solve $\\det(A - \\lambda I) = 0$: $({a} - \\lambda)({d} - \\lambda) - ({b})({c}) = "
                  f"\\lambda^2 - {tr}\\lambda + {det} = 0$. "
                  f"This factors as $(\\lambda - {l1})(\\lambda - {l2})$, so $\\lambda = {l1}, {l2}$. "
                  f"Check: they sum to the trace ${tr}$ and multiply to the determinant ${det}$.").replace("- -", "+ ").replace("+ -", "- "),
    )


@quiz("eigenvalues")
def is_eigenvector(rng: random.Random) -> Question:
    (a, b, c, d), (l1, l2) = _int_eigen_matrix(rng)
    lam = rng.choice([l1, l2])
    # eigenvector for lam: (A - lam I) v = 0
    if b != 0:
        v = (b, lam - a)
    elif c != 0:
        v = (lam - d, c)
    else:
        v = (1, 0) if lam == a else (0, 1)
    if v == (0, 0):
        v = (1, 0) if lam == a else (0, 1)
    from math import gcd
    g = gcd(abs(v[0]), abs(v[1])) or 1
    v = (v[0] // g, v[1] // g)
    good = f"$({v[0]}, {v[1]})$"
    decoys = set()
    for cand in [(v[1], v[0]), (v[0], -v[1]), (v[0] + 1, v[1]), (1, 1), (1, -1), (2, 1), (1, 2)]:
        x, y = cand
        Ax, Ay = a * x + b * y, c * x + d * y
        if (x, y) != (0, 0) and x * Ay - y * Ax != 0:
            decoys.add(f"$({x}, {y})$")
    opts = rng.sample(sorted(decoys), min(3, len(decoys))) + [good]
    rng.shuffle(opts)
    Av = (a * v[0] + b * v[1], c * v[0] + d * v[1])
    return Question(
        prompt=f"Which vector is an eigenvector of $A = {_mat(a, b, c, d)}$?",
        kind="choice", answer=opts.index(good), choices=opts,
        solution=(f"Test each one: is $A\\mathbf v$ a multiple of $\\mathbf v$? For $\\mathbf v = ({v[0]}, {v[1]})$, "
                  f"$A\\mathbf v = ({Av[0]}, {Av[1]}) = {lam}\\,\\mathbf v$, so it is an eigenvector with $\\lambda = {lam}$. "
                  f"The others get turned off their own line."),
    )


@quiz("eigenvalues")
def trace_det(rng: random.Random) -> Question:
    (a, b, c, d), (l1, l2) = _int_eigen_matrix(rng)
    ask = rng.choice(["sum", "product"])
    ans = l1 + l2 if ask == "sum" else l1 * l2
    return Question(
        prompt=(f"Without solving anything, what is the {ask} of the eigenvalues of $A = {_mat(a, b, c, d)}$?"),
        kind="number", answer=ans, placeholder="value",
        solution=(f"The eigenvalues sum to the trace ($a + d = {a + d}$) and multiply to the determinant "
                  f"($ad - bc = {a * d - b * c}$). So the {ask} is ${ans}$." ),
    )
