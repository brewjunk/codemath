---
title: Asymptotic notation
summary: Big-O, Θ and Ω, and how running times compare.
visualiser: growth
quiz: true
---

## Why asymptotics

Exact operation counts depend on the machine, the language and the compiler. Asymptotic notation keeps only what matters for large inputs, the **growth rate**, and ignores constant factors and lower-order terms.

## The definitions

| Notation | Meaning | Definition |
|---|---|---|
| $f = O(g)$ | $f$ grows **at most** like $g$ | $\exists c > 0,\ n_0:\ \forall n \ge n_0,\ f(n) \le c\,g(n)$ |
| $f = \Omega(g)$ | $f$ grows **at least** like $g$ | $\exists c > 0,\ n_0:\ \forall n \ge n_0,\ f(n) \ge c\,g(n)$ |
| $f = \Theta(g)$ | $f$ grows **exactly** like $g$ | both $O(g)$ and $\Omega(g)$ |
| $f = o(g)$, also $f \ll g$ (in number theory, $\ll$ often means $O$) | $f$ grows strictly slower | $f(n)/g(n) \to 0$ |
| $f \sim g$ | $f$ is **asymptotically equal** to $g$ | $f(n)/g(n) \to 1$ |

To *prove* $f = O(g)$, exhibit a **witness**: specific constants $c$ and $n_0$. In *Big-O witness* mode, slide $c$ and watch $n_0$ move: a bigger $c$ needs a smaller $n_0$.

<div class="example" markdown="1">
#### Show $3n^2 + 10n + 40 = O(n^2)$

1. For $n \ge 1$: $10n \le 10n^2$ and $40 \le 40n^2$.
2. So $3n^2 + 10n + 40 \le 3n^2 + 10n^2 + 40n^2 = 53n^2$.
3. The witness is $c = 53$, $n_0 = 1$. (A tighter one is $c = 4$, $n_0 = 14$.)
4. It's also $\Omega(n^2)$, since $3n^2 + \cdots \ge 3n^2$. So it's $\Theta(n^2)$.
</div>

## The hierarchy

$$1 \ll \log n \ll \sqrt n \ll n \ll n\log n \ll n^2 \ll n^3 \ll 2^n \ll n! \ll n^n$$

!!! idea "Key idea"
    Use limits to compare: if $\frac{f(n)}{g(n)} \to 0$ then $f = o(g)$; if it tends to a positive constant, $f = \Theta(g)$. L'Hôpital's rule shows that **every polynomial beats every logarithm** and **every exponential beats every polynomial**.

The base of a logarithm doesn't matter: $\log_2 n = \frac{\log_{10} n}{\log_{10} 2}$ differs by only a constant factor, so we just write $O(\log n)$.

## Rules of thumb

- **Sum rule:** $O(f) + O(g) = O(\max(f, g))$. Sequential steps cost as much as the slowest one.
- **Product rule:** $O(f)\cdot O(g) = O(fg)$. Nested loops multiply.
- **Halving:** a loop that halves $n$ runs $O(\log n)$ times.

Open *Real time* mode to see what these classes mean at $10^9$ operations per second.

!!! warning "Common trap"
    Big-O is an *upper bound*: $n = O(n^2)$ is true but unhelpful. Say $\Theta$ when you mean "exactly this rate". Also, worst case, average case and best case are separate questions: quicksort is $\Theta(n\log n)$ on average but $\Theta(n^2)$ in the worst case.

!!! cs "Why CS cares"
    This is the language of algorithm analysis, interviews and library documentation ("`dict` lookup is $O(1)$ on average"). Asymptotics tell you whether an algorithm will scale, and when a smarter algorithm beats faster hardware. But constants matter in practice: an $O(n\log n)$ sort with a big constant can lose to insertion sort on small arrays, which is why real sort routines switch strategies.
