## Relations & functions

[Lesson →](/discrete/relations-functions)

| | |
|---|---|
| Reflexive / symmetric / transitive | $aRa$; $\;aRb \Rightarrow bRa$; $\;aRb \land bRc \Rightarrow aRc$ |
| Equivalence relation | reflexive + symmetric + transitive; its classes partition the set |
| Injective | $f(a) = f(b) \Rightarrow a = b$ |
| Surjective | every $y$ in the codomain is $f(x)$ for some $x$ |
| Number of functions $A \to B$ | $\lvert B\rvert^{\lvert A\rvert}$ |
| Relations on an $n$-set | $2^{n^2}$ |

## Countability & infinity

[Lesson →](/discrete/countability)

| | |
|---|---|
| Same size | $\lvert A\rvert = \lvert B\rvert \iff$ there is a bijection $A \to B$ |
| Countable | finite, or in bijection with $\mathbb N$ (listable) |
| Countable sets | $\mathbb N, \mathbb Z, \mathbb Q, \mathbb N\times\mathbb N$, finite strings, programs |
| Uncountable sets | $\mathbb R$, $[0, 1]$, infinite binary sequences, $\mathcal P(\mathbb N)$ |
| Cantor pairing | $\langle i, j\rangle = \frac{(i + j)(i + j + 1)}{2} + j$ |
| Cantor's theorem | $\lvert\mathcal P(S)\rvert > \lvert S\rvert$ for every set $S$ |
| Cantor–Schröder–Bernstein | injections $A \to B$ and $B \to A$ $\Rightarrow$ a bijection, so $\lvert A\rvert = \lvert B\rvert$ |

## Partial orders

[Lesson →](/discrete/partial-orders)

| | |
|---|---|
| Partial order | reflexive + **antisymmetric** + transitive |
| Hasse diagram | draw only covering pairs, with larger elements higher |
| Divisor lattice | join $= \operatorname{lcm}$, meet $= \gcd$; $b$ covers $a$ iff $b/a$ is prime |
| Subset lattice | join $= \cup$, meet $= \cap$ |
| Topological sort | exists iff the dependency graph has no cycle (Kahn's algorithm) |

## Counting

[Lesson →](/discrete/counting)

| | |
|---|---|
| Permutations | $P(n, k) = \frac{n!}{(n-k)!}$ (order matters) |
| Combinations | $\binom nk = \frac{n!}{k!(n-k)!}$ (order doesn't matter) |
| Multiset permutations | $\frac{n!}{n_1!\,n_2!\cdots n_k!}$ |
| Stars and bars | share $n$ identical items among $k$ bins: $\binom{n+k-1}{k-1}$ (the same as choosing $n$ from $k$ types with repetition) |
| Pascal | $\binom nk = \binom{n-1}{k-1} + \binom{n-1}{k}$ |
| Binomial theorem | $(x+y)^n = \sum_k\binom nk x^ky^{n-k}$ |
| Pigeonhole | $n$ items in $m$ boxes: some box has $\ge\lceil n/m\rceil$ |

## Generating functions

[Lesson →](/discrete/generating-functions)

| | |
|---|---|
| Definition | $A(x) = \sum_{n\ge0} a_nx^n$ |
| Geometric | $\frac{1}{1 - cx} = \sum c^nx^n$ |
| Derivative trick | $\frac{1}{(1-x)^2} = \sum (n+1)x^n$ |
| Multisets | $\frac{1}{(1-x)^k} = \sum\binom{n+k-1}{k-1}x^n$ |
| Product | $[x^n]A(x)B(x) = \sum_{k=0}^n a_kb_{n-k}$ (convolution) |
| Fibonacci | $\sum F_nx^n = \frac{x}{1 - x - x^2}$ |

## Asymptotic notation

[Lesson →](/discrete/asymptotics)

| | |
|---|---|
| Big-O | $f = O(g) \iff \exists c > 0,\ n_0\;\forall n \ge n_0:\ f(n) \le c\,g(n)$ |
| Big-Ω | $f = \Omega(g) \iff \exists c > 0,\ n_0\;\forall n \ge n_0:\ f(n) \ge c\,g(n)$ |
| Big-Θ | $O(g)$ and $\Omega(g)$ |
| Little-o, $\ll$, $\sim$ | $f = o(g)$ (or $f \ll g$) $\iff f/g \to 0$; $\;f \sim g \iff f/g \to 1$ |
| Limit test | $\lim f/g = 0 \Rightarrow f = o(g)$; $\;= L \in (0, \infty) \Rightarrow f = \Theta(g)$ |
| Hierarchy | $1 \ll \log n \ll \sqrt n \ll n \ll n\log n \ll n^2 \ll 2^n \ll n!$ |

## Recurrence relations

[Lesson →](/discrete/recurrences)

| | |
|---|---|
| Characteristic equation | $a_n = c_1a_{n-1} + c_2a_{n-2} \Rightarrow r^2 = c_1r + c_2$ |
| Distinct roots | $a_n = Ar_1^n + Br_2^n$ |
| Repeated root | $a_n = (A + Bn)r^n$ |
| Master theorem | $T(n) = aT(n/b) + n^d$: $\;d < \log_ba \Rightarrow n^{\log_ba}$; $\;d = \log_ba \Rightarrow n^d\log n$; $\;d > \log_ba \Rightarrow n^d$ |
| Tower of Hanoi | $T_n = 2T_{n-1} + 1 = 2^n - 1$ |

## Asymptotic estimation

[Lesson →](/discrete/asymptotic-estimation)

| | |
|---|---|
| Asymptotic to | $f \sim g \iff f/g \to 1$ |
| Sum vs integral | $f$ decreasing: $\int_1^{n+1} f \le \sum_{k=1}^n f(k) \le f(1) + \int_1^n f$ |
| Harmonic | $H_n = \ln n + \gamma + O(1/n)$, $\gamma \approx 0.5772$ |
| Stirling | $n! \sim \sqrt{2\pi n}\,(n/e)^n$; $\log_2 n! = n\log_2 n - n\log_2 e + O(\log n)$ |
| Sorting lower bound | comparison sorts need $\ge \lceil\log_2 n!\rceil = \Omega(n\log n)$ comparisons |
| Amortised | doubling array: $< 3n$ total for $n$ appends, $O(1)$ each; binary counter: $< 2n$ flips |

## Graph theory

[Lesson →](/discrete/graph-theory)

| | |
|---|---|
| Handshake lemma | $\sum_v \deg v = 2E$ (so the number of odd-degree vertices is even) |
| Trees | connected and acyclic; $E = V - 1$ |
| Euler circuit | connected (ignoring isolated vertices) and every degree even; an Euler path that is not a circuit iff exactly 2 odd vertices |
| Bipartite | 2-colourable $\iff$ no odd cycle |
| $K_n$ | $\binom n2$ edges |
| BFS / DFS | $O(V + E)$; BFS finds fewest-edge paths |

## Directed graphs & representations

[Lesson →](/discrete/directed-graphs)

| | |
|---|---|
| Handshake (directed) | $\sum_v \deg^+(v) = \sum_v \deg^-(v) = \lvert E\rvert$ |
| Adjacency matrix | $V^2$ entries; edge test $O(1)$ |
| Adjacency list | $O(V + E)$ space; neighbours in $O(\deg v)$ |
| Walks | $(A^k)_{ij}$ = number of walks of length $k$ from $i$ to $j$ |
| DAG | no directed cycle $\iff$ has a topological order |
| Kahn's algorithm | repeatedly remove an in-degree-$0$ vertex; $O(V + E)$ |
| SCCs | mutual reachability classes; condensation is a DAG |

## Shortest paths & spanning trees

[Lesson →](/discrete/graph-algorithms)

| | |
|---|---|
| Relaxation | if $d(u) + w(u,v) < d(v)$, set $d(v) \leftarrow d(u) + w(u,v)$ |
| Dijkstra | needs weights $\ge 0$; $O((V+E)\log V)$ with a heap |
| Prim | grow one tree by the cheapest leaving edge; $O(E\log V)$ |
| Kruskal | cheapest edges first, skipping cycles (union–find); $O(E\log E)$ |
| Cut property | the lightest edge across any cut is in some MST |

## Matchings & flows

[Lesson →](/discrete/matchings-flows)

| | |
|---|---|
| Berge | a matching is maximum iff it has no augmenting path |
| Hall | a matching covering $X$ exists iff $\lvert N(S)\rvert \ge \lvert S\rvert$ for all $S \subseteq X$ |
| Cut bound | $\lvert f\rvert \le c(S, T)$ for every flow and every $s$–$t$ cut |
| Max-flow min-cut | maximum flow $=$ minimum cut capacity |
| Edmonds–Karp | shortest augmenting paths by BFS: $O(VE^2)$ |
| König | bipartite: maximum matching $=$ minimum vertex cover |

## Planarity & Hamilton cycles

[Lesson →](/discrete/planar-graphs)

| | |
|---|---|
| Euler's formula | $V - E + F = 2$ (connected plane graph) |
| Edge bounds | simple planar with $V \ge 3$ $\Rightarrow E \le 3V - 6$; if also triangle-free, $E \le 2V - 4$ |
| Kuratowski | planar $\iff$ no subdivision of $K_5$ or $K_{3,3}$ |
| Four colour theorem | planar $\Rightarrow \chi \le 4$ |
| Dirac | $n \ge 3$ and $\deg v \ge n/2$ for all $v$ $\Rightarrow$ Hamiltonian |
