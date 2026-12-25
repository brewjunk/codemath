from __future__ import annotations

import random
from fractions import Fraction

from . import Question, quiz
from .calculus import _frac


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


# ---------------------------------------------------------------------------
# Span, independence & basis
# ---------------------------------------------------------------------------

@quiz("span-independence")
def independent_2d(rng: random.Random) -> Question:
    u = (rng.randint(-4, 4), rng.randint(-4, 4))
    if u == (0, 0):
        u = (1, 2)
    if rng.random() < 0.5:
        k = rng.choice([-3, -2, 2, 3])
        v = (k * u[0], k * u[1])
    else:
        while True:
            v = (rng.randint(-4, 4), rng.randint(-4, 4))
            if u[0] * v[1] - u[1] * v[0] != 0:
                break
    d = u[0] * v[1] - u[1] * v[0]
    return Question(
        prompt=f"Are $\\mathbf u = {_vec(*u)}$ and $\\mathbf v = {_vec(*v)}$ linearly independent?",
        kind="choice", answer=0 if d else 1,
        choices=["Yes: independent, so they span ℝ²", "No: dependent (one is a multiple of the other)"],
        solution=(f"$\\det[\\mathbf u\\ \\mathbf v] = ({u[0]})({v[1]}) - ({u[1]})({v[0]}) = {d}$. "
                  + ("It's non-zero, so they're independent and form a basis of $\\mathbb R^2$." if d
                     else "It's zero, so they're dependent: they lie on one line through the origin.")),
    )


@quiz("span-independence")
def coordinates_in_basis(rng: random.Random) -> Question:
    while True:
        u = (rng.randint(-3, 3), rng.randint(-3, 3))
        v = (rng.randint(-3, 3), rng.randint(-3, 3))
        if u[0] * v[1] - u[1] * v[0] != 0:
            break
    a, b = rng.randint(-3, 3), rng.randint(-3, 3)
    w = (a * u[0] + b * v[0], a * u[1] + b * v[1])
    return Question(
        prompt=f"Write $\\mathbf w = {_vec(*w)}$ as $a\\mathbf u + b\\mathbf v$, where $\\mathbf u = {_vec(*u)}$ and $\\mathbf v = {_vec(*v)}$. Enter $(a, b)$.",
        kind="vector", answer=(a, b), placeholder="a, b",
        solution=(f"Solve ${u[0]}a + {v[0]}b = {w[0]}$ and ${u[1]}a + {v[1]}b = {w[1]}$ "
                  f"(for example by Cramer's rule, with $\\det = {u[0] * v[1] - u[1] * v[0]}$). This gives $a = {a}$, $b = {b}$."),
    )


@quiz("span-independence")
def dimension_of_span(rng: random.Random) -> Question:
    # three vectors in R^3 with chosen rank
    r = rng.choice([1, 2, 2, 3])
    while True:
        base = [[rng.randint(-2, 2) for _ in range(3)] for _ in range(3)]
        if r == 3 and _det3(base) != 0:
            vs = base
            break
        if r == 2:
            p, q = base[0], base[1]
            if any(p[i] * q[j] - p[j] * q[i] for i in range(3) for j in range(3)):
                s, t = rng.choice([-1, 1, 2]), rng.choice([-1, 1, 2])
                vs = [p, q, [s * p[i] + t * q[i] for i in range(3)]]
                rng.shuffle(vs)
                break
        if r == 1 and any(base[0]):
            p = base[0]
            vs = [p, [2 * x for x in p], [-x for x in p]]
            break
    names = ["a single line", "a plane", "all of ℝ³"]
    return Question(
        prompt=f"What is the dimension of $\\text{{span}}\\left\\{{{_vec(*vs[0])}, {_vec(*vs[1])}, {_vec(*vs[2])}\\right\\}}$?",
        kind="number", answer=r, placeholder="dimension",
        solution=(f"Put the vectors as the rows of a matrix and row-reduce: there are {r} non-zero rows, so the rank is {r}. "
                  f"The span is {names[r - 1]}." + (f" Its determinant is ${_det3(vs)}$." if r == 3 else " The determinant is $0$, so the vectors are dependent.")),
    )


# ---------------------------------------------------------------------------
# Rank, null space & inverses
# ---------------------------------------------------------------------------

@quiz("rank-inverses")
def inverse_2x2(rng: random.Random) -> Question:
    while True:
        a, b, c, d = _entries(rng, -4, 5)
        det = a * d - b * c
        if det in (1, -1, 2, -2) and d % det == 0 and b % det == 0 and c % det == 0 and a % det == 0:
            break
    inv = (d // det, -b // det, -c // det, a // det)
    return Question(
        prompt=f"Find $A^{{-1}}$ for $A = {_mat(a, b, c, d)}$. Enter its entries row by row: $(p, q, r, s)$ for $\\begin{{pmatrix}} p & q \\\\ r & s \\end{{pmatrix}}$.",
        kind="vector", answer=inv, placeholder="p, q, r, s",
        solution=(f"$A^{{-1}} = \\frac{{1}}{{ad - bc}}{_mat('d', '-b', '-c', 'a')}$ with $\\det A = {det}$, so "
                  f"$A^{{-1}} = {_mat(*inv)}$. Check: $AA^{{-1}} = I$."),
    )


@quiz("rank-inverses")
def rank_nullity(rng: random.Random) -> Question:
    n = rng.randint(3, 7)
    m = rng.randint(2, 6)
    r = rng.randint(1, min(m, n))
    ask = rng.choice(["nullity", "rank"])
    return Question(
        prompt=(f"A ${m} \\times {n}$ matrix has " + (f"rank ${r}$. What is the dimension of its null space?" if ask == "nullity"
                                                     else f"a null space of dimension ${n - r}$. What is its rank?")),
        kind="number", answer=n - r if ask == "nullity" else r, placeholder=ask,
        solution=(f"Rank–nullity: $\\text{{rank}} + \\text{{nullity}} = $ the number of **columns** $= {n}$. "
                  f"So the {ask} is ${n} - {r if ask == 'nullity' else n - r} = {n - r if ask == 'nullity' else r}$."),
    )


@quiz("rank-inverses")
def null_space_vector(rng: random.Random) -> Question:
    # RREF [[1, 0, p], [0, 1, q]]: null space spanned by (-p, -q, 1)
    p, q = rng.randint(-4, 4), rng.randint(-4, 4)
    # disguise as a non-reduced matrix: R1 + k R2 etc.
    k, s = rng.choice([1, 2, -1]), rng.choice([2, 3, -2])
    rows = [[1, k, p + k * q], [0, s, s * q]]
    return Question(
        prompt=(f"Find the vector $(x, y, 1)$ that spans the null space of $\\begin{{pmatrix}} {rows[0][0]} & {rows[0][1]} & {rows[0][2]} \\\\ "
                f"{rows[1][0]} & {rows[1][1]} & {rows[1][2]} \\end{{pmatrix}}$."),
        kind="vector", answer=(-p, -q, 1), placeholder="x, y, 1",
        solution=(f"Row-reduce: $R_2 \\div {s}$ gives $(0, 1, {q})$, then $R_1 - ({k})R_2$ gives $(1, 0, {p})$. "
                  f"So $x = {-p}z$ and $y = {-q}z$. With the free variable $z = 1$, the null space is spanned by $({-p}, {-q}, 1)$."),
    )


# ---------------------------------------------------------------------------
# Orthogonality & least squares
# ---------------------------------------------------------------------------

@quiz("orthogonality")
def projection(rng: random.Random) -> Question:
    from fractions import Fraction
    a = (rng.randint(-3, 3) or 1, rng.randint(-3, 3))
    b = (rng.randint(-4, 4), rng.randint(-4, 4))
    t = Fraction(a[0] * b[0] + a[1] * b[1], a[0] ** 2 + a[1] ** 2)
    p = (t * a[0], t * a[1])
    fr = lambda q: str(q.numerator) if q.denominator == 1 else f"\\tfrac{{{q.numerator}}}{{{q.denominator}}}"
    return Question(
        prompt=f"Project $\\mathbf b = {_vec(*b)}$ onto $\\mathbf a = {_vec(*a)}$. Enter $\\text{{proj}}_{{\\mathbf a}}\\mathbf b$ (fractions are fine).",
        kind="vector", answer=p, placeholder="x, y",
        solution=(f"$\\text{{proj}}_{{\\mathbf a}}\\mathbf b = \\frac{{\\mathbf a\\cdot\\mathbf b}}{{\\mathbf a\\cdot\\mathbf a}}\\mathbf a = "
                  f"\\frac{{{a[0] * b[0] + a[1] * b[1]}}}{{{a[0] ** 2 + a[1] ** 2}}}{_vec(*a)} = ({fr(p[0])}, {fr(p[1])})$."),
    )


@quiz("orthogonality")
def least_squares_line(rng: random.Random) -> Question:
    from fractions import Fraction
    xs = [-1, 0, 1] if rng.random() < 0.5 else [0, 1, 2]
    ys = [rng.randint(-3, 5) for _ in xs]
    n, sx, sy = 3, sum(xs), sum(ys)
    sxx, sxy = sum(x * x for x in xs), sum(x * y for x, y in zip(xs, ys))
    d = n * sxx - sx * sx
    m, c = Fraction(n * sxy - sx * sy, d), Fraction(sy * sxx - sx * sxy, d)
    pts = ", ".join(f"({x}, {y})" for x, y in zip(xs, ys))
    fr = lambda q: str(q.numerator) if q.denominator == 1 else f"\\tfrac{{{q.numerator}}}{{{q.denominator}}}"
    return Question(
        prompt=f"Find the least-squares line $y = mx + c$ through the points ${pts}$. Enter $(m, c)$.",
        kind="vector", answer=(m, c), placeholder="m, c",
        solution=(f"Normal equations $A^{{\\mathsf T}}A\\,(m, c) = A^{{\\mathsf T}}\\mathbf y$: "
                  f"$\\begin{{pmatrix}} {sxx} & {sx} \\\\ {sx} & {n} \\end{{pmatrix}}\\begin{{pmatrix}} m \\\\ c \\end{{pmatrix}} = \\begin{{pmatrix}} {sxy} \\\\ {sy} \\end{{pmatrix}}$, "
                  f"which gives $m = {fr(m)}$ and $c = {fr(c)}$."),
    )


@quiz("orthogonality")
def orthogonal_check(rng: random.Random) -> Question:
    nonzero = lambda: next(v for v in iter(lambda: [rng.randint(-3, 3) for _ in range(3)], None) if any(v))
    u = nonzero()
    if rng.random() < 0.5:
        # v = u × w for a random w is always orthogonal to u
        while True:
            w = nonzero()
            v = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
            if any(v) and max(map(abs, v)) <= 9:
                break
    else:
        v = nonzero()
    d = sum(x * y for x, y in zip(u, v))
    return Question(
        prompt=f"Are $\\mathbf u = {_vec(*u)}$ and $\\mathbf v = {_vec(*v)}$ orthogonal?",
        kind="choice", answer=0 if d == 0 else 1, choices=["Yes", "No"],
        solution=f"$\\mathbf u\\cdot\\mathbf v = {' + '.join(f'({x})({y})' for x, y in zip(u, v))} = {d}$. " + ("It's zero, so they're orthogonal." if d == 0 else "It's not zero, so they're not orthogonal."),
    )


# ---------------------------------------------------------------------------
# Diagonalisation & Markov chains
# ---------------------------------------------------------------------------

@quiz("diagonalisation")
def stationary_2state(rng: random.Random) -> Question:
    from fractions import Fraction
    p = Fraction(rng.randint(1, 9), 10)   # P(A -> B)
    q = Fraction(rng.randint(1, 9), 10)   # P(B -> A)
    pi_a = q / (p + q)
    fr = lambda x: str(x.numerator) if x.denominator == 1 else f"\\tfrac{{{x.numerator}}}{{{x.denominator}}}"
    return Question(
        prompt=(f"A two-state Markov chain moves A → B with probability ${fr(p)}$ and B → A with probability ${fr(q)}$. "
                "In the long run, what fraction of the time is it in state A?"),
        kind="number", answer=pi_a, placeholder="probability",
        solution=(f"At steady state, the flow out of A equals the flow into A: $\\pi_A\\cdot{fr(p)} = \\pi_B\\cdot{fr(q)}$, with $\\pi_A + \\pi_B = 1$. "
                  f"So $\\pi_A = \\frac{{q}}{{p + q}} = {fr(pi_a)}$."),
    )


@quiz("diagonalisation")
def matrix_power(rng: random.Random) -> Question:
    (a, b, c, d), (l1, l2) = _int_eigen_matrix(rng)
    k = rng.randint(3, 6)
    # trace of A^k = l1^k + l2^k
    return Question(
        prompt=f"$A = {_mat(a, b, c, d)}$ has eigenvalues ${l1}$ and ${l2}$. What is the trace of $A^{{{k}}}$?",
        kind="number", answer=l1 ** k + l2 ** k, placeholder="trace",
        solution=(f"Diagonalise: $A = PDP^{{-1}}$, so $A^{{{k}}} = PD^{{{k}}}P^{{-1}}$ has eigenvalues $({l1})^{{{k}}}$ and $({l2})^{{{k}}}$. "
                  f"The trace is the sum of the eigenvalues: ${l1 ** k} + {l2 ** k} = {l1 ** k + l2 ** k}$."),
    )


@quiz("diagonalisation")
def diagonalisable(rng: random.Random) -> Question:
    case = rng.choice(["distinct", "repeated-defective", "repeated-ok", "symmetric"])
    if case == "distinct":
        (a, b, c, d), _ = _int_eigen_matrix(rng)
        ans, why = 0, "it has two distinct eigenvalues, so there are two independent eigenvectors"
    elif case == "repeated-defective":
        l = rng.randint(-3, 4)
        a, b, c, d = l, rng.choice([1, 2, -1, 3]), 0, l
        ans, why = 1, f"the only eigenvalue is ${l}$ (repeated), but $A - {l}I$ has rank 1, so there's only one independent eigenvector"
    elif case == "repeated-ok":
        l = rng.randint(-3, 4)
        a, b, c, d = l, 0, 0, l
        ans, why = 0, "it is already diagonal ($A = λI$)"
    else:
        a, d, b = rng.randint(-3, 3), rng.randint(-3, 3), rng.choice([1, 2, -1, -2])
        c = b
        ans, why = 0, "it is symmetric, and every real symmetric matrix is diagonalisable (the spectral theorem)"
    return Question(
        prompt=f"Is $A = {_mat(a, b, c, d)}$ diagonalisable?",
        kind="choice", answer=ans, choices=["Yes", "No"],
        solution=f"{'Yes' if ans == 0 else 'No'}: {why}.",
    )


# ---------------------------------------------------------------- extra question types for the core topics

@quiz("vectors")
def cross_product(rng: random.Random) -> Question:
    u = [rng.randint(-3, 3) for _ in range(3)]
    v = [rng.randint(-3, 3) for _ in range(3)]
    while u == [0, 0, 0] or v == [0, 0, 0]:
        u = [rng.randint(-3, 3) for _ in range(3)]
        v = [rng.randint(-3, 3) for _ in range(3)]
    c = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
    return Question(
        prompt=f"Compute $\\mathbf u \\times \\mathbf v$ for $\\mathbf u = {_vec(*u)}$, $\\mathbf v = {_vec(*v)}$.",
        kind="vector", answer=c, placeholder="(x, y, z)",
        solution=(f"$\\mathbf u \\times \\mathbf v = (u_2v_3 - u_3v_2,\\ u_3v_1 - u_1v_3,\\ u_1v_2 - u_2v_1)$ "
                  f"$= ({u[1]}\\cdot{v[2]} - ({u[2]})({v[1]}),\\ {u[2]}\\cdot{v[0]} - ({u[0]})({v[2]}),\\ {u[0]}\\cdot{v[1]} - ({u[1]})({v[0]})) = {_vec(*c)}$. "
                  f"Check: it's perpendicular to both, since $\\mathbf u\\cdot(\\mathbf u\\times\\mathbf v) = {sum(a * b for a, b in zip(u, c))}$."),
    )


_TRANSFORMS = {
    "rotate $90°$ anticlockwise": (0, -1, 1, 0),
    "rotate $180°$": (-1, 0, 0, -1),
    "reflect in the $x$-axis": (1, 0, 0, -1),
    "reflect in the $y$-axis": (-1, 0, 0, 1),
    "reflect in $y = x$": (0, 1, 1, 0),
    "stretch $x$ by $2$": (2, 0, 0, 1),
}


def _mm(p, q):
    a, b, c, d = p
    e, f, g, h = q
    return (a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h)


@quiz("matrix-transformations")
def compose_transforms(rng: random.Random) -> Question:
    (n1, A), (n2, B) = rng.sample(list(_TRANSFORMS.items()), 2)
    good = _mm(B, A)  # first A, then B
    while good == _mm(A, B) and len(_TRANSFORMS) > 2:
        (n1, A), (n2, B) = rng.sample(list(_TRANSFORMS.items()), 2)
        good = _mm(B, A)
    opts = [good, _mm(A, B)]
    for M in _TRANSFORMS.values():
        if len(opts) >= 4:
            break
        if M not in opts:
            opts.append(M)
    rng.shuffle(opts)
    return Question(
        prompt=f"Which matrix means: first **{n1}**, then **{n2}**?",
        kind="choice", choices=[f"${_mat(*m)}$" for m in opts], answer=opts.index(good),
        solution=(f"The first transformation is applied to $\\mathbf v$ first, so it sits on the right: $BA\\mathbf v$. "
                  f"$B A = {_mat(*B)}{_mat(*A)} = {_mat(*good)}$. The other order, $AB = {_mat(*_mm(A, B))}$, is different: "
                  "matrix multiplication doesn't commute."),
    )


@quiz("determinants")
def triangle_area(rng: random.Random) -> Question:
    from fractions import Fraction
    while True:
        P = [(rng.randint(-4, 5), rng.randint(-4, 5)) for _ in range(3)]
        (x1, y1), (x2, y2), (x3, y3) = P
        det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)
        if det:
            break
    area = Fraction(abs(det), 2)
    return Question(
        prompt=f"Find the area of the triangle with vertices ${P[0]}$, ${P[1]}$ and ${P[2]}$.",
        kind="number", answer=area, placeholder="area",
        solution=(f"Edge vectors from the first vertex: $({x2 - x1}, {y2 - y1})$ and $({x3 - x1}, {y3 - y1})$. "
                  f"The parallelogram they span has area $\\left|\\det{_mat(x2 - x1, x3 - x1, y2 - y1, y3 - y1)}\\right| = {abs(det)}$, "
                  f"and the triangle is half of it: ${area}$."),
    )


@quiz("linear-systems")
def singular_k(rng: random.Random) -> Question:
    a, b = rng.choice([1, 2, 3]), _nz_la(rng)
    t = rng.choice([2, 3, -2, -1])
    c = rng.randint(-5, 5)
    d, k = t * a, t * b               # second row is t × first row on the left…
    e = t * c + rng.choice([1, 2, -1, 3])  # …but not on the right, so no solutions
    return Question(
        prompt=(f"For which value of $k$ does the system $${_lin(a, b)} = {c}, \\qquad {d}x + ky = {e}$$ "
                "have **no** solution?"),
        kind="number", answer=k, placeholder="k",
        solution=(f"No unique solution needs $\\det{_mat(a, b, d, 'k')} = {a}k - ({b})({d}) = 0$, so $k = {k}$. "
                  f"Then the second equation's left side is ${t}\\times$ the first's, but the right side is ${e} \\ne {t}\\times{c} = {t * c}$: "
                  "the lines are parallel and distinct, so there are no solutions."),
    )


def _nz_la(rng: random.Random) -> int:
    while True:
        v = rng.randint(-3, 3)
        if v:
            return v


@quiz("eigenvalues")
def eigenvector_y(rng: random.Random) -> Question:
    from fractions import Fraction
    while True:
        (a, b, c, d), (l1, l2) = _int_eigen_matrix(rng)
        if b != 0:
            break
    lam = rng.choice([l1, l2])
    y = Fraction(lam - a, b)  # (A - λI)(1, y) = 0 ⇒ (a - λ) + b y = 0
    return Question(
        prompt=(f"$A = {_mat(a, b, c, d)}$ has eigenvalue $\\lambda = {lam}$. Find $y$ so that $\\begin{{pmatrix}}1 \\\\ y\\end{{pmatrix}}$ is an eigenvector for it."),
        kind="number", answer=y, placeholder="y",
        solution=(f"Solve $(A - {lam}I)\\mathbf v = \\mathbf 0$. The first row gives $({a} - {lam})\\cdot1 + {b}y = 0$, so "
                  f"$y = \\frac{{{lam - a}}}{{{b}}} = {y}$. Check with the second row: ${c} + ({d} - {lam})({y}) = {c + (d - lam) * y}$."),
    )


# ---------------------------------------------------------------------------
# Matrix algebra
# ---------------------------------------------------------------------------

def _matrix_tex(M) -> str:
    return r"\begin{pmatrix} " + r" \\ ".join(" & ".join(str(v) for v in row) for row in M) + r" \end{pmatrix}"


def _rand_matrix(rng: random.Random, r: int, c: int, lo: int = -4, hi: int = 5):
    return [[rng.randint(lo, hi) for _ in range(c)] for _ in range(r)]


def _matmul(X, Y):
    return [[sum(X[i][k] * Y[k][j] for k in range(len(Y))) for j in range(len(Y[0]))] for i in range(len(X))]


@quiz("matrix-algebra")
def product_entry(rng: random.Random) -> Question:
    A, B = _rand_matrix(rng, 2, 3), _rand_matrix(rng, 3, 2)
    i, j = rng.randint(0, 1), rng.randint(0, 1)
    terms = [f"({A[i][k]})({B[k][j]})" for k in range(3)]
    val = sum(A[i][k] * B[k][j] for k in range(3))
    return Question(
        prompt=f"Let $A = {_matrix_tex(A)}$ and $B = {_matrix_tex(B)}$. Find the entry $(AB)_{{{i + 1}{j + 1}}}$.",
        kind="number", answer=val, placeholder="a number",
        solution=f"Row ${i + 1}$ of $A$ dotted with column ${j + 1}$ of $B$: ${' + '.join(terms)} = {val}$.",
    )


@quiz("matrix-algebra")
def product_2x2(rng: random.Random) -> Question:
    A, B = _rand_matrix(rng, 2, 2, -3, 4), _rand_matrix(rng, 2, 2, -3, 4)
    C = _matmul(A, B)
    flat = [v for row in C for v in row]
    return Question(
        prompt=f"Compute $\\;{_matrix_tex(A)}{_matrix_tex(B)}$. Give the four entries row by row: $a, b, c, d$.",
        kind="vector", answer=tuple(flat), placeholder="a, b, c, d",
        solution=(f"Each entry is a row of the first times a column of the second: "
                  f"${_matrix_tex(C)}$. For example, the top-left is $({A[0][0]})({B[0][0]}) + ({A[0][1]})({B[1][0]}) = {C[0][0]}$."),
    )


@quiz("matrix-algebra")
def product_shape(rng: random.Random) -> Question:
    m, n, p = rng.randint(1, 5), rng.randint(1, 5), rng.randint(1, 5)
    defined = rng.random() < 0.7
    n2 = n if defined else rng.choice([v for v in range(1, 6) if v != n])
    good = f"{m}\\times{p}" if defined else "not defined"
    opts = list(dict.fromkeys([good, f"{n}\\times{n2}", f"{p}\\times{m}", f"{m}\\times{n2}", "not defined", f"{m}\\times{p}"]))
    for extra in (f"{n}\\times{p}", f"{m}\\times{m}", f"{p}\\times{p}", f"{n}\\times{m}", f"{m + 1}\\times{p}", f"{m}\\times{p + 1}"):
        if len(opts) >= 4:
            break
        if extra not in opts:
            opts.append(extra)
    opts = [good] + [o for o in opts if o != good][:3]
    rng.shuffle(opts)
    return Question(
        prompt=f"$A$ is ${m}\\times{n}$ and $B$ is ${n2}\\times{p}$. What size is $AB$?",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" if o != "not defined" else o for o in opts],
        solution=(f"$AB$ needs the columns of $A$ (${n}$) to equal the rows of $B$ (${n2}$). "
                  + (f"They match, and the outer sizes give ${m}\\times{p}$." if defined else "They don't, so $AB$ is not defined.")),
    )


@quiz("matrix-algebra")
def inverse_2x2(rng: random.Random) -> Question:
    while True:
        a, b, c, d = (rng.randint(-5, 6) for _ in range(4))
        det = a * d - b * c
        if det in (1, -1, 2, -2):
            break
    inv = [Fraction(d, det), Fraction(-b, det), Fraction(-c, det), Fraction(a, det)]
    return Question(
        prompt=f"Find the inverse of $A = {_mat(a, b, c, d)}$. Give its entries row by row.",
        kind="vector", answer=tuple(inv), placeholder="a, b, c, d", accept=", ".join(str(v) for v in inv),
        solution=(f"$\\det A = ({a})({d}) - ({b})({c}) = {det}$. Swap the diagonal, negate the off-diagonal, divide by ${det}$: "
                  f"$A^{{-1}} = \\frac{{1}}{{{det}}}{_mat(d, -b, -c, a)} = {_mat(*(_frac(v) for v in inv))}$. Check that $AA^{{-1}} = I$."),
    )


@quiz("matrix-algebra")
def transpose_of_product(rng: random.Random) -> Question:
    good = "B^{\\mathsf T}A^{\\mathsf T}"
    opts = [good, "A^{\\mathsf T}B^{\\mathsf T}", "AB", "(BA)^{-1}"]
    rng.shuffle(opts)
    return Question(
        prompt="For matrices where the product is defined, $(AB)^{\\mathsf T}$ always equals…",
        kind="choice", answer=opts.index(good), choices=[f"${o}$" for o in opts],
        solution=("Transposing reverses the order: $(AB)^{\\mathsf T} = B^{\\mathsf T}A^{\\mathsf T}$. Sizes confirm it: if $A$ is $m\\times n$ "
                  "and $B$ is $n\\times p$, then $B^{\\mathsf T}$ ($p\\times n$) times $A^{\\mathsf T}$ ($n\\times m$) is $p\\times m$, the size of $(AB)^{\\mathsf T}$."),
    )


@quiz("matrix-algebra")
def ba_entry(rng: random.Random) -> Question:
    while True:
        A, B = _rand_matrix(rng, 2, 2, -3, 4), _rand_matrix(rng, 2, 2, -3, 4)
        if _matmul(A, B) != _matmul(B, A):
            break
    AB, BA = _matmul(A, B), _matmul(B, A)
    return Question(
        prompt=(f"With $A = {_matrix_tex(A)}$ and $B = {_matrix_tex(B)}$, we have $AB = {_matrix_tex(AB)}$. "
                f"What is the top-left entry of $BA$?"),
        kind="number", answer=BA[0][0], placeholder="a number",
        solution=(f"Row 1 of $B$ times column 1 of $A$: $({B[0][0]})({A[0][0]}) + ({B[0][1]})({A[1][0]}) = {BA[0][0]}$. "
                  f"In full, $BA = {_matrix_tex(BA)} \\ne AB$: matrix multiplication isn't commutative."),
    )
