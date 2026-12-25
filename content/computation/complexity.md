---
title: P, NP & NP-completeness
summary: 'Easy to check versus easy to solve, and why reductions matter.'
visualiser: reduction
quiz: true
---

## Measuring hardness

Decidability asks *whether* a problem can be solved at all. **Complexity** asks how much **time** it takes, as a function of the input size $n$, for the best possible algorithm.

The dividing line is polynomial time. $n^3$ steps for $n = 1000$ is $10^9$: about a second. $2^n$ steps for $n = 100$ is more than $10^{30}$: longer than the age of the universe. Polynomials also *compose*: a polynomial-time algorithm that calls a polynomial-time subroutine is still polynomial. So "polynomial" is a robust stand-in for "efficient".

The **decision version** of a problem asks a yes/no question, such as "is there a route of length at most $k$?" rather than "find the shortest route". This loses little: if you can answer the yes/no question, you can usually find the answer by asking a few more questions.

## P and NP

- **P** is the set of decision problems that can be **solved** in polynomial time. Examples: (the decision versions of) shortest paths and minimum spanning trees, 2-colouring, primality (the AKS algorithm, 2002; see [Primes & primality testing](/number-theory/primality)).
- **NP** is the set of decision problems whose **yes**-answers can be **checked** in polynomial time, given a hint called a **certificate** (witness).

!!! idea "Key idea"
    $L \in \mathrm{NP}$ when there's a polynomial-time **verifier** $V$ such that $x \in L \iff$ there exists a certificate $c$, of polynomial length, with $V(x, c) = \text{yes}$. Finding $c$ may be hard; **checking** it is easy. (NP stands for "nondeterministic polynomial": a nondeterministic TM could guess $c$ and then check it.)

<div class="example" markdown="1">
#### Checking certificates

1. **SAT:** is there an assignment that makes a Boolean formula true? The certificate is the assignment. Evaluate every clause: that's one pass over the formula.
2. **Hamilton cycle:** is there a cycle through every vertex exactly once? The certificate is the cycle. Check it visits each vertex once and uses real edges: $O(n)$ checks (see [Planarity & Hamilton cycles](/discrete/planar-graphs)).
3. **Composite:** does $N$ have a non-trivial factor? The certificate is a factor $d$. One division checks it.
4. Every problem in P is in NP: the verifier ignores the certificate and just solves the problem. So $\mathrm{P} \subseteq \mathrm{NP}$.
</div>

The famous open question is whether $\mathrm{P} = \mathrm{NP}$: is every problem that's easy to *check* also easy to *solve*? Almost everyone believes not, but no one has proved it. It's one of the Clay Millennium Prize Problems, worth a million dollars.

## Reductions and NP-completeness

$A \le_p B$ (**$A$ reduces to $B$ in polynomial time**) means there's a polynomial-time function $f$ with $x \in A \iff f(x) \in B$. Then a fast algorithm for $B$ gives a fast algorithm for $A$: $B$ is **at least as hard** as $A$.

- $B$ is **NP-hard** if every problem in NP reduces to it.
- $B$ is **NP-complete** if it's NP-hard **and** in NP. These are the hardest problems in NP: a polynomial-time algorithm for **any one** of them would give one for all of NP, and prove $\mathrm{P} = \mathrm{NP}$.

**Cook–Levin theorem (1971):** SAT is NP-complete. The proof encodes a verifier's entire computation as a Boolean formula. After that, new problems need only **one** reduction from a known NP-complete problem, because reductions chain together.

<div class="example" markdown="1">
#### 3-SAT $\le_p$ Independent Set

**Independent Set:** given a graph and a number $k$, are there $k$ vertices with no edge between any two of them?

1. Given a 3-CNF formula with $m$ clauses, make a **triangle** for each clause, with one vertex per literal.
2. Join every literal to every occurrence of its negation ($x_1$ to $\neg x_1$) in the other triangles. Set $k = m$.
3. **Satisfiable ⇒ independent set of size $m$:** pick one true literal from each clause. Two picks are never in the same triangle, and never a literal and its negation, because both can't be true.
4. **Independent set of size $m$ ⇒ satisfiable:** a triangle can hold at most one pick, so there's exactly one per clause. Make those literals true. No literal is picked with its negation, so this is consistent, and every clause gets a true literal.
5. The graph has $3m$ vertices and is built in polynomial time. So Independent Set is NP-hard, and since a set is easy to check, NP-complete. Try it in the interactive: **Assignment → set** carries out step 3.
</div>

Complements then give more for free. $S$ is independent exactly when $V \setminus S$ is a **vertex cover** (it touches every edge), so a graph has an independent set of size $k$ exactly when it has a vertex cover of size $n - k$. And $S$ is independent in $G$ exactly when it's a **clique** in the complement graph. So Vertex Cover and Clique are NP-complete too.

| In P | NP-complete |
|---|---|
| shortest path | longest simple path |
| Euler circuit | Hamilton cycle |
| 2-colouring (bipartite test) | 3-colouring |
| 2-SAT | 3-SAT |
| minimum spanning tree | travelling salesperson (decision version) |
| max flow, matching | subset sum, knapsack (decision) |

The pairs look almost identical, and that's the point: small changes can cross the line.

!!! warning "Common trap"
    NP does **not** mean "not polynomial". It means "polynomial to *verify*", and every problem in P is in NP. Also, an NP-hard problem needn't be in NP at all: the halting problem is NP-hard but undecidable. Factoring is in NP, but it is **not known** to be NP-complete, and most people think it isn't.

!!! cs "Why CS cares"
    Recognising an NP-complete problem stops you hunting for an exact fast algorithm that probably doesn't exist. Instead you use **approximation** (2-approximate vertex cover; Christofides for metric TSP), **heuristics** and local search, **special cases** (2-SAT, trees, planar graphs, small parameters), or industrial **SAT and ILP solvers**, which handle millions of variables in practice. Cryptography relies on the other side: it *needs* problems that are hard to solve but easy to check.
