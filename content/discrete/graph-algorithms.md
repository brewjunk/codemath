---
title: Shortest paths & spanning trees
summary: Dijkstra's algorithm, and Prim's and Kruskal's algorithms.
visualiser: wgraph
quiz: true
---

## Weighted graphs

A **weighted graph** gives each edge a number: a distance, a cost or a time. The length of a path is the sum of its weights. Click a weight in the interactive to change it, and click a vertex to choose the source.

## Dijkstra's shortest paths

Dijkstra's algorithm finds the shortest distance from a source $s$ to every vertex, provided all weights are **non-negative**.

1. Set $d(s) = 0$ and $d(v) = \infty$ for every other vertex.
2. Repeatedly **settle** the unsettled vertex $u$ with the smallest $d(u)$.
3. **Relax** each edge $u \to v$: if $d(u) + w(u, v) < d(v)$, update $d(v)$ and record $u$ as $v$'s predecessor.

!!! idea "Key idea"
    Dijkstra is greedy. Once a vertex is settled its distance is final, because any other route to it would have to leave the settled region through a vertex that is already at least as far away. With non-negative weights, detours never help.

<div class="example" markdown="1">
#### Dijkstra from A in the interactive

1. Settle A ($d = 0$). Relax its edges: C becomes 2, B becomes 4.
2. Settle C (2). Relax: D becomes $2 + 3 = 5$ and F becomes $2 + 9 = 11$. B stays 4, because $2 + 5 = 7 > 4$.
3. Settle B (4). Relax: E becomes $4 + 7 = 11$.
4. Settle D (5): E improves to $5 + 2 = 7$. Continue until every vertex is settled.
</div>

With a binary-heap priority queue, Dijkstra runs in $O((V + E)\log V)$ time.

## Minimum spanning trees

A **spanning tree** connects every vertex using exactly $V - 1$ edges and no cycles. A **minimum spanning tree** (MST) is one with the smallest total weight.

| Prim | Kruskal |
|---|---|
| Grow **one tree** from a start vertex. | Grow a **forest**, merging trees. |
| Repeatedly add the cheapest edge leaving the tree. | Take edges in increasing weight order, skipping any that would make a cycle. |
| Uses a priority queue: $O(E\log V)$. | Uses sorting plus union–find: $O(E\log E)$. |

Both are correct because of the **cut property**: for any division of the vertices into two groups, the cheapest edge crossing between them belongs to some MST. Switch between Prim and Kruskal in the interactive. They choose edges in different orders but reach the same total weight.

<div class="example" markdown="1">
#### Prim from A on the interactive's graph

1. Tree $\{A\}$. The edges leaving it are AB (4) and AC (2). Take **AC (2)**.
2. Tree $\{A, C\}$. The cheapest edge leaving it is **CD (3)**; AB (4), BC (5) and CF (9) are dearer.
3. Tree $\{A, C, D\}$. Take **DE (2)**.
4. Tree $\{A, C, D, E\}$. Take **AB (4)**; EG (6) and BE (7) are dearer.
5. Now BC, BD and BE join two tree vertices, so they would make cycles. Of the edges leaving the tree, **EG (6)** is cheapest; DF (8) and CF (9) are dearer.
6. Take **FG (1)**. All 7 vertices are in, using 6 edges. The total weight is $2 + 3 + 2 + 4 + 6 + 1 = 18$.
</div>

<div class="example" markdown="1">
#### Kruskal on the interactive's graph

1. Sorted weights: 1 (FG), 2 (AC), 2 (DE), 3 (CD), 4 (AB), 5 (BC), …
2. Take FG, AC, DE and CD, since none of them makes a cycle.
3. Take AB (4). Skip BC (5), because A, B and C are already connected.
4. Next take EG (6), which completes the tree with $7 - 1 = 6$ edges. The total is again $18$: the same tree Prim found.
</div>

!!! warning "Common trap"
    A shortest-path tree and a minimum spanning tree are **different** things. The MST minimises total edge weight; the shortest-path tree minimises the distance from one source. And Dijkstra fails with **negative** weights: use Bellman–Ford, which also detects negative cycles.

!!! cs "Why CS cares"
    Dijkstra and its heuristic extension A\* power GPS routing, game AI pathfinding and network routing protocols (OSPF). MSTs design cheap networks (cables, pipelines, circuits), cluster data (single-linkage clustering) and approximate the travelling salesman problem. Union–find, the structure behind Kruskal, is one of the most elegant data structures in CS.
