---
title: Conditional probability & Bayes
summary: Conditioning, independence and Bayes' theorem.
visualiser: bayes
quiz: true
---

## Conditioning

The **conditional probability** of $A$ given $B$ (with $P(B) > 0$) is

$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}.$$

Conditioning on $B$ **shrinks the sample space** to $B$, then asks what fraction of it is also in $A$. Rearranging gives the **multiplication rule**: $P(A \cap B) = P(A \mid B)\,P(B)$.

<div class="example" markdown="1">
#### Two dice, given information

1. Given that at least one die shows a 3, what's the probability that the total is 8?
2. "At least one 3" contains $11$ of the 36 outcomes: six with the first die 3, six with the second, minus $(3,3)$ counted twice.
3. Of those, a total of 8 happens for $(3,5)$ and $(5,3)$: that's 2 outcomes.
4. $P = \frac{2}{11}$. Compare the unconditional $P(\text{total} = 8) = \frac{5}{36}$.
</div>

## Independence

$A$ and $B$ are **independent** if $P(A \cap B) = P(A)\,P(B)$. Equivalently (when $P(B) > 0$), $P(A \mid B) = P(A)$: knowing $B$ tells you nothing about $A$.

!!! warning "Common trap"
    *Independent* is not the same as *disjoint*. If $A$ and $B$ are disjoint, with positive probabilities, then knowing $B$ happened tells you $A$ **didn't**. That's as dependent as it gets.

## The law of total probability

If $B_1, \dots, B_n$ **partition** $\Omega$ (they don't overlap, and together they cover every outcome; see [partitions](/discrete/relations-functions)), each with $P(B_i) > 0$:

$$P(A) = \sum_i P(A \mid B_i)\,P(B_i).$$

Split by cases, then weight each case by how likely it is. That's what a probability tree does: multiply along branches, then add the leaves you want.

## Bayes' theorem

$$P(B \mid A) = \frac{P(A \mid B)\,P(B)}{P(A)} = \frac{P(A \mid B)\,P(B)}{P(A \mid B)P(B) + P(A \mid B^c)P(B^c)}.$$

(This needs $P(A) > 0$, and $0 < P(B) < 1$ for the expanded form.) Bayes lets you **reverse** a conditional. You often know $P(\text{evidence} \mid \text{cause})$ but want $P(\text{cause} \mid \text{evidence})$. The terms have names: $P(B)$ is the **prior**, $P(A \mid B)$ the **likelihood**, and $P(B \mid A)$ the **posterior**.

!!! idea "Key idea"
    The posterior depends heavily on the **base rate** (the prior). When the condition is rare, even a very accurate test produces mostly false positives. In the interactive, set $P(D) = 0.01$ with a 95% test: only about 16% of positives are real.

<div class="example" markdown="1">
#### A medical test

1. 1% of people have a condition. The test is positive for 95% of people with it, and for 5% of people without it.
2. $P(+) = 0.95 \times 0.01 + 0.05 \times 0.99 = 0.0095 + 0.0495 = 0.059$.
3. $P(D \mid +) = \frac{0.0095}{0.059} \approx 0.161$.
4. Think in 1000 people: 10 are sick (about 9.5 test positive), and 990 are well (about 49.5 test positive). Most positives are false.
5. A **second** positive test uses $0.161$ as the new prior, and the posterior jumps to about $0.785$. Toggle "test again" to see this.
</div>

!!! cs "Why CS cares"
    Naive Bayes spam filters compute $P(\text{spam} \mid \text{words})$ from $P(\text{words} \mid \text{spam})$. Bayesian inference underlies much of machine learning, A/B testing and sensor fusion. The base-rate fallacy is why intrusion-detection systems with "99% accuracy" still drown analysts in false alarms: real attacks are rare.
