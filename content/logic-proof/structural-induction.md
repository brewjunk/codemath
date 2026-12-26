---
title: Structural induction & invariants
summary: 'Proofs over lists and trees, loop invariants, and why loops terminate.'
visualiser: structind
quiz: true
---

## Recursive definitions

Many objects in CS are built by rules, not counted by integers. A **recursive** (inductive) definition gives base elements and constructors that build new elements from old ones:

- **Lists**: `[]` is a list, and if `xs` is a list then `x : xs` (put $x$ on the front) is a list.
- **Full binary trees**: a single leaf is a tree, and if $L$ and $R$ are trees, a node with children $L$ and $R$ is a tree.
- **Expressions**: a number or a variable is an expression, and if $e_1, e_2$ are expressions then so are $(e_1 + e_2)$ and $(e_1 \times e_2)$.

Every element arises from finitely many uses of the rules, and nothing else is included. Functions on such sets are naturally defined by recursion, one equation per rule: $\text{len}([\,]) = 0$ and $\text{len}(x : xs) = 1 + \text{len}(xs)$.

## Structural induction

To prove $P(t)$ for every element $t$ of a recursively defined set:

1. **Base cases.** Prove $P$ for every base element.
2. **Constructor cases.** For each constructor, assume $P$ holds for the parts (the **induction hypothesis**) and prove it for the result.

That's ordinary [induction](/logic-proof/induction) in disguise: it's induction on the number of constructor steps used to build $t$, or on the height of a tree. But it's usually far easier to follow the structure directly.

<div class="example" markdown="1">
#### Leaves and internal nodes

**Claim.** Every full binary tree with $I$ internal nodes has $L = I + 1$ leaves.

1. **Base.** A single leaf: $L = 1$, $I = 0$, and $1 = 0 + 1$. ✓
2. **Step.** A tree $T$ built from a node with subtrees $T_1, T_2$. By the hypothesis, $L_1 = I_1 + 1$ and $L_2 = I_2 + 1$. Then $T$ has $L = L_1 + L_2$ leaves and $I = I_1 + I_2 + 1$ internal nodes, so
   $$L = (I_1 + 1) + (I_2 + 1) = (I_1 + I_2 + 1) + 1 = I + 1. \checkmark$$
3. So a full binary tree with $n$ leaves has $2n - 1$ nodes. A tournament with $n$ players needs exactly $n - 1$ matches.
</div>

The same method proves that a binary tree of height $h$ (the edges on its longest root-to-leaf path, so a lone leaf has height $0$) has at most $2^h$ leaves (so a tree with $n$ leaves has height at least $\log_2 n$, the root of the [sorting lower bound](/discrete/asymptotic-estimation)), that every expression has as many `(` as `)`, and that the length of a joined list $xs \mathbin{+\!\!+} ys$ is $\text{len}(xs) + \text{len}(ys)$.

!!! idea "Key idea"
    Proofs follow definitions. A recursive definition with one base rule and two constructors gives a proof with one base case and two inductive cases, and the induction hypothesis is available for **every** smaller part, just as a recursive function can call itself on every part.

## Loop invariants

A **loop invariant** is a statement about the variables that is true before every iteration. Proving one is induction on the number of iterations, in three parts:

1. **Initialisation.** It holds before the first iteration.
2. **Maintenance.** If it holds before an iteration, it holds after.
3. **Termination.** When the loop stops, the invariant plus the exit condition give the result you want.

To show the loop does stop, find a **variant**: a whole-number quantity that is always $\ge 0$ and strictly decreases each iteration. A decreasing sequence of natural numbers can't go on forever (by the **well-ordering principle**: every non-empty set of natural numbers has a least element), so the loop ends.

<div class="example" markdown="1">
#### Euclid's algorithm is correct and terminates

```python
def gcd(a, b):        # a, b >= 0, not both 0
    while b != 0:
        a, b = b, a % b
    return a
```

1. **Invariant:** $\gcd(a, b) = \gcd(a_0, b_0)$, the gcd of the inputs. It holds at the start, since nothing has changed.
2. **Maintenance:** $\gcd(a, b) = \gcd(b, a \bmod b)$, because $a \bmod b = a - qb$ and anything dividing two of $a$, $b$, $a - qb$ divides the third.
3. **Exit:** when $b = 0$, the invariant gives $\gcd(a_0, b_0) = \gcd(a, 0) = a$, which is returned. ✓
4. **Variant:** $b$. It's a natural number, and $a \bmod b < b$, so it strictly decreases. Hence the loop terminates.
</div>

!!! warning "Common trap"
    In the constructor case you may assume the claim for the **parts only**, never for the thing you're building. A loop invariant must be strong enough to give the answer at the exit; "$a$ and $b$ are integers" is true throughout Euclid's loop but proves nothing. And a variant must be bounded below: $b$ decreasing in the integers isn't enough if $b$ could go negative forever.

!!! cs "Why CS cares"
    Structural induction is how you prove properties of recursive functions, compilers (each rule of an interpreter preserves types: "well-typed programs don't go wrong"), parsers and data structures such as red–black trees, whose balance rules are invariants. Loop invariants are the basis of formal verification tools (Dafny, Why3) and of correctness arguments in algorithms courses, and `assert` statements are invariants you can test.
