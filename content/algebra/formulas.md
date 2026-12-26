## Groups

[Lesson →](/algebra/groups)

| | |
|---|---|
| Group axioms | closure, associativity, identity $e$, inverses $a^{-1}$ |
| Abelian | $ab = ba$ for all $a, b$ |
| Inverse of a product | $(ab)^{-1} = b^{-1}a^{-1}$ |
| Order of an element | smallest $k \ge 1$ with $g^k = e$; $\;\lvert\langle g\rangle\rvert = \operatorname{ord}(g)$ |
| Order in $\mathbb Z_n$ | $\operatorname{ord}(a) = n/\gcd(a, n)$; generators: $\varphi(n)$ of them |
| Lagrange | $H \le G \Rightarrow \lvert H\rvert$ divides $\lvert G\rvert$; $\;\lvert G\rvert = [G:H]\,\lvert H\rvert$ |
| Corollaries | $g^{\lvert G\rvert} = e$; prime order $\Rightarrow$ cyclic; Fermat and Euler |
| Dihedral $D_n$ | order $2n$; $r^n = s^2 = e$, $\;srs = r^{-1}$ |
| Symmetric group $S_n$ | all permutations; order $n!$ |

## Homomorphisms

[Lesson →](/algebra/homomorphisms)

| | |
|---|---|
| Homomorphism | $\varphi(ab) = \varphi(a)\varphi(b)$; then $\varphi(e) = e$ and $\varphi(a^{-1}) = \varphi(a)^{-1}$ |
| Kernel, image | $\ker\varphi = \{a : \varphi(a) = e\}$, $\;\operatorname{im}\varphi = \{\varphi(a)\}$, both subgroups |
| Injective | $\iff \ker\varphi = \{e\}$ |
| Isomorphism | bijective homomorphism; preserves element orders and commutativity |
| First isomorphism theorem | $G/\ker\varphi \cong \operatorname{im}\varphi$; $\;\lvert G\rvert = \lvert\ker\varphi\rvert\,\lvert\operatorname{im}\varphi\rvert$ |
| Examples | $\det$, $\;x \mapsto x \bmod n$, $\;x \mapsto e^x$ ($+ \to \times$), sign of a permutation |
| $\mathbb Z_n \to \mathbb Z_m$ | fixed by $c = \varphi(1)$ with $nc \equiv 0 \pmod m$; $\gcd(n, m)$ of them |

## Rings & finite fields

[Lesson →](/algebra/rings-fields)

| | |
|---|---|
| Ring | abelian group under $+$, associative $\times$ with $1$, distributive |
| Field | commutative ring with $1 \ne 0$ where every nonzero element has an inverse |
| $\mathbb Z_n$ | a field $\iff$ $n$ prime; for $a \ne 0$, $\gcd(a, n) > 1$ means $a$ is a zero divisor |
| Units of $\mathbb Z_n$ | $\lvert\mathbb Z_n^*\rvert = \varphi(n)$ |
| Finite fields | $\lvert F\rvert = p^n$; $\;\mathrm{GF}(p^n) = \mathbb Z_p[x]/(\text{irreducible of degree } n)$ |
| $\mathrm{GF}(8)$ | $\mathbb Z_2[x]/(x^3 + x + 1)$, using $x^3 = x + 1$ |
| AES field | $\mathrm{GF}(2^8)$ with $m(x) = x^8 + x^4 + x^3 + x + 1$ (`0x11b`) |
| Characteristic 2 | $a + a = 0$, addition $=$ XOR, $(a + b)^2 = a^2 + b^2$ |
| xtime | $x\cdot b$: shift left; if bit 8 is set, XOR `0x11b` |
