---
title: Homomorphisms
summary: 'Structure-preserving maps, kernels, isomorphism and the first isomorphism theorem.'
visualiser: homom
quiz: true
---

## Maps that respect the operation

A **homomorphism** from a [group](/algebra/groups) $G$ to a group $H$ is a function $\varphi: G \to H$ with

$$\varphi(ab) = \varphi(a)\,\varphi(b) \qquad \text{for all } a, b \in G.$$

On the left, the product is taken in $G$; on the right, in $H$. Combining then mapping gives the same answer as mapping then combining. In the interactive the two tables are exactly these two sides, and any cell where they disagree turns red.

The rule has two quick consequences:

- **The identity goes to the identity.** $\varphi(e) = \varphi(ee) = \varphi(e)\varphi(e)$; multiply both sides by $\varphi(e)^{-1}$ to get $\varphi(e) = e_H$.
- **Inverses go to inverses.** $\varphi(a)\varphi(a^{-1}) = \varphi(aa^{-1}) = \varphi(e) = e_H$, so $\varphi(a^{-1}) = \varphi(a)^{-1}$.

Examples, with the operations written out:

| Map | From | To | Why it works |
|---|---|---|---|
| $x \mapsto x \bmod n$ | $(\mathbb Z, +)$ | $(\mathbb Z_n, +)$ | [reducing mod $n$](/number-theory/modular-arithmetic) commutes with $+$ |
| $x \mapsto e^x$ | $(\mathbb R, +)$ | $(\mathbb R_{>0}, \times)$ | $e^{a + b} = e^ae^b$ |
| $A \mapsto \det A$ | invertible matrices, $\times$ | $(\mathbb R \setminus \{0\}, \times)$ | [$\det(AB) = \det A\det B$](/linear-algebra/determinants) |
| sign of a permutation | $S_n$, composition | $(\{\pm 1\}, \times)$ | parities add: even∘even and odd∘odd are even, even∘odd and odd∘even are odd |

Note that $e^x$ turns addition into multiplication, and its inverse $\ln$ turns multiplication back into addition. That's what logarithm tables (and slide rules) exploited.

!!! warning "Common trap"
    The operations on the two sides can differ, so check which is which. $x \mapsto 2x$ is a homomorphism $(\mathbb Z, +) \to (\mathbb Z, +)$, but $x \mapsto x + 1$ isn't: it sends $0$ to $1$, not to the identity. And $A \mapsto A^{\mathsf T}$ is *not* a homomorphism of matrix multiplication, because $(AB)^{\mathsf T} = B^{\mathsf T}A^{\mathsf T}$, in the wrong order.

## Kernel and image

The **kernel** is everything that lands on the identity, and the **image** is everything that gets hit:

$$\ker\varphi = \{a \in G : \varphi(a) = e_H\}, \qquad \operatorname{im}\varphi = \{\varphi(a) : a \in G\}.$$

Both are subgroups (of $G$ and $H$ respectively). The kernel measures how much information the map throws away:

**$\varphi$ is injective exactly when $\ker\varphi = \{e\}$.** If $\varphi(a) = \varphi(b)$, then $\varphi(ab^{-1}) = \varphi(a)\varphi(b)^{-1} = e_H$, so $ab^{-1}$ is in the kernel. With a trivial kernel that forces $a = b$. Conversely, if $\varphi$ is injective, only $e$ can map to $\varphi(e) = e_H$, so the kernel is $\{e\}$.

## Isomorphism

An **isomorphism** is a bijective homomorphism. If one exists, $G \cong H$: the two groups are the same group with the elements renamed, and every property defined from the operation carries across. That includes the order of each element, the number of subgroups, and whether the group is abelian.

<div class="example" markdown="1">
#### $\mathbb Z_4 \cong \mathbb Z_5^*$, but $\mathbb Z_4 \not\cong V_4$

1. $\varphi(x) = 2^x \bmod 5$ sends $0, 1, 2, 3$ to $1, 2, 4, 3$. It is a bijection onto $\mathbb Z_5^* = \{1, 2, 3, 4\}$.
2. It's a homomorphism, because $2^{a + b} = 2^a\cdot 2^b$ and $2^4 \equiv 1 \pmod 5$ (so working mod $4$ in the exponent is fine). So $\mathbb Z_4 \cong \mathbb Z_5^*$. Choose *2ˣ mod 5* in the interactive.
3. In $\mathbb Z_4$ the element $1$ has order $4$. In the Klein group $V_4$ every element squares to $e$, so no element has order $4$.
4. An isomorphism preserves orders, so no bijection $\mathbb Z_4 \to V_4$ can be a homomorphism. Try re-aiming the arrows of *ℤ₄ → V₄*: as long as the four arrows hit four different elements, some cells always stay red.
</div>

## The first isomorphism theorem

A homomorphism identifies elements of $G$ that differ by something in the kernel. In fact $\varphi(a) = \varphi(b)$ exactly when $a$ and $b$ lie in the same coset of $\ker\varphi$. So the cosets of the kernel correspond one-to-one with the elements of the image:

$$G/\ker\varphi \;\cong\; \operatorname{im}\varphi, \qquad\text{so for finite } G,\quad \lvert G\rvert = \lvert\ker\varphi\rvert\cdot\lvert\operatorname{im}\varphi\rvert.$$

(For finite groups, the counting version is [Lagrange's theorem](/algebra/groups) applied to the kernel.)

<div class="example" markdown="1">
#### $x \mapsto x \bmod 3$ on $\mathbb Z_6$

1. It is a homomorphism $\mathbb Z_6 \to \mathbb Z_3$, because $3$ divides $6$: reducing mod $6$ then mod $3$ is the same as reducing mod $3$.
2. The kernel is $\{0, 3\}$, the elements that are multiples of $3$.
3. The cosets of the kernel are $\{0, 3\}$, $\{1, 4\}$ and $\{2, 5\}$. They map to $0$, $1$ and $2$.
4. $\lvert\mathbb Z_6\rvert / \lvert\ker\varphi\rvert = 6/2 = 3 = \lvert\mathbb Z_3\rvert$, so the map is onto.
</div>

!!! idea "Key idea"
    A homomorphism is a "shadow" of $G$ in $H$: it keeps the structure but can collapse detail. The kernel is exactly what collapses, and $G$ divided by its kernel is a perfect copy of the image.

!!! cs "Why CS cares"
    Many tricks in computing are homomorphisms. A checksum mod $9$ (casting out nines) checks arithmetic because $x \mapsto x \bmod 9$ respects $+$ and $\times$. Textbook [RSA](/number-theory/rsa) is multiplicative: $E(m_1)E(m_2) = E(m_1m_2)$, which is a weakness for plain RSA and the starting idea of homomorphic encryption (computing on encrypted data). The [Chinese remainder theorem](/number-theory/chinese-remainder) is the isomorphism $\mathbb Z_{mn} \cong \mathbb Z_m \times \mathbb Z_n$ for coprime $m, n$, which is how big-number libraries split work into small moduli. And every [linear map](/linear-algebra/change-of-basis) is a homomorphism of the additive groups of its vector spaces.
