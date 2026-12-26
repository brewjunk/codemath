---
title: Entropy & information
summary: 'Entropy, cross-entropy, KL divergence and Huffman coding.'
visualiser: entropy
quiz: true
---

## Measuring surprise

How much information does an outcome carry? A sure thing tells you nothing, and a rare event tells you a lot. Shannon's measure is the **self-information**, or surprisal,

$$I(x) = -\log_2 p(x) \text{ bits}.$$

A fair coin flip carries $1$ bit, and an outcome with probability $\tfrac18$ carries $3$ bits. Independent events multiply probabilities, so their information **adds**: that's why a logarithm is the right choice.

## Entropy

The **entropy** of a random variable is its average surprisal:

$$H(X) = -\sum_x p(x)\log_2 p(x),$$

with the convention $0\log 0 = 0$. It measures uncertainty: roughly the least average number of yes/no questions needed to pin down the outcome, or of bits per symbol needed to encode it (exactly, in the limit of coding long blocks). For $n$ outcomes, $0 \le H(X) \le \log_2 n$: it's $0$ exactly when one outcome is certain, and largest for the uniform distribution (a [Lagrange multiplier](/multivariable/lagrange-multipliers) argument proves it).

<div class="example" markdown="1">
#### Three entropies

1. A fair coin: $H = -2\cdot\tfrac12\log_2\tfrac12 = 1$ bit.
2. A coin with $P(\text{heads}) = 0.9$: $H = -0.9\log_2 0.9 - 0.1\log_2 0.1 \approx 0.137 + 0.332 = 0.469$ bits. Much less uncertain.
3. Four outcomes with probabilities $\tfrac12, \tfrac14, \tfrac18, \tfrac18$: $H = \tfrac12(1) + \tfrac14(2) + \tfrac18(3) + \tfrac18(3) = 1.75$ bits, less than the uniform $\log_2 4 = 2$.
</div>

For two variables, the **joint entropy** $H(X, Y)$ and **conditional entropy** $H(Y \mid X)$ (the average uncertainty left in $Y$ once you know $X$) satisfy the chain rule $H(X, Y) = H(X) + H(Y \mid X)$. If $X$ and $Y$ are [independent](/probability/joint-distributions), $H(X, Y) = H(X) + H(Y)$. The **mutual information** $I(X; Y) = H(Y) - H(Y \mid X) \ge 0$ is how much knowing $X$ tells you about $Y$.

## Codes and compression

A **prefix code** gives each symbol a bit string, with no codeword the start of another, so a stream decodes without separators. Codeword lengths $\ell_i$ are possible for a prefix code exactly when the **Kraft inequality** holds:

$$\sum_i 2^{-\ell_i} \le 1.$$

!!! idea "Key idea: the source coding theorem"
    No prefix code has average length below the entropy: $L = \sum p_i\ell_i \ge H$. And there's always one with $L < H + 1$. Coding blocks of symbols together brings the overhead per symbol down towards $0$. So entropy is exactly the limit of lossless compression.

**Huffman's algorithm** builds an optimal prefix code: repeatedly merge the two least frequent symbols (or subtrees) into one node whose count is their sum, until a single tree remains. Then label left edges $0$ and right edges $1$, and read each symbol's code from the root.

<div class="example" markdown="1">
#### Huffman-coding ABRACADABRA

1. Counts: A $5$, B $2$, R $2$, C $1$, D $1$ ($11$ letters).
2. Merge C and D ($2$). Merge B and R ($4$). Merge CD with BR ($6$). Merge A with that ($11$).
3. One resulting code: A $= 0$, C $= 100$, D $= 101$, B $= 110$, R $= 111$. Ties can give different codes, but the total length is always the same.
4. Total: $5(1) + 6(3) = 23$ bits, about $2.09$ bits per letter, against $3$ for a fixed-width code. The entropy is about $2.04$ bits, so Huffman is only about $0.05$ above the limit.
</div>

## Cross-entropy and KL divergence

Suppose the truth is $p$ but you use a model $q$: you code with lengths $-\log_2 q(x)$, or you predict probabilities $q$. The average cost is the **cross-entropy**, and the excess over the best possible is the **Kullback–Leibler divergence**:

$$H(p, q) = -\sum_x p(x)\log_2 q(x), \qquad D_{\mathrm{KL}}(p\,\Vert\,q) = \sum_x p(x)\log_2\frac{p(x)}{q(x)} = H(p, q) - H(p).$$

$D_{\mathrm{KL}}(p\,\Vert\,q) \ge 0$, with equality only when $q = p$ (Gibbs' inequality). It is **not** symmetric, so it isn't a distance, and it's infinite if $q(x) = 0$ for an outcome that can happen.

<div class="example" markdown="1">
#### The cost of a wrong model

1. A fair coin, $p = (\tfrac12, \tfrac12)$, modelled as $q = (\tfrac34, \tfrac14)$.
2. $D_{\mathrm{KL}}(p\,\Vert\,q) = \tfrac12\log_2\frac{1/2}{3/4} + \tfrac12\log_2\frac{1/2}{1/4} = \tfrac12(-0.585) + \tfrac12(1) \approx 0.208$ bits.
3. So coding fair flips as if they were biased wastes about $0.21$ bits per flip: $H(p, q) \approx 1.208$ bits against $H(p) = 1$.
</div>

!!! warning "Common trap"
    Check the base of the logarithm. Information theory uses $\log_2$ (bits); machine learning usually uses $\ln$ (nats), and $1$ nat $= 1/\ln 2 \approx 1.443$ bits. Remember $0\log 0 = 0$, and watch the order in $D_{\mathrm{KL}}(p\,\Vert\,q)$: the expectation is over the truth $p$.

!!! cs "Why CS cares"
    Classifiers are trained by minimising cross-entropy. With a one-hot label it's just $-\ln q(\text{correct class})$, and minimising it is the same as [maximum likelihood](/statistics/estimation). Huffman coding is inside DEFLATE (zip, PNG) and JPEG. Decision trees choose splits by **information gain**, a mutual information. Password strength is entropy: a random $8$-character lowercase password has $8\log_2 26 \approx 37.6$ bits. And KL divergence is part of the loss in variational autoencoders.
