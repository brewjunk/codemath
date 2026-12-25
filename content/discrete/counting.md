---
title: Counting
summary: Products, permutations, combinations, Pascal's triangle and the pigeonhole principle.
visualiser: counting
quiz: true
---

## Two basic rules

- **Product rule:** if a task is a sequence of steps with $m$ ways to do the first and $n$ ways to do the second, there are $m \times n$ ways in total. (Outfits: 4 shirts × 3 trousers gives 12.)
- **Sum rule:** if a task can be done in one of several *disjoint* ways, add them up. (A meal is either one of 5 pastas or one of 3 salads: 8 choices.)

Nearly every counting formula is these two rules applied cleverly.

## Two questions decide the formula

Choosing $r$ items from $n$: **does order matter?** and **is repetition allowed?**

| | No repetition | Repetition allowed |
|---|---|---|
| **Order matters** | $P(n, r) = \dfrac{n!}{(n - r)!}$ | $n^r$ |
| **Order doesn't** | $\dbinom{n}{r} = \dfrac{n!}{r!\,(n - r)!}$ | $\dbinom{n + r - 1}{r}$ |

Flip the two toggles in the interactive and watch the list of outcomes change. Each list is the actual enumeration, so you can check the formula by counting.

!!! idea "Key idea"
    $\binom{n}{r} = \frac{P(n, r)}{r!}$. Permutations count each group of $r$ items $r!$ times, once for every ordering, so dividing by $r!$ collapses those orderings into a single combination. Turn off *Order matters* to see each group of permutations merge into one.

<div class="example" markdown="1">
#### Poker hands

1. A hand is 5 cards from 52, and order doesn't matter: $\binom{52}{5} = 2{,}598{,}960$.
2. Hands with four aces: choose all 4 aces ($\binom44 = 1$) and 1 of the other 48 cards.
3. That gives $1 \times 48 = 48$ hands.
4. So the probability is $48/2{,}598{,}960 \approx 0.0018\%$.
</div>

## Arrangements with repeats

The letters of a word with repeated letters can be arranged in

$$\frac{n!}{n_1!\,n_2!\cdots n_k!}$$

ways, dividing out the swaps of identical letters. **BANANA** has $\frac{6!}{3!\,2!\,1!} = 60$ arrangements.

## Stars and bars

To share $n$ identical items among $k$ distinct bins, line up $n$ stars and $k - 1$ bars: $\star\star|\star|\star\star\star$. Every arrangement is one way to share, so there are

$$\binom{n + k - 1}{k - 1}$$

ways. If every bin must get at least one, hand those out first and share the remaining $n - k$.

<div class="example" markdown="1">
#### Share 10 identical sweets among 4 children

1. Here $n = 10$ stars and $k = 4$ bins, so $3$ bars. Arrange $13$ symbols and choose where the bars go: $\binom{13}{3} = 286$ ways.
2. If every child must get at least one, give each child one sweet first. That leaves $6$ to share freely: $\binom{6 + 3}{3} = \binom93 = 84$ ways.
3. This is the same count as the solutions of $x_1 + x_2 + x_3 + x_4 = 10$ in non-negative integers (or in positive integers, for step 2).
</div>

## Pascal's triangle

Switch to *Pascal's triangle*. Entry $k$ of row $n$ is $\binom{n}{k}$, and each entry is the sum of the two above it:

$$\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}.$$

Here's why: fix one element. Subsets of size $k$ either contain it (choose the other $k - 1$ from the remaining $n - 1$) or don't (choose all $k$ from the remaining $n - 1$). Row $n$ sums to $2^n$, the total number of subsets. The rows are also the **binomial coefficients**:

$$(x + y)^n = \sum_{k=0}^{n}\binom{n}{k}x^{k}y^{n-k}.$$

Colour by *odd / even* to see Sierpiński's triangle appear.

<div class="example" markdown="1">
#### The coefficient of $x^3$ in $(2x - 1)^5$

1. Use the binomial theorem with $2x$ in place of $x$, $-1$ in place of $y$, and $n = 5$.
2. The $x^3$ term has $k = 3$: $\binom53(2x)^3(-1)^{2}$.
3. That's $10 \cdot 8x^3 \cdot 1 = 80x^3$, so the coefficient is $80$.
4. Setting $x = y = 1$ in the theorem gives $\sum_k\binom nk = 2^n$, which is the row sums of Pascal's triangle.
</div>

## The pigeonhole principle

If $n + 1$ pigeons sit in $n$ holes, some hole holds at least two. More generally, $N$ objects in $k$ boxes put at least $\lceil N/k\rceil$ in some box.

<div class="example" markdown="1">
#### Pigeonholes in action

1. Among any 13 people, two share a birth month: 13 people, 12 months.
2. Pick any 6 numbers from $\{1, \dots, 10\}$, and two of them sum to 11.
3. Why: pair up $\{1,10\}, \{2,9\}, \{3,8\}, \{4,7\}, \{5,6\}$. That's 5 holes for 6 numbers.
4. So some pair contributes both of its numbers, and they sum to 11.
</div>

!!! warning "Common trap"
    Decide whether order matters *before* computing. "Choose a president and a treasurer" is ordered, so use $P(n,2)$. "Choose two representatives" is unordered, so use $\binom n2$. The two answers differ by a factor of $2$.

!!! cs "Why CS cares"
    Counting is how you size a search space ($n!$ orderings, $2^n$ subsets) and decide whether brute force is feasible. It sets password and key strength ($62^8 \approx 2\times10^{14}$ for 8 alphanumeric characters), and it underlies probability, hashing collisions (the birthday paradox) and the analysis of algorithms. The pigeonhole principle proves that lossless compression can't shrink every file.
