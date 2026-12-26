---
title: Probability in algorithms
summary: 'Hashing, the birthday bound, coupon collecting and randomised quicksort.'
visualiser: hashing
quiz: true
---

## The indicator trick

Most analyses of randomised algorithms use one idea. To find the expected number of times something happens, write the count as a sum of **indicators**, $I_j = 1$ if event $j$ happens and $0$ otherwise, and use linearity of expectation:

$$E\Big[\sum_j I_j\Big] = \sum_j P(\text{event } j).$$

It works even when the events depend on each other, because linearity never needs independence.

## Hashing: balls into bins

Model a hash table as $n$ keys thrown independently and uniformly into $m$ buckets. Press **+10** in the interactive to watch it happen.

- **Expected chain length.** Bucket $b$ gets key $i$ with probability $\frac1m$, so its expected load is $\frac nm$, the **load factor** $\alpha$. A lookup scans about $1 + \alpha$ entries, which is $O(1)$ as long as $m$ grows in proportion to $n$ ($m = \Omega(n)$, so $\alpha$ stays bounded).
- **Expected collisions.** Each of the $\binom n2$ pairs of keys collides with probability $\frac1m$, so $E[\text{colliding pairs}] = \frac{n(n-1)}{2m}$.
- **Empty buckets.** A bucket misses all $n$ keys with probability $(1 - \frac1m)^n \approx e^{-n/m}$. At $n = m$, about $37\%$ of the buckets are empty.
- **The fullest bucket.** With $n = m$, the maximum load is about $\frac{\ln n}{\ln\ln n}$: small, but it grows. Press **Fill to n = m** a few times.

## The birthday bound

When is there likely to be a **first collision**? The chance that $k$ keys all land in different buckets is

$$P(\text{no collision}) = \prod_{i=0}^{k-1}\Big(1 - \frac im\Big) \approx e^{-k(k-1)/2m} \approx e^{-k^2/2m},$$

using $1 - x \approx e^{-x}$. This passes $\frac12$ at $k \approx 1.18\sqrt m$, and the expected time to the first collision is about $\sqrt{\pi m/2}$.

<div class="example" markdown="1">
#### Birthdays and hash digests

1. With $m = 365$ days and $k = 23$ people: $e^{-23\cdot22/730} = e^{-0.693} \approx 0.50$. So the chance of a shared birthday is about $50\%$. (The exact product gives $50.7\%$.)
2. A 32-bit hash has $m = 2^{32}$ values. Collisions become likely after about $1.18\sqrt{2^{32}} = 1.18 \times 65536 \approx 77{,}000$ keys, not billions.
3. That's why cryptographic hashes need $256$ bits: a birthday attack only costs about $2^{128}$ tries.
</div>

## Coupon collecting

How many keys until **every** bucket has at least one? When $i$ buckets are already hit, each new key hits a new one with probability $\frac{m - i}{m}$. So the wait is geometric with mean $\frac{m}{m - i}$. Adding up the waits:

$$E[\text{keys to cover all } m] = \sum_{i=0}^{m-1}\frac{m}{m - i} = m\Big(1 + \frac12 + \cdots + \frac1m\Big) = mH_m \approx m\ln m.$$

<div class="example" markdown="1">
#### Collecting all 50 cards

1. $H_{50} \approx 4.499$, so you expect $50 \times 4.499 \approx 225$ packets.
2. The first card takes one packet, but the last card alone takes $50$ packets on average. Most of the wait is for the last few.
3. The same sum tells you how many random probes it takes to touch every node in a network, or every bucket in a hash table.
</div>

## Randomised quicksort

Pick each pivot uniformly at random. Sort the input and call its elements $z_1 < z_2 < \cdots < z_n$. Then $z_i$ and $z_j$ are compared **exactly when** the first pivot chosen from $\{z_i, \dots, z_j\}$ is $z_i$ or $z_j$. If any element in between is chosen first, it splits them apart for ever. So

$$P(z_i \text{ and } z_j \text{ compared}) = \frac{2}{j - i + 1}, \qquad E[\text{comparisons}] = \sum_{i<j}\frac{2}{j - i + 1} \le 2nH_n \approx 2n\ln n.$$

This holds for **every** input: the randomness is in the algorithm, not the data, so no adversary can force the $O(n^2)$ worst case.

## Monte Carlo and Las Vegas

| | Las Vegas | Monte Carlo |
|---|---|---|
| Answer | always correct | correct with high probability |
| Running time | random | fixed |
| Example | randomised quicksort | Miller–Rabin primality test |

A Monte Carlo algorithm with one-sided error probability $\delta$ can be **amplified**: run it $t$ times independently, and it is wrong only if every run is wrong, which has probability $\delta^t$. Miller–Rabin has $\delta \le \frac14$, so $40$ rounds give $4^{-40} = 2^{-80}$. (See [Primality testing](/number-theory/primality).)

!!! warning "Common trap"
    "Expected $O(1)$" isn't "always $O(1)$". The average chain length is $\alpha$, but the *longest* chain is around $\frac{\ln n}{\ln\ln n}$, and an adversary who knows your hash function can put every key in one bucket. That's why languages randomise their hash seeds.

!!! cs "Why CS cares"
    This page is the toolkit for analysing hash tables, Bloom filters, load balancers (the "power of two choices" cuts the maximum load to about $\log_2\ln n$, which is $\Theta(\log\log n)$), consistent hashing, randomised quicksort and quickselect, skip lists and treaps, sampling and sketching algorithms (Count-Min, HyperLogLog), and the birthday attacks that set cryptographic key sizes.
