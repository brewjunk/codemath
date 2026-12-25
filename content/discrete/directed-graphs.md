---
title: Directed graphs & representations
summary: 'Digraphs, adjacency matrices and lists, DAGs and strongly connected components.'
visualiser: digraph
quiz: true
---

## One-way edges

In a **directed graph** (digraph) each edge has a direction: $u \to v$ goes from $u$ to $v$, not back. Links between web pages, calls between functions, dependencies between tasks and transitions in a state machine are all directed. Click a vertex and then another in the interactive to add or remove that edge.

Each vertex has an **out-degree** $\deg^+(v)$ (edges leaving) and an **in-degree** $\deg^-(v)$ (edges arriving). Every edge leaves one vertex and enters one, so the directed handshake lemma is

$$\sum_v \deg^+(v) = \sum_v \deg^-(v) = |E|.$$

A **directed path** follows the arrows. $v$ is **reachable** from $u$ if there's a directed path from $u$ to $v$.

## Storing a graph

| | Adjacency matrix | Adjacency list |
|---|---|---|
| What it is | $A_{uv} = 1$ if $u \to v$, else $0$ | for each $u$, a list of its out-neighbours |
| Space | $O(V^2)$ | $O(V + E)$ |
| Is $u \to v$ an edge? | $O(1)$ | $O(\deg^+ u)$ |
| Visit all neighbours of $u$ | $O(V)$ | $O(\deg^+ u)$ |
| Best for | dense graphs, matrix algebra | sparse graphs, BFS and DFS |

Most real graphs are **sparse** ($E \ll V^2$): a social network with a billion users has nowhere near $10^{18}$ friendships. So lists are the default, and BFS and DFS on a list run in $O(V + E)$.

## Powers of the adjacency matrix count walks

!!! idea "Key idea"
    $(A^k)_{ij}$ is the number of walks of length $k$ from $i$ to $j$.

*Why:* $(A^2)_{ij} = \sum_t A_{it}A_{tj}$, and each term is $1$ exactly when $i \to t \to j$ is a walk. Induction on $k$ does the rest. Slide $k$ in the interactive and click a cell to list its walks.

<div class="example" markdown="1">
#### $A^2$ for $1 \to 2,\ 2 \to 3,\ 3 \to 1,\ 3 \to 4$

1. $A = \begin{pmatrix}0&1&0&0\\0&0&1&0\\1&0&0&1\\0&0&0&0\end{pmatrix}$. The out-degrees are $1, 1, 2, 0$ and the in-degrees are $1, 1, 1, 1$; both sum to $|E| = 4$.
2. Row $i$ of $A^2$ is the sum of the rows of $A$ for $i$'s out-neighbours. Vertex 2's only out-neighbour is 3, so row 2 of $A^2$ is row 3 of $A$: $(1, 0, 0, 1)$.
3. So $(A^2)_{24} = 1$: the single walk $2 \to 3 \to 4$. And $(A^2)_{21} = 1$, the walk $2 \to 3 \to 1$.
4. Vertex 4 has no out-edges, so row 4 of every power is zero.
</div>

## DAGs and topological order

A **DAG** is a directed acyclic graph: it has no directed cycle. Exactly the DAGs have a **topological order**, a listing of the vertices in which every edge points forward. (A DAG's reachability relation is a partial order; see [Partial orders](/discrete/partial-orders).) **Kahn's algorithm** finds one in $O(V + E)$: repeatedly output a vertex with in-degree $0$ and delete its out-edges. If you get stuck before every vertex is out, there's a cycle.

<div class="example" markdown="1">
#### Order the tasks $a \to c,\ b \to c,\ c \to d,\ b \to d,\ d \to e$

1. In-degrees: $a{:}\,0$, $b{:}\,0$, $c{:}\,2$, $d{:}\,2$, $e{:}\,1$. Start with $\{a, b\}$.
2. Output $a$: $c$ drops to $1$. Output $b$: $c$ drops to $0$ and $d$ to $1$.
3. Output $c$: $d$ drops to $0$. Output $d$: $e$ drops to $0$. Output $e$.
4. One valid order is $a, b, c, d, e$; so is $b, a, c, d, e$. Topological orders usually aren't unique.
</div>

## Strongly connected components

$u$ and $v$ are **strongly connected** when each is reachable from the other. That's an equivalence relation, so it splits the vertices into **strongly connected components** (SCCs): the ring colours in the interactive. Shrink each SCC to a single vertex and what's left, the **condensation**, is always a DAG. Kosaraju's and Tarjan's algorithms find all SCCs in $O(V + E)$ with depth-first search.

In the example above, $1 \to 2 \to 3 \to 1$ is a cycle, so $\{1, 2, 3\}$ is one SCC and $\{4\}$ is another. The condensation is the single edge $\{1, 2, 3\} \to \{4\}$.

!!! warning "Common trap"
    In a directed graph, "connected" needs care. **Weakly connected** means connected if you ignore the arrows; **strongly connected** means you can get from anywhere to anywhere following them. $1 \to 2$ alone is weakly but not strongly connected. And $A$ is always symmetric for an undirected graph but usually not for a digraph, so $(A^k)_{ij}$ and $(A^k)_{ji}$ usually differ.

!!! cs "Why CS cares"
    Build systems (`make`, package managers) and spreadsheets topologically sort a dependency DAG, and report a cycle as an error. Compilers find SCCs of the call graph to spot mutual recursion. PageRank works on the web's link digraph. Deadlock detection looks for cycles in a wait-for graph. A finite automaton (see Computation) *is* a digraph with labelled edges, and the right representation, matrix or list, often decides whether a graph algorithm is fast enough.
