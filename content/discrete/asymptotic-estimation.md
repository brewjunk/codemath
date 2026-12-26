---
title: Asymptotic estimation
summary: 'Stirling''s formula, sums against integrals, the sorting lower bound and amortised cost.'
visualiser: sumint
quiz: true
---

## Sharper than Big-O

[Big-O and Θ](/discrete/asymptotics) ignore constant factors. Sometimes you want the constant too. Write

$$f(n) \sim g(n) \quad\text{when}\quad \lim_{n\to\infty}\frac{f(n)}{g(n)} = 1,$$

read "$f$ is asymptotic to $g$". So $n^2 + 3n \sim n^2$ and $\binom n2 \sim \tfrac12n^2$, while $2n^2$ is $\Theta(n^2)$ but **not** $\sim n^2$. This page gives the tools for finding such estimates when there's no closed form.

## Bounding sums by integrals

A sum $\sum_{k=1}^n f(k)$ is the area of unit-width bars of height $f(k)$, and those bars sit just above or just below the curve $y = f(x)$. For a **decreasing** $f \ge 0$, the bar on $[k, k + 1]$ lies above the curve, and the bar on $[k - 1, k]$ lies below it. So

$$\int_1^{n+1} f(x)\,dx \;\le\; \sum_{k=1}^n f(k) \;\le\; f(1) + \int_1^n f(x)\,dx.$$

For an **increasing** $f$ the inequalities flip: $\int_0^n f \le \sum f(k) \le \int_1^{n+1} f$ (or use $\int_1^n f$ plus the last term as the upper bound). The interactive shows both cases.

<div class="example" markdown="1">
#### Harmonic numbers

1. $H_n = \sum_{k=1}^n \tfrac1k$, and $f(x) = 1/x$ is decreasing.
2. So $\int_1^{n+1}\frac{dx}x \le H_n \le 1 + \int_1^n\frac{dx}x$, that is, $\ln(n + 1) \le H_n \le 1 + \ln n$.
3. Hence $H_n \sim \ln n$. More precisely, $H_n = \ln n + \gamma + O(1/n)$ with $\gamma \approx 0.5772$. For example $H_{1000} \approx 7.485$.
</div>

The same trick gives $\sum_{k=1}^n k^p \sim \frac{n^{p+1}}{p+1}$ for $p > -1$: compare with $\int_0^n x^p\,dx$.

## Factorials and Stirling's formula

$\ln n! = \sum_{k=1}^n \ln k$, and $\ln$ is increasing. Comparing with $\int\ln x\,dx = x\ln x - x$ gives

$$n\ln n - n + 1 \;\le\; \ln n! \;\le\; (n + 1)\ln(n + 1) - n,$$

so $\ln n! = n\ln n - n + O(\log n)$, and $\log n! = \Theta(n\log n)$. A finer analysis gives **Stirling's formula**:

$$n! \sim \sqrt{2\pi n}\left(\frac ne\right)^n.$$

It's very accurate even for small $n$: the ratio is about $1 + \frac{1}{12n}$. For $n = 10$, Stirling gives about $3{,}598{,}696$ against the true $10! = 3{,}628{,}800$, within $0.9\%$. A useful consequence is $\binom{2n}{n} \sim \frac{4^n}{\sqrt{\pi n}}$.

!!! idea "Key idea: the sorting lower bound"
    Any comparison sort can be drawn as a binary decision tree: each comparison branches two ways, and each leaf is one output order. All $n!$ orders must be reachable, so there are at least $n!$ leaves, and the tree has height at least $\log_2 n!$. By Stirling, $\log_2 n! = n\log_2 n - n\log_2 e + O(\log n)$. So **every** comparison sort makes $\Omega(n\log n)$ comparisons in the worst case, and merge sort and heapsort are optimal up to constant factors.

<div class="example" markdown="1">
#### Comparisons needed to sort 10 items

1. $\log_2 10! = \log_2 3{,}628{,}800 \approx 21.79$.
2. A decision tree of height $h$ has at most $2^h$ leaves, and $2^{21} = 2{,}097{,}152 < 10!$.
3. So any comparison sort needs at least $22$ comparisons on some input of size $10$. (Merge sort uses at most $25$.)
</div>

## Amortised analysis

Some operations are usually cheap but occasionally expensive. **Amortised analysis** bounds the total cost of any sequence of $n$ operations, then divides by $n$. Unlike average-case analysis, no probability is involved: the bound holds for every sequence.

A **dynamic array** (Python's `list`, Java's `ArrayList`) doubles its capacity when full, copying every element into the new array. One append can cost $n$ copies, yet the total stays linear:

- **Aggregate method.** In $n$ appends, the resizes copy $1 + 2 + 4 + \dots < 2n$ elements, plus $n$ writes, so the total is under $3n$: $O(1)$ amortised per append.
- **Potential method.** Define a potential $\Phi = 2\cdot\text{size} - \text{capacity} \ge 0$ (once the array is half full) and charge each operation its actual cost plus $\Delta\Phi$. A normal append costs $1 + 2 = 3$. An append that resizes from capacity $c$ costs $c + 1$ for the copies and the write, while $\Phi$ drops from $c$ to $2$, so it also costs $(c + 1) + (2 - c) = 3$. The charges sum to at least the true cost, so the total is at most $3n$.

!!! warning "Common trap"
    The growth must be **geometric**. Growing by a fixed amount (say $+8$ each time) makes the copies $8 + 16 + 24 + \dots$, which is $\Theta(n^2)$ in total: switch the interactive's Dynamic array mode to "+8 each time" and watch the average climb. Also, $\sim$ is stronger than $\Theta$: $2n^2 = \Theta(n^2)$, but $2n^2 \not\sim n^2$.

!!! cs "Why CS cares"
    Harmonic numbers turn up in quicksort's expected $2n\ln n$ comparisons and in [coupon collecting](/probability/randomised-algorithms). Stirling estimates the number of permutations, and so the information content of an ordering. Amortised analysis justifies hash tables that resize, binary counters, union–find and splay trees: each is $O(1)$ or $O(\log n)$ per operation in total, even though single operations can be slow.
