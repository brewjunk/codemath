---
title: Probability basics
summary: Sample spaces, events, the axioms and counting outcomes.
visualiser: samplespace
quiz: true
---

## Sample spaces and events

An experiment has a **sample space** $\Omega$: the set of all possible outcomes. (This $\Omega$ is unrelated to Big-$\Omega$ in asymptotics.) An **event** is a subset of $\Omega$. Rolling two dice gives $\Omega = \{1, \dots, 6\}^2$, which has $36$ ordered outcomes. "The sum is 7" is the event $\{(1,6), (2,5), \dots, (6,1)\}$.

When all outcomes are **equally likely**, probability is just counting:

$$P(A) = \frac{\lvert A\rvert}{\lvert\Omega\rvert}.$$

That's why the [counting](/discrete/counting) toolkit (permutations, combinations, stars and bars) matters so much here.

## The axioms

Every probability rule follows from three axioms (Kolmogorov):

1. $P(A) \ge 0$ for every event $A$;
2. $P(\Omega) = 1$;
3. if $A_1, A_2, \dots$ are pairwise **disjoint**, then $P\left(\bigcup A_i\right) = \sum P(A_i)$.

From these:

| Rule | Formula |
|---|---|
| Complement | $P(A^c) = 1 - P(A)$ |
| Inclusion–exclusion | $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ |
| Monotonicity | $A \subseteq B \Rightarrow P(A) \le P(B)$ |
| Union bound | $P(A \cup B) \le P(A) + P(B)$ |

**The union bound** works for any number of events, with no independence needed: $P(A_1 \cup \cdots \cup A_n) \le \sum P(A_i)$. For example, if each of 10 servers fails with probability $0.01$, then $P(\text{some server fails}) \le 10 \times 0.01 = 0.1$. If the failures happen to be independent, the exact answer is $1 - 0.99^{10} \approx 0.0956$, so the bound is close.

!!! idea "Key idea"
    "At least one" problems are almost always easier through the complement:
    $$P(\text{at least one}) = 1 - P(\text{none}).$$

<div class="example" markdown="1">
#### At least one six in four rolls

1. Counting the "at least one six" outcomes directly is messy: one six, two sixes, …
2. The complement is "no sixes". Each roll avoids a six with probability $\frac56$, independently.
3. $P(\text{no sixes}) = \left(\frac56\right)^4 = \frac{625}{1296}$.
4. So $P(\text{at least one six}) = 1 - \frac{625}{1296} = \frac{671}{1296} \approx 0.518$, slightly better than even. (This was the Chevalier de Méré's famous bet.)
</div>

## With and without replacement

Drawing from a finite population changes the odds as you go.

<div class="example" markdown="1">
#### Two aces

1. Draw two cards from a 52-card deck **without** replacement. What's $P(\text{both aces})$?
2. Sequentially: $\frac{4}{52}\cdot\frac{3}{51} = \frac{1}{221}$.
3. By counting: $\binom42\big/\binom{52}{2} = \frac{6}{1326} = \frac{1}{221}$. Both methods agree.
4. **With** replacement it would be $\left(\frac{4}{52}\right)^2 = \frac{1}{169}$, which is slightly more likely.
</div>

!!! warning "Common trap"
    Outcomes must be **equally likely** before you divide counts. The sums $2, \dots, 12$ of two dice are *not* equally likely: there are 11 sums, but sum 7 has 6 of the 36 outcomes and sum 2 has only 1. Always count the underlying ordered outcomes. Use the interactive to see the event grid.

!!! cs "Why CS cares"
    Randomised algorithms (quicksort's pivot, hashing, Bloom filters, Monte Carlo methods), reliability ("at least one server fails"), the birthday bound for hash collisions, and probabilistic analysis of networks all start here. The union bound is the workhorse of algorithm analysis: "the probability that *any* of these bad events happens is at most the sum of their probabilities".
