---
title: Graph theory
summary: Vertices and edges, degrees, traversals, Euler paths, trees and colouring.
visualiser: graph
quiz: true
---

## Vertices and edges

A **graph** $G = (V, E)$ is a set of **vertices** and a set of **edges**, each edge joining two vertices. Graphs model anything with connections: road networks, social networks, the web, circuits, dependencies and state machines.

A graph is **simple** if it has no loops (edges from a vertex to itself) and at most one edge between any two vertices. All graphs on this page are simple unless stated otherwise.

Some families have names: $K_n$ is the **complete graph** on $n$ vertices, with every pair joined. $C_n$ is the **cycle** on $n \ge 3$ vertices, joined in a ring. $K_{m,n}$ is the **complete bipartite graph**: $m$ vertices on one side, $n$ on the other, and every left vertex joined to every right one.

The **degree** $\deg(v)$ is the number of edges at $v$. The interactive shows it as `d3` and so on. Build your own graph:

- Click empty space (*Add vertex*) to place a vertex.
- Drag from one vertex to another (*Add edge*) to join them.
- Drag a vertex (*Move*) to rearrange the picture. The graph itself doesn't change.

## The handshake lemma

$$\sum_{v \in V}\deg(v) = 2|E|.$$

Every edge has two ends, so it adds 2 to the degree total. One consequence: **the number of odd-degree vertices is always even.**

<div class="example" markdown="1">
#### The handshake lemma at work

1. A graph has degrees $3, 3, 2, 2, 2$. The total is $12 = 2|E|$, so it has $|E| = 6$ edges.
2. Can 9 people each shake hands with exactly 3 others? The degree total would be $9 \times 3 = 27$, which is odd. It must be even, so **no**.
3. $K_n$: every vertex has degree $n - 1$, so $2|E| = n(n - 1)$ and $|E| = \binom n2$.
</div>

## Walks, paths, connectivity

A **walk** is any sequence of vertices in which each consecutive pair is joined by an edge; vertices and edges may repeat. A **path** is a walk that doesn't repeat a vertex. A **cycle** is a closed route of length at least 3 that repeats no vertex, except that it ends where it started. A graph is **connected** if every pair of vertices is joined by a path. A connected graph with no cycles is a **tree**. A tree on $n$ vertices always has exactly $n - 1$ edges.

## Traversal: BFS and DFS

To visit everything reachable from a start vertex:

- **Breadth-first search (BFS)** uses a *queue* and visits vertices in rings of increasing distance. The `dist` labels are the shortest-path lengths in edges.
- **Depth-first search (DFS)** uses a *stack* (or recursion) and goes as deep as possible before backtracking.

Both mark a **spanning tree** (the amber edges). Run each on *Tree* and *Petersen* and compare the visit orders. Shift-click a vertex to change the start.

## Euler paths

An **Euler path** uses every *edge* exactly once. An **Euler circuit** does so and ends where it started. Euler settled the problem in 1736, starting with the bridges of Königsberg:

!!! idea "Key idea"
    A connected graph (isolated vertices aside) has an **Euler circuit** iff every vertex has even degree, and an **Euler path** iff exactly **0 or 2** vertices have odd degree. A path must start and end at those two odd vertices: every time you pass *through* a vertex you use two of its edges.

The *House* preset has exactly two odd vertices, so you can draw it without lifting your pen. Choose *Euler* to watch the trail.

<div class="example" markdown="1">
#### Can you draw it in one stroke?

1. Count the odd-degree vertices.
2. $K_4$: every vertex has degree 3, so there are 4 odd vertices. **No** Euler path.
3. $K_5$: every vertex has degree 4, all even. It has an **Euler circuit**.
4. A path graph $\bullet - \bullet - \bullet$: two odd ends, so it has an Euler **path** from end to end.
</div>

## Colouring and bipartite graphs

A **proper colouring** gives adjacent vertices different colours. The **chromatic number** $\chi(G)$ is the fewest colours needed. A graph is **bipartite** ($\chi \le 2$) iff it has **no odd cycle**.

<div class="example" markdown="1">
#### Chromatic numbers

1. $\chi(K_n) = n$: every vertex touches every other.
2. An even cycle $C_6$ alternates two colours, so $\chi = 2$. An odd cycle $C_5$ needs 3.
3. Trees are bipartite: colour by depth, even or odd.
4. The *Greedy colouring* option gives an upper bound. Greedy isn't always optimal, and computing $\chi$ exactly is NP-hard. (Roughly: no fast algorithm is known, and finding one would give fast algorithms for thousands of other hard problems. [P, NP & NP-completeness](/computation/complexity) makes this precise.)
</div>

!!! warning "Common trap"
    Don't confuse **Euler** (every *edge* once, easy to decide by counting degrees) with **Hamilton** (every *vertex* once, [NP-complete](/computation/complexity) in general). They sound alike but have very different difficulty.

!!! cs "Why CS cares"
    BFS finds shortest paths in unweighted graphs (route planning, social "degrees of separation", web crawling), and DFS underlies cycle detection, topological sort and maze solving. Graph colouring schedules exams and allocates CPU registers in compilers. Trees are everywhere: file systems, the DOM, parse trees and spanning-tree network protocols.
