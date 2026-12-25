---
title: Diagonalisation & Markov chains
summary: Changing to the eigenbasis, matrix powers and long-run behaviour.
visualiser: markov
quiz: true
---

## Diagonalisation

If an $n \times n$ matrix $A$ has $n$ independent eigenvectors, put them as the columns of $P$ and the eigenvalues on the diagonal of $D$. Then

$$A = PDP^{-1}.$$

**In words:** change to the eigenbasis ($P^{-1}$), where $A$ just scales each axis ($D$), then change back ($P$). In the eigenbasis, a complicated matrix becomes a list of numbers.

!!! idea "Key idea"
    Powers become easy: $A^k = PD^kP^{-1}$, and $D^k$ just raises each diagonal entry to the $k$-th power. For large $k$, the **largest eigenvalue dominates**, so $A^k\mathbf v$ swings round to line up with its eigenvector.

Switch the interactive to *Matrix powers* and step. However $\mathbf v$ starts, $A^k\mathbf v$ aligns with the green eigenvector for $\lambda_1$.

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
</div>

## Markov chains

A **Markov chain** moves randomly between states, where the next state depends only on the current one. The transition matrix $P$ has entries $P_{ij}$ = Pr(next state $j$ | current state $i$), so **each row sums to 1**. If $\mathbf x_0$ is the starting distribution (a row vector), then after $n$ steps it is

$$\mathbf x_n = \mathbf x_0P^n.$$

A **stationary distribution** $\boldsymbol\pi$ satisfies $\boldsymbol\pi P = \boldsymbol\pi$, with entries summing to 1. It's a (left) eigenvector of $P$ for the eigenvalue $\lambda = 1$. For a *regular* chain, one where some power of $P$ has every entry positive, $\mathbf x_n \to \boldsymbol\pi$ from **any** start. Try different starting states in the interactive.

<div class="example" markdown="1">
#### A two-state chain

1. State A moves to B with probability $p$, and B moves to A with probability $q$.
2. At equilibrium, the flow out of A equals the flow in: $\pi_A\,p = \pi_B\,q$.
3. With $\pi_A + \pi_B = 1$, this gives $\pi_A = \frac{q}{p + q}$ and $\pi_B = \frac{p}{p + q}$.
4. With $p = 0.1$ and $q = 0.5$ (the *Two-state* preset): $\pi_A = \frac{0.5}{0.6} = \frac56$.
</div>

!!! warning "Common trap"
    Conventions differ. Here rows sum to 1 and distributions are row vectors ($\mathbf xP$). Many textbooks use columns that sum to 1 and write $P\mathbf x$ instead. Either works; just don't mix them.

!!! cs "Why CS cares"
    **PageRank** is the stationary distribution of a random surfer clicking links, found by power iteration: keep multiplying by $P$. Markov chains model queues, caching, network reliability and text generation (n-gram models). Markov chain Monte Carlo powers Bayesian machine learning. Diagonalisation gives closed forms for linear recurrences: the Fibonacci matrix $\begin{pmatrix}1 & 1\\ 1 & 0\end{pmatrix}$ has eigenvalues $\varphi$ and $-1/\varphi$, which is where Binet's formula comes from.
