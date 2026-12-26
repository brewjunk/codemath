"""Quick-check generators for the Multivariable calculus & optimisation section."""
from __future__ import annotations

import math
import random
from fractions import Fraction as F

from . import Question, quiz



def _pb(x) -> str:
    """A number for a product: negatives in brackets."""
    t = _fs(F(x))
    return f"({t})" if F(x) < 0 else t

def _fs(x) -> str:
    x = F(x)
    s = str(x.numerator) if x.denominator == 1 else f"\\tfrac{{{abs(x.numerator)}}}{{{x.denominator}}}"
    return ("-" + s) if x < 0 and x.denominator != 1 else s


def _mat(A) -> str:
    return "\\begin{pmatrix} " + " \\\\ ".join(" & ".join(str(v) for v in r) for r in A) + " \\end{pmatrix}"


def _mono(c, var: str, first: bool = False) -> str:
    """One term c·var for a polynomial display: drops zero terms and unit coefficients."""
    c = F(c)
    if c == 0:
        return ""
    mag = "" if abs(c) == 1 and var else _fs(abs(c))
    body = mag + var
    if first:
        return ("-" if c < 0 else "") + body
    return (" - " if c < 0 else " + ") + body


def _poly(*terms) -> str:
    """terms: (coef, var) pairs; returns e.g. '3x^2 - xy + 2y^2'."""
    out = ""
    for c, v in terms:
        out += _mono(c, v, first=not out)
    return out or "0"


_LAM = "\\lambda"


def _cv(k, v: str) -> str:
    """Coefficient times symbol, without a unit coefficient: 3λ, λ, ½λ."""
    k = F(k)
    return v if k == 1 else ("-" + v if k == -1 else _fs(k) + v)


def _pw(v: str, k: int) -> str:
    return "" if k == 0 else v if k == 1 else f"{v}^{{{k}}}"


def _small(rng, lo=-3, hi=4, nz=False):
    while True:
        v = rng.randint(lo, hi)
        if v or not nz:
            return v


# ---------------------------------------------------------------- matrix calculus

@quiz("matrix-calculus")
def grad_quadratic_form(rng: random.Random) -> Question:
    A = [[_small(rng), _small(rng)], [_small(rng), _small(rng)]]
    x = [_small(rng, -2, 3, True), _small(rng, -2, 3, True)]
    S = [[A[i][j] + A[j][i] for j in range(2)] for i in range(2)]
    g = tuple(S[i][0] * x[0] + S[i][1] * x[1] for i in range(2))
    return Question(
        prompt=f"With $A = {_mat(A)}$ and $f(\\mathbf x) = \\mathbf x^{{\\mathsf T}}A\\mathbf x$, find $\\nabla f$ at $\\mathbf x = ({x[0]}, {x[1]})$.",
        kind="vector", answer=g, placeholder="(a, b)",
        solution=(f"$\\nabla(\\mathbf x^{{\\mathsf T}}A\\mathbf x) = (A + A^{{\\mathsf T}})\\mathbf x$, and $A + A^{{\\mathsf T}} = {_mat(S)}$. "
                  f"Multiplying by $({x[0]}, {x[1]})$ gives $({g[0]}, {g[1]})$."),
    )


@quiz("matrix-calculus")
def grad_least_squares(rng: random.Random) -> Question:
    A = [[_small(rng, -2, 3), _small(rng, -2, 3)] for _ in range(2)]
    b = [_small(rng), _small(rng)]
    x = [_small(rng, -2, 2), _small(rng, -2, 2)]
    r = [A[i][0] * x[0] + A[i][1] * x[1] - b[i] for i in range(2)]
    g = tuple(2 * (A[0][j] * r[0] + A[1][j] * r[1]) for j in range(2))
    return Question(
        prompt=(f"With $A = {_mat(A)}$ and $\\mathbf b = ({b[0]}, {b[1]})$, find the gradient of $\\lVert A\\mathbf x - \\mathbf b\\rVert^2$ "
                f"at $\\mathbf x = ({x[0]}, {x[1]})$."),
        kind="vector", answer=g, placeholder="(a, b)",
        solution=(f"The residual is $A\\mathbf x - \\mathbf b = ({r[0]}, {r[1]})$. The gradient is $2A^{{\\mathsf T}}(A\\mathbf x - \\mathbf b) = "
                  f"2 {_mat([[A[0][0], A[1][0]], [A[0][1], A[1][1]]])}\\begin{{pmatrix}} {r[0]} \\\\ {r[1]} \\end{{pmatrix}} = ({g[0]}, {g[1]})$."),
    )


@quiz("matrix-calculus")
def jacobian_entry(rng: random.Random) -> Question:
    p, q = rng.randint(1, 3), rng.randint(1, 3)
    c = rng.randint(2, 5)
    x0, y0 = rng.randint(1, 3), rng.randint(1, 3)
    i, j = rng.randint(1, 2), rng.randint(1, 2)
    f1 = _pw("x", p) + _pw("y", q)
    f2 = f"{c}x + y^2"
    var = "x" if j == 1 else "y"
    if i == 1 and j == 1:
        v = p * x0 ** (p - 1) * y0 ** q; d = _mono(p, _pw("x", p - 1) + _pw("y", q), True)
    elif i == 1:
        v = q * x0 ** p * y0 ** (q - 1); d = _mono(q, _pw("x", p) + _pw("y", q - 1), True)
    elif j == 1:
        v = c; d = str(c)
    else:
        v = 2 * y0; d = "2y"
    fi = f1 if i == 1 else f2
    return Question(
        prompt=(f"For $\\mathbf f(x, y) = \\left({f1},\\ {f2}\\right)$, what is the Jacobian entry "
                f"$J_{{{i}{j}}} = \\partial f_{i}/\\partial {var}$ at $({x0}, {y0})$?"),
        kind="number", answer=v, placeholder="a number",
        solution=(f"Row {i} of the Jacobian holds the partials of the output $f_{i} = {fi}$, and column {j} is the variable ${var}$. "
                  f"$\\partial f_{i}/\\partial {var} = {d}$, which is ${v}$ at $({x0}, {y0})$."),
    )


@quiz("matrix-calculus")
def chain_rule_shape(rng: random.Random) -> Question:
    n, m, p = rng.sample(range(2, 9), 3)
    opts = [f"${p} \\times {n}$", f"${n} \\times {p}$", f"${p} \\times {m}$", f"${m} \\times {n}$"]
    order = list(range(4))
    rng.shuffle(order)
    return Question(
        prompt=(f"$\\mathbf f : \\mathbb R^{{{n}}} \\to \\mathbb R^{{{m}}}$ and $\\mathbf g : \\mathbb R^{{{m}}} \\to \\mathbb R^{{{p}}}$. "
                "What shape is the Jacobian of $\\mathbf g \\circ \\mathbf f$?"),
        kind="choice", answer=order.index(0), choices=[opts[k] for k in order],
        solution=(f"$J_{{\\mathbf g \\circ \\mathbf f}} = J_{{\\mathbf g}}J_{{\\mathbf f}}$, a (${p} \\times {m}$) matrix times an (${m} \\times {n}$) one: ${p} \\times {n}$. "
                  "Rows are outputs and columns are inputs."),
    )


@quiz("matrix-calculus")
def backprop_scalar(rng: random.Random) -> Question:
    x = rng.choice([1, 2, 3])
    w1 = rng.choice([F(1), F(3, 2), F(2), F(1, 2)])
    b1 = rng.choice([0, -1, 1])
    v = rng.choice([F(1, 2), F(1), F(2), F(-1)])
    y = rng.randint(-2, 5)
    z = w1 * x + b1
    if z <= 0:
        b1 = 1; z = w1 * x + b1
    hh = z
    yhat = v * hh
    dy = yhat - y
    target = rng.choice(["v", "w1"])
    ans = dy * hh if target == "v" else dy * v * x
    return Question(
        prompt=(f"A network computes $z = w_1x + b_1$, $h = \\mathrm{{ReLU}}(z)$, $\\hat y = vh$, $L = \\tfrac12(\\hat y - y)^2$, with "
                f"$x = {x}$, $w_1 = {_fs(w1)}$, $b_1 = {b1}$, $v = {_fs(v)}$ and $y = {y}$. What is $\\partial L/\\partial {'v' if target == 'v' else 'w_1'}$?"),
        kind="number", answer=ans, placeholder="a number",
        solution=(f"Forward: $z = {_fs(z)}$, $h = {_fs(hh)}$ (since $z > 0$), $\\hat y = {_fs(yhat)}$. Backward: $\\partial L/\\partial \\hat y = \\hat y - y = {_fs(dy)}$. "
                  + (f"$\\partial L/\\partial v = (\\partial L/\\partial \\hat y)\\,h = {_pb(dy)} \\times {_pb(hh)} = {_fs(ans)}$." if target == "v" else
                     f"$\\partial L/\\partial h = {_pb(dy)} \\times {_pb(v)} = {_fs(dy * v)}$; ReLU's slope is $1$, so $\\partial L/\\partial z$ is the same; "
                     f"then $\\partial L/\\partial w_1 = (\\partial L/\\partial z)\\,x = {_pb(dy * v)} \\times {_pb(x)} = {_fs(ans)}$.")),
    )


@quiz("matrix-calculus")
def hessian_determinant(rng: random.Random) -> Question:
    a, b, c = _small(rng, -3, 4, True), _small(rng, -4, 5), _small(rng, -3, 4, True)
    det = 4 * a * c - b * b
    terms = _poly((a, "x^2"), (b, "xy"), (c, "y^2"))
    return Question(
        prompt=f"What is the determinant of the Hessian of $f(x, y) = {terms}$?",
        kind="number", answer=det, placeholder="a whole number",
        solution=f"$H = \\begin{{pmatrix}} {2 * a} & {b} \\\\ {b} & {2 * c} \\end{{pmatrix}}$, so $\\det H = ({2 * a})({2 * c}) - ({b})^2 = {det}$.",
    )


# ---------------------------------------------------------------- Taylor in n dimensions & convexity

@quiz("taylor-convexity")
def quadratic_model_value(rng: random.Random) -> Question:
    f0 = rng.randint(-3, 6)
    g = [_small(rng), _small(rng)]
    a, c = rng.randint(1, 6), rng.randint(-4, 6)
    b = _small(rng, -3, 3)
    h = [rng.choice([F(1, 10), F(-1, 10), F(2, 10)]), rng.choice([F(1, 10), F(-1, 10), F(-2, 10), F(0)])]
    lin = g[0] * h[0] + g[1] * h[1]
    quad = a * h[0] ** 2 + 2 * b * h[0] * h[1] + c * h[1] ** 2
    ans = f0 + lin + quad / 2
    hs = lambda v: f"{float(v):g}"
    return Question(
        prompt=(f"At $\\mathbf p$, $f(\\mathbf p) = {f0}$, $\\nabla f(\\mathbf p) = ({g[0]}, {g[1]})$ and $H(\\mathbf p) = {_mat([[a, b], [b, c]])}$. "
                f"Use the second-order Taylor model to estimate $f(\\mathbf p + \\mathbf h)$ for $\\mathbf h = ({hs(h[0])}, {hs(h[1])})$."),
        kind="number", answer=float(ans), placeholder="a decimal",
        solution=(f"$\\nabla f^{{\\mathsf T}}\\mathbf h = {hs(lin)}$ and $\\mathbf h^{{\\mathsf T}}H\\mathbf h = {a}h_1^2 + 2({b})h_1h_2 + ({c})h_2^2 = {hs(quad)}$. "
                  f"So $f \\approx {f0} + ({hs(lin)}) + \\tfrac12({hs(quad)}) = {hs(ans)}$."),
    )


def _sym_with_eigs(rng, l1, l2):
    """A symmetric integer matrix with eigenvalues l1, l2: [[m, d], [d, m]] (eigenvalues m ± d) when possible, else diagonal."""
    if (l1 + l2) % 2 == 0 and l1 != l2 and rng.random() < 0.6:
        m, d = (l1 + l2) // 2, (l2 - l1) // 2
        return [[m, d], [d, m]]
    return [[l1, 0], [0, l2]] if rng.random() < .5 else [[l2, 0], [0, l1]]


@quiz("taylor-convexity")
def classify_by_hessian(rng: random.Random) -> Question:
    case = rng.randint(0, 3)
    l = {0: sorted(rng.sample([1, 2, 3, 4, 5, 6], 2)), 1: sorted(rng.sample([-6, -5, -4, -3, -2, -1], 2)),
         2: [rng.choice([-5, -3, -1]), rng.choice([1, 3, 5])], 3: [0, rng.choice([-4, -2, 2, 4])]}[case]
    l1, l2 = sorted(l)
    H = _sym_with_eigs(rng, l1, l2)
    labels = ["Local minimum", "Local maximum", "Saddle point", "The test is inconclusive"]
    why = {0: "both eigenvalues are positive, so $H$ is positive definite", 1: "both eigenvalues are negative, so $H$ is negative definite",
           2: "the eigenvalues have opposite signs, so $H$ is indefinite", 3: "one eigenvalue is $0$, so $H$ is only semidefinite"}[case]
    tr, det = H[0][0] + H[1][1], H[0][0] * H[1][1] - H[0][1] ** 2
    return Question(
        prompt=f"$\\nabla f(\\mathbf p) = \\mathbf 0$ and the Hessian there is $H = {_mat(H)}$. What kind of stationary point is $\\mathbf p$?",
        kind="choice", answer=case, choices=labels,
        solution=(f"$\\operatorname{{tr}} H = {tr}$ and $\\det H = {det}$, so the eigenvalues are ${l1}$ and ${l2}$ (they sum to the trace and multiply to the determinant). "
                  f"Here {why}."),
    )


@quiz("taylor-convexity")
def classify_cubic(rng: random.Random) -> Question:
    k = rng.randint(1, 3)
    c = rng.choice([-3, -2, -1, 1, 2, 3])
    sx = rng.choice([1, -1])
    x0 = sx * k
    f = f"x^3 - {3 * k * k}x {'+' if c > 0 else '-'} {'' if abs(c) == 1 else abs(c)}y^2"
    fxx, fyy = 6 * x0, 2 * c
    if fxx > 0 and fyy > 0: ans = 0
    elif fxx < 0 and fyy < 0: ans = 1
    else: ans = 2
    labels = ["Local minimum", "Local maximum", "Saddle point", "The test is inconclusive"]
    return Question(
        prompt=f"$f(x, y) = {f}$ has a stationary point at $({x0}, 0)$. What kind is it?",
        kind="choice", answer=ans, choices=labels,
        solution=(f"$\\nabla f = (3x^2 - {3 * k * k},\\ {2 * c}y)$ vanishes at $(\\pm{k}, 0)$. $H = \\begin{{pmatrix}} 6x & 0 \\\\ 0 & {2 * c} \\end{{pmatrix}}$, "
                  f"which is $\\begin{{pmatrix}} {fxx} & 0 \\\\ 0 & {fyy} \\end{{pmatrix}}$ at $({x0}, 0)$: eigenvalues ${fxx}$ and ${fyy}$, so it's a "
                  f"{labels[ans].lower()}."),
    )


@quiz("taylor-convexity")
def newton_on_quadratic(rng: random.Random) -> Question:
    while True:
        a, c = rng.randint(1, 5), rng.randint(1, 5)
        b = rng.randint(-2, 2)
        if a * c - b * b > 0:
            break
    xs = [rng.randint(-3, 3), rng.randint(-3, 3)]
    bv = [a * xs[0] + b * xs[1], b * xs[0] + c * xs[1]]
    start = [rng.randint(-4, 4), rng.randint(-4, 4)]
    return Question(
        prompt=(f"$f(\\mathbf x) = \\tfrac12\\mathbf x^{{\\mathsf T}}A\\mathbf x - \\mathbf b^{{\\mathsf T}}\\mathbf x$ with $A = {_mat([[a, b], [b, c]])}$ and "
                f"$\\mathbf b = ({bv[0]}, {bv[1]})$. Where does one Newton step from $({start[0]}, {start[1]})$ land?"),
        kind="vector", answer=tuple(xs), placeholder="(x, y)",
        solution=(f"$\\nabla f = A\\mathbf x - \\mathbf b$ and $H = A$. The Newton step $\\mathbf x - A^{{-1}}(A\\mathbf x - \\mathbf b) = A^{{-1}}\\mathbf b$ "
                  f"doesn't depend on the start: a quadratic's model is the quadratic itself. Solving $A\\mathbf x = \\mathbf b$ gives $({xs[0]}, {xs[1]})$."),
    )


_CONVEX = [
    ("$x^2 + y^2$", True, "$H = 2I$ is positive definite."),
    ("$e^{x + y}$", True, "$H = e^{x+y}\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}$ has eigenvalues $0$ and $2e^{x+y}$: positive semidefinite."),
    ("$\\lVert A\\mathbf x - \\mathbf b\\rVert^2$", True, "$H = 2A^{\\mathsf T}A$, and $\\mathbf h^{\\mathsf T}A^{\\mathsf T}A\\mathbf h = \\lVert A\\mathbf h\\rVert^2 \\ge 0$."),
    ("$3x - 2y + 7$", True, "Linear functions are convex (and concave): $H = 0$."),
    ("$x^2 + 4xy + y^2$", False, "$H = \\begin{pmatrix} 2 & 4 \\\\ 4 & 2 \\end{pmatrix}$ has eigenvalues $6$ and $-2$."),
    ("$x^2 - y^2$", False, "$H$ has the eigenvalue $-2$: a saddle."),
    ("$\\sin x + y^2$", False, "$f_{xx} = -\\sin x$ is negative where $\\sin x > 0$."),
    ("$x^4 + y^4 - 4xy$", False, "$H(0, 0)$ has the eigenvalue $-4$."),
    ("$\\max(x, y)$", True, "A maximum of convex (here linear) functions is convex, even though it isn't differentiable."),
    ("$x^2y^2$", False, "$H(1, 1) = \\begin{pmatrix} 2 & 4 \\\\ 4 & 2 \\end{pmatrix}$ has eigenvalues $6$ and $-2$."),
]


@quiz("taylor-convexity")
def which_is_convex(rng: random.Random) -> Question:
    want = rng.random() < 0.5
    pick = rng.choice([c for c in _CONVEX if c[1] == want])
    others = rng.sample([c for c in _CONVEX if c[1] != want], 3)
    opts = others + [pick]
    rng.shuffle(opts)
    return Question(
        prompt=f"Which of these functions on $\\mathbb R^2$ is {'convex' if want else 'not convex'}?",
        kind="choice", answer=opts.index(pick), choices=[o[0] for o in opts],
        solution=f"{pick[0]}: {pick[2]} The other three are {'not convex' if want else 'convex'}.",
    )


@quiz("taylor-convexity")
def gd_max_step(rng: random.Random) -> Question:
    l1, l2 = sorted(rng.sample([1, 2, 4, 5, 8, 10, 20], 2))
    H = _sym_with_eigs(rng, l1, l2)
    ans = F(2, l2)
    return Question(
        prompt=(f"Gradient descent $\\mathbf x \\leftarrow \\mathbf x - \\eta\\nabla f$ runs on $f(\\mathbf x) = \\tfrac12\\mathbf x^{{\\mathsf T}}H\\mathbf x$ with "
                f"$H = {_mat(H)}$. It converges from every start exactly when $0 < \\eta < \\eta^*$. What is $\\eta^*$?"),
        kind="number", answer=ans, placeholder="a number (fractions ok)",
        solution=(f"The eigenvalues of $H$ are ${l1}$ and ${l2}$. Along each eigenvector the update multiplies the error by $1 - \\eta\\lambda$, which "
                  f"must have size below $1$, which means $0 < \\eta < 2/\\lambda$ for both eigenvalues: $\\eta^* = 2/\\lambda_{{\\max}} = 2/{l2} = {_fs(ans)}$. "
                  f"The condition number ${_fs(F(l2, l1))}$ sets how slowly the other direction then converges."),
    )


# ---------------------------------------------------------------- Lagrange multipliers

@quiz("lagrange-multipliers")
def max_product_on_line(rng: random.Random) -> Question:
    a, b = rng.randint(1, 4), rng.randint(1, 4)
    c = rng.choice([4, 6, 8, 12])
    x, y = F(c, 2 * a), F(c, 2 * b)
    best = x * y
    lam = F(c, 2 * a * b)
    return Question(
        prompt=f"Maximise $xy$ subject to ${'' if a == 1 else a}x + {'' if b == 1 else b}y = {c}$. What is the maximum value?",
        kind="number", answer=best, placeholder="a number (fractions ok)",
        solution=(f"$\\nabla(xy) = (y, x)$ and $\\nabla g = ({a}, {b})$, so $y = {_cv(a, _LAM)}$ and $x = {_cv(b, _LAM)}$. "
                  f"Substituting: ${_cv(2 * a * b, _LAM)} = {c}$, so $\\lambda = {_fs(lam)}$, $x = {_fs(x)}$, $y = {_fs(y)}$, and $xy = {_fs(best)}$."),
    )


@quiz("lagrange-multipliers")
def min_distance_to_line(rng: random.Random) -> Question:
    a, b = rng.choice([(1, 1), (1, 2), (2, 1), (3, 4), (1, 3), (2, 3)])
    c = rng.randint(2, 10)
    best = F(c * c, a * a + b * b)
    lam = F(2 * c, a * a + b * b)
    return Question(
        prompt=f"Minimise $x^2 + y^2$ subject to ${'' if a == 1 else a}x + {'' if b == 1 else b}y = {c}$. What is the minimum value?",
        kind="number", answer=best, placeholder="a number (fractions ok)",
        solution=(f"$\\nabla f = (2x, 2y) = \\lambda({a}, {b})$, so $x = {_cv(F(a, 2), _LAM)}$ and $y = {_cv(F(b, 2), _LAM)}$. The constraint gives "
                  + (f"${_cv(F(a * a + b * b, 2), _LAM)} = {c}$, so " if a * a + b * b != 2 else "")
                  + f"$\\lambda = {_fs(lam)}$, and $x^2 + y^2 = \\tfrac{{\\lambda^2}}{{4}}({a * a + b * b}) = {_fs(best)}$. "
                  f"(It's the squared distance from the origin to the line, $c^2/(a^2 + b^2)$.)"),
    )


@quiz("lagrange-multipliers")
def linear_on_circle(rng: random.Random) -> Question:
    a, b = rng.choice([(3, 4), (4, 3), (5, 12), (12, 5), (6, 8), (8, 6), (3, -4), (-6, 8)])
    r = rng.randint(1, 4)
    s = round(math.hypot(a, b))
    want_max = rng.random() < 0.6
    ans = r * s if want_max else -r * s
    expr = _poly((a, "x"), (b, "y"))
    return Question(
        prompt=f"What is the {'maximum' if want_max else 'minimum'} of ${expr}$ on the circle $x^2 + y^2 = {r * r}$?",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"$({a}, {b}) = \\lambda(2x, 2y)$, so $(x, y)$ is parallel to $({a}, {b})$, with length ${r}$: $(x, y) = \\pm{_fs(F(r, s))}({a}, {b})$. "
                  f"Then the value is $\\pm{_fs(F(r, s))} \\times {a * a + b * b} = \\pm{r * s}$, so the {'maximum' if want_max else 'minimum'} is ${ans}$. "
                  f"(The Cauchy–Schwarz bound $r\\sqrt{{a^2 + b^2}}$.)"),
    )


@quiz("lagrange-multipliers")
def box_on_budget(rng: random.Random) -> Question:
    k = rng.randint(1, 5)
    S = 6 * k * k
    return Question(
        prompt=f"A closed box has sides $x, y, z > 0$ and surface area ${S}$. What is the largest possible volume?",
        kind="number", answer=k ** 3, placeholder="a number",
        solution=(f"Maximise $xyz$ subject to $2(xy + yz + zx) = {S}$. Lagrange gives $yz = 2\\lambda(y + z)$, $xz = 2\\lambda(x + z)$, $xy = 2\\lambda(x + y)$, "
                  f"which force $x = y = z$. Then $6x^2 = {S}$, $x = {k}$, and the volume is ${k}^3 = {k ** 3}$."),
    )


@quiz("lagrange-multipliers")
def shadow_price(rng: random.Random) -> Question:
    lam = rng.choice([F(1, 2), F(2), F(3), F(5, 2), F(4), F(-1)])
    f0 = rng.randint(10, 50)
    dc = rng.choice([F(1, 10), F(2, 10), F(-1, 10), F(1, 2)])
    ans = f0 + lam * dc
    return Question(
        prompt=(f"Maximising $f$ subject to $g(\\mathbf x) = c$ gives the optimal value ${f0}$, with multiplier $\\lambda = {_fs(lam)}$. "
                f"Estimate the optimal value if $c$ changes by ${float(dc):g}$."),
        kind="number", answer=float(ans), placeholder="a decimal",
        solution=f"$\\frac{{df^*}}{{dc}} = \\lambda$, so $f^* \\approx {f0} + ({_fs(lam)})({float(dc):g}) = {float(ans):g}$.",
    )


@quiz("lagrange-multipliers")
def quadratic_form_on_circle(rng: random.Random) -> Question:
    l1, l2 = sorted(rng.sample([1, 2, 3, 4, 5, 6, 7], 2))
    if (l1 + l2) % 2:
        A = [[l1, 0], [0, l2]] if rng.random() < .5 else [[l2, 0], [0, l1]]
    else:
        m, d = (l1 + l2) // 2, (l2 - l1) // 2
        A = [[m, d], [d, m]]
    want_max = rng.random() < 0.6
    ans = l2 if want_max else l1
    q = _poly((A[0][0], "x^2"), (2 * A[0][1], "xy"), (A[1][1], "y^2"))
    return Question(
        prompt=f"What is the {'maximum' if want_max else 'minimum'} of ${q}$ on the unit circle $x^2 + y^2 = 1$?",
        kind="number", answer=ans, placeholder="a number",
        solution=(f"This is $\\mathbf x^{{\\mathsf T}}A\\mathbf x$ with $A = {_mat(A)}$. Lagrange gives $2A\\mathbf x = 2\\lambda\\mathbf x$: $\\mathbf x$ is a unit eigenvector, "
                  f"and the value there is $\\mathbf x^{{\\mathsf T}}\\lambda\\mathbf x = \\lambda$. The eigenvalues are ${l1}$ and ${l2}$, so the "
                  f"{'maximum' if want_max else 'minimum'} is ${ans}$."),
    )


# ---------------------------------------------------------------- multiple integrals

@quiz("multiple-integrals")
def rectangle_linear(rng: random.Random) -> Question:
    a, b = rng.randint(1, 4), rng.randint(1, 4)
    p, q = rng.randint(1, 4), rng.randint(0, 3)
    ans = F(p * a * a * b, 2) + F(q * a * b * b, 2)
    inner = _poly((p * b, "x"), (F(q * b * b, 2), ""))
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_0^{{{a}}}\\!\\!\\int_0^{{{b}}} ({_poly((p, 'x'), (q, 'y'))})\\,dy\\,dx$.",
        kind="number", answer=ans, placeholder="a number (fractions ok)",
        solution=(f"Inner, with $x$ fixed: $\\int_0^{{{b}}} ({_poly((p, 'x'), (q, 'y'))})\\,dy = {inner}$. "
                  f"Outer: $\\int_0^{{{a}}} ({inner})\\,dx = {_fs(ans)}$."),
    )


@quiz("multiple-integrals")
def rectangle_product(rng: random.Random) -> Question:
    a, b = rng.randint(1, 3), rng.randint(1, 3)
    m, k = rng.randint(0, 3), rng.randint(1, 3)
    X, Y = F(a ** (m + 1), m + 1), F(b ** (k + 1), k + 1)
    term = _pw("x", m) + _pw("y", k)
    return Question(
        prompt=f"Evaluate $\\displaystyle\\int_0^{{{a}}}\\!\\!\\int_0^{{{b}}} {term}\\,dy\\,dx$.",
        kind="number", answer=X * Y, placeholder="a number (fractions ok)",
        solution=(f"The integrand is a product of a function of $x$ and a function of $y$ over a rectangle, so the integral splits: "
                  f"$\\left(\\int_0^{{{a}}} {_pw('x', m) or '1'}\\,dx\\right)\\left(\\int_0^{{{b}}} {_pw('y', k)}\\,dy\\right) = {_fs(X)} \\times {_fs(Y)} = {_fs(X * Y)}$."),
    )


@quiz("multiple-integrals")
def triangle_monomial(rng: random.Random) -> Question:
    m, k = rng.randint(0, 3), rng.randint(0, 2)
    ans = F(1, (k + 1) * (m + k + 2))
    term = (_pw("x", m) + _pw("y", k)) or "1"
    return Question(
        prompt=f"$D$ is the triangle $0 \\le y \\le x \\le 1$. Evaluate $\\displaystyle\\iint_D {term}\\,dA$.",
        kind="number", answer=ans, placeholder="a fraction",
        solution=(f"For each $x$, $y$ runs from $0$ to $x$: $\\int_0^1\\!\\int_0^x {term}\\,dy\\,dx$. The inner integral is "
                  f"${_mono(F(1, k + 1), _pw('x', m + k + 1) or '1', True)}$, and $\\int_0^1 {_mono(F(1, k + 1), _pw('x', m + k + 1) or '1', True)}\\,dx = {_fs(ans)}$."),
    )


@quiz("multiple-integrals")
def swap_order(rng: random.Random) -> Question:
    cases = [
        ("\\int_0^1\\!\\int_0^x f\\,dy\\,dx", "\\int_0^1\\!\\int_y^1 f\\,dx\\,dy", ["\\int_0^1\\!\\int_0^y f\\,dx\\,dy", "\\int_0^1\\!\\int_0^1 f\\,dx\\,dy", "\\int_0^x\\!\\int_0^1 f\\,dx\\,dy"],
         "the triangle $0 \\le y \\le x \\le 1$: for each $y$, $x$ runs from $y$ to $1$"),
        ("\\int_0^1\\!\\int_{x^2}^{1} f\\,dy\\,dx", "\\int_0^1\\!\\int_0^{\\sqrt y} f\\,dx\\,dy", ["\\int_0^1\\!\\int_{\\sqrt y}^1 f\\,dx\\,dy", "\\int_0^1\\!\\int_0^{y^2} f\\,dx\\,dy", "\\int_0^1\\!\\int_{y^2}^1 f\\,dx\\,dy"],
         "$x^2 \\le y \\le 1$ with $0 \\le x \\le 1$, which is $0 \\le x \\le \\sqrt y$"),
        ("\\int_0^2\\!\\int_0^{2 - x} f\\,dy\\,dx", "\\int_0^2\\!\\int_0^{2 - y} f\\,dx\\,dy", ["\\int_0^2\\!\\int_{2 - y}^2 f\\,dx\\,dy", "\\int_0^2\\!\\int_0^{y} f\\,dx\\,dy", "\\int_0^{2-y}\\!\\int_0^2 f\\,dx\\,dy"],
         "the triangle $x, y \\ge 0$, $x + y \\le 2$: for each $y$, $x$ runs from $0$ to $2 - y$"),
        ("\\int_0^1\\!\\int_y^{1} f\\,dx\\,dy", "\\int_0^1\\!\\int_0^x f\\,dy\\,dx", ["\\int_0^1\\!\\int_x^1 f\\,dy\\,dx", "\\int_0^1\\!\\int_0^1 f\\,dy\\,dx", "\\int_y^1\\!\\int_0^1 f\\,dy\\,dx"],
         "the triangle $0 \\le y \\le x \\le 1$: for each $x$, $y$ runs from $0$ to $x$"),
    ]
    given, right, wrong, why = rng.choice(cases)
    opts = [right] + wrong
    order = list(range(4)); rng.shuffle(order)
    return Question(
        prompt=f"Which iterated integral equals $\\displaystyle {given}$ with the order of integration reversed?",
        kind="choice", answer=order.index(0), choices=[f"$\\displaystyle {opts[k]}$" for k in order],
        solution=f"The region is {why}. Reversed, that's $\\displaystyle {right}$. (The outer limits must be constants; only the inner limits may depend on the outer variable.)",
    )


@quiz("multiple-integrals")
def polar_disc(rng: random.Random) -> Question:
    R = rng.randint(1, 3)
    k = rng.randint(0, 2)
    ans = F(R ** (2 * k + 2), k + 1)
    integrand = {0: "1", 1: "(x^2 + y^2)", 2: "(x^2 + y^2)^2"}[k]
    rpow = {0: "r", 1: "r^3", 2: "r^5"}[k]
    rint = {0: "1", 1: "r^2", 2: "r^4"}[k]
    return Question(
        prompt=(f"Evaluate $\\displaystyle\\iint_{{x^2 + y^2 \\le {R * R}}} {integrand}\\,dA$. "
                f"The answer is $c\\pi$: give $c$."),
        kind="number", answer=ans, placeholder="the coefficient of π",
        solution=(f"In polar coordinates the integrand is ${rint}$ and $dA = r\\,dr\\,d\\theta$, so it's "
                  f"$\\int_0^{{2\\pi}}\\!\\int_0^{{{R}}} {rpow}\\,dr\\,d\\theta = 2\\pi\\cdot\\tfrac{{{R}^{{{2 * k + 2}}}}}{{{2 * k + 2}}} = {_fs(ans)}\\pi$."),
    )


@quiz("multiple-integrals")
def density_constant(rng: random.Random) -> Question:
    a, b = rng.randint(1, 3), rng.randint(1, 3)
    kind = rng.randint(0, 1)
    if kind == 0:
        total = F(a * a, 2) * F(b * b, 2); f = "xy"
    else:
        total = F(a * a * b, 2) + F(a * b * b, 2); f = "(x + y)"
    return Question(
        prompt=f"$f(x, y) = c\\,{f}$ on $[0, {a}] \\times [0, {b}]$ (and $0$ elsewhere) is a joint density. What is $c$?",
        kind="number", answer=1 / total, placeholder="a fraction",
        solution=(f"A density integrates to $1$. $\\int_0^{{{a}}}\\!\\int_0^{{{b}}} {f}\\,dy\\,dx = {_fs(total)}$, so $c = {_fs(1 / total)}$."),
    )


@quiz("multiple-integrals")
def uniform_sum_probability(rng: random.Random) -> Question:
    t = rng.choice([F(1, 2), F(1, 3), F(2, 3), F(3, 4), F(1), F(3, 2), F(5, 4), F(4, 3)])
    if t <= 1:
        ans = t * t / 2
        how = f"the triangle under $x + y = {_fs(t)}$ has area $\\tfrac12({_fs(t)})^2 = {_fs(ans)}$"
    else:
        ans = 1 - (2 - t) ** 2 / 2
        how = f"the region above the line is a corner triangle of area $\\tfrac12(2 - {_fs(t)})^2 = {_fs(1 - ans)}$, so the answer is $1 - {_fs(1 - ans)} = {_fs(ans)}$"
    return Question(
        prompt=f"$X$ and $Y$ are independent and Uniform$(0, 1)$. What is $P(X + Y \\le {_fs(t)})$?",
        kind="number", answer=ans, placeholder="a fraction",
        solution=(f"The joint density is $1$ on the unit square, so the probability is the area of the part of the square where $x + y \\le {_fs(t)}$: {how}."),
    )
