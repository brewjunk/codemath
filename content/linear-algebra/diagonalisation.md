---
title: Diagonalisation & Markov chains
summary: Changing to the eigenbasis, matrix powers and long-run behaviour.
visualiser: markov
quiz: true
---

## Diagonalisation

If an $n \times n$ matrix $A$ has $n$ independent eigenvectors, they form a basis of $\mathbb R^n$ called an **eigenbasis**. Put them as the columns of $P$ and the eigenvalues on the diagonal of $D$. Then

$$A = PDP^{-1}.$$

**In words:** change to the eigenbasis ($P^{-1}$), where $A$ just scales each axis ($D$), then change back ($P$). In the eigenbasis, a complicated matrix becomes a list of numbers.

!!! idea "Key idea"
    Powers become easy: $A^k = PD^kP^{-1}$, and $D^k$ just raises each diagonal entry to the $k$-th power. For large $k$, if one eigenvalue is **strictly largest in absolute value**, it dominates, so $A^k\mathbf v$ swings round to line up with its eigenvector (provided $\mathbf v$ has some component along it). With a tie, such as eigenvalues $1$ and $-1$, it can oscillate for ever.

Switch the interactive to *Matrix powers* and step. For almost any starting $\mathbf v$, $A^k\mathbf v$ aligns with the green eigenvector for $\lambda_1$.

**When is $A$ diagonalisable?**

- $n$ **distinct** eigenvalues: always.
- **Symmetric** matrices: always, and with an orthonormal $P$ (the spectral theorem).
- A repeated eigenvalue: only if it has enough independent eigenvectors. $\begin{pmatrix}1 & 1\\ 0 & 1\end{pmatrix}$ has only one, so it is **not** diagonalisable.

<div class="example" markdown="1">
#### Diagonalise $A = \begin{pmatrix}4 & 1\\ 2 & 3\end{pmatrix}$

1. The characteristic polynomial is $\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2)$, so $\lambda = 5, 2$.
2. For $\lambda = 5$: $(A - 5I)\mathbf v = \mathbf 0$ gives $\mathbf v_1 = (1, 1)$. For $\lambda = 2$: $\mathbf v_2 = (1, -2)$.
3. $P = \begin{pmatrix}1 & 1\\ 1 & -2\end{pmatrix}$ and $D = \begin{pmatrix}5 & 0\\ 0 & 2\end{pmatrix}$.
4. Then $A^{10} = PD^{10}P^{-1}$, where $D^{10}$ has entries $5^{10}$ and $2^{10}$. No need for ten matrix multiplications.
5. Finish it: $P^{-1} = \frac{1}{-3}\begin{pmatrix}-2 & -1\\ -1 & 1\end{pmatrix} = \frac13\begin{pmatrix}2 & 1\\ 1 & -1\end{pmatrix}$. Multiplying out, $$A^{10} = \frac13\begin{pmatrix}2\cdot5^{10} + 2^{10} & 5^{10} - 2^{10}\\ 2\cdot5^{10} - 2^{11} & 5^{10} + 2^{11}\end{pmatrix} = \begin{pmatrix}6510758 & 3254867\\ 6509734 & 3255891\end{pmatrix}.$$
6. For large $k$ the $5^k$ terms dominate, so $A^k$ grows like $5^k$ along the eigenvector $(1, 1)$.
</div>

## Markov chains

A **Markov chain** moves randomly between states, where the next state depends only on the current one. The transition matrix $T$ has entries $T_{ij}$ = Pr(next state $j$ | current state $i$): the probability of moving to $j$, *given* that you are at $i$ (a [conditional probability](/probability/conditional-bayes)). So **each row sums to 1**. If $\mathbf x_0$ is the starting distribution (a row vector), then after $n$ steps it is

$$\mathbf x_n = \mathbf x_0T^n.$$

A **stationary distribution** $\boldsymbol\pi$ satisfies $\boldsymbol\pi T = \boldsymbol\pi$, with entries summing to 1. It's a (left) eigenvector of $T$ for the eigenvalue $\lambda = 1$. For a *regular* chain, one where some power of $T$ has every entry positive, $\mathbf x_n \to \boldsymbol\pi$ from **any** start. Try different starting states in the interactive.

<div class="example" markdown="1">
#### A two-state chain

1. State A moves to B with probability $p$, and B moves to A with probability $q$.
2. At equilibrium, the flow out of A equals the flow in: $\pi_A\,p = \pi_B\,q$.
3. With $\pi_A + \pi_B = 1$, this gives $\pi_A = \frac{q}{p + q}$ and $\pi_B = \frac{p}{p + q}$.
4. With $p = 0.1$ and $q = 0.5$ (the *Two-state* preset): $\pi_A = \frac{0.5}{0.6} = \frac56$.
5. Step it numerically. $T = \begin{pmatrix}0.9 & 0.1\\ 0.5 & 0.5\end{pmatrix}$, and we start in A, so $\mathbf x_0 = (1, 0)$. Then $\mathbf x_1 = \mathbf x_0T = (0.9, 0.1)$, and $\mathbf x_2 = (0.9\cdot0.9 + 0.1\cdot0.5,\ 0.9\cdot0.1 + 0.1\cdot0.5) = (0.86, 0.14)$. These head down towards $(0.833, 0.167)$.
</div>

!!! warning "Common trap"
    Conventions differ. Here rows sum to 1 and distributions are row vectors ($\mathbf xT$). Many textbooks use columns that sum to 1 and write $T\mathbf x$ instead. Either works; just don't mix them.

!!! cs "Why CS cares"
    **PageRank** is the stationary distribution of a random surfer clicking links, found by power iteration: keep multiplying by $T$. Markov chains model queues, caching, network reliability and text generation (n-gram models). Markov chain Monte Carlo powers Bayesian machine learning. Diagonalisation gives closed forms for linear recurrences: the Fibonacci matrix $\begin{pmatrix}1 & 1\\ 1 & 0\end{pmatrix}$ has eigenvalues $\varphi$ and $-1/\varphi$ ($\varphi$ is the golden ratio here, not Euler's totient), which is where Binet's formula comes from.
