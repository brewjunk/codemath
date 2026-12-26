---
title: Matchings & flows
summary: 'Bipartite matching, Hall''s theorem, network flow and the max-flow min-cut theorem.'
visualiser: flows
quiz: true
---

## Matchings

A **matching** in a graph is a set of edges with no shared endpoints: each vertex is used at most once. It's **maximum** if no matching has more edges, and **perfect** if it covers every vertex. The typical setting is a **bipartite** graph, with workers on the left, jobs on the right, and an edge when a worker can do a job.

Greedy matching can get stuck. Given a matching $M$, an **augmenting path** starts and ends at unmatched vertices and alternates between edges not in $M$ and edges in $M$. Flipping every edge along it (in becomes out, out becomes in) gives a matching with **one more** edge.

!!! idea "Key idea: Berge's theorem"
    A matching is maximum if and only if it has no augmenting path. So the algorithm is: start empty, and while an augmenting path exists (find one by breadth-first search over alternating edges), flip it. In a bipartite graph with $V$ vertices and $E$ edges this takes $O(VE)$ time; Hopcroft–Karp improves it to $O(E\sqrt V)$.

## Hall's theorem

When can every worker get a job? For a set $S$ of workers, let $N(S)$ be the set of jobs at least one of them can do. If some $S$ has $|N(S)| < |S|$, they can't all be matched. Hall's theorem says that's the **only** obstacle.

**Hall's marriage theorem.** A bipartite graph with sides $X$ and $Y$ has a matching covering all of $X$ if and only if $|N(S)| \ge |S|$ for every $S \subseteq X$.

When the augmenting-path algorithm gets stuck with a worker unmatched, it gives you the witness. The workers reachable from that worker by alternating paths form a set $S$ with $|N(S)| = |S| - 1$. Try "Hall fails" in the interactive.

<div class="example" markdown="1">
#### Finding a Hall violation

1. Workers $A, B, C, D$. $A$ can do job $1$; $B$ can do $1$ or $2$; $C$ can do $2$; $D$ can do $2$, $3$ or $4$.
2. Take $S = \{A, B, C\}$: $N(S) = \{1, 2\}$, so $|N(S)| = 2 < 3$. No matching covers all four workers.
3. The maximum has size $3$: $A$–$1$, $B$–$2$, $D$–$3$, with $C$ left out. (Or $C$–$2$ with $B$ out.)
</div>

## Network flow

A **flow network** is a directed graph with a source $s$, a sink $t$, and a capacity $c(u, v) \ge 0$ on each edge. A **flow** assigns $f(u, v)$ to each edge with:

- **capacity**: $0 \le f(u, v) \le c(u, v)$;
- **conservation**: at every vertex other than $s$ and $t$, flow in equals flow out.

Its **value** $|f|$ is the net flow out of $s$. Think of oil through pipes, packets through links, or trucks along roads.

An **$s$–$t$ cut** splits the vertices into $S \ni s$ and $T \ni t$. Its capacity $c(S, T)$ is the total capacity of edges from $S$ to $T$. Every unit of flow must cross the cut, so $|f| \le c(S, T)$ for **every** flow and **every** cut.

!!! idea "Key idea: max-flow min-cut"
    The maximum flow value equals the minimum cut capacity. The **Ford–Fulkerson** method finds both. Build the **residual graph**: an edge with $f < c$ can carry $c - f$ more, and an edge with $f > 0$ gives a backward edge that can cancel up to $f$. While there's an $s \to t$ path in the residual graph, push its bottleneck along it. When there's none, the vertices still reachable from $s$ form a cut whose capacity equals the flow, so both are optimal.

Choosing the path by breadth-first search (the **Edmonds–Karp** algorithm) guarantees $O(VE^2)$ time whatever the capacities. With integer capacities there's always an integer maximum flow (the **integrality theorem**).

<div class="example" markdown="1">
#### Two augmentations

1. Edges: $s \to a$ ($3$), $s \to b$ ($2$), $a \to b$ ($1$), $a \to t$ ($2$), $b \to t$ ($3$).
2. Path $s \to a \to t$, bottleneck $\min(3, 2) = 2$. Flow $2$.
3. Path $s \to b \to t$, bottleneck $\min(2, 3) = 2$. Flow $4$.
4. Path $s \to a \to b \to t$: residual capacities $1, 1, 1$, so push $1$. Flow $5$.
5. Now both edges out of $s$ are full ($3/3$ and $2/2$), so the residual graph has no path from $s$ at all. The cut $S = \{s\}$ has capacity $3 + 2 = 5$, equal to the flow, so $5$ is the maximum. (The cut $\{s, a\}$, with capacity $c(s, b) + c(a, b) + c(a, t) = 2 + 1 + 2 = 5$, is another minimum cut.)
</div>

Bipartite matching **is** a flow problem: add $s$ with capacity-$1$ edges to every worker, capacity-$1$ edges from every job to $t$, and direct the worker–job edges left to right. An integer maximum flow is a maximum matching, and augmenting paths are the same idea in both.

!!! warning "Common trap"
    Don't forget the backward residual edges. Without them, an early bad choice can never be undone and the algorithm can stop below the maximum. And a cut's capacity counts only the edges from $S$ **to** $T$, not edges pointing back from $T$ to $S$.

!!! cs "Why CS cares"
    Matching assigns tasks to machines, students to projects, and ads to slots, and it's inside the Hungarian algorithm for weighted assignment. Max-flow min-cut powers image segmentation (a min cut separates foreground from background), network reliability (the min cut is the bottleneck), and baseball elimination. **König's theorem**, that in a bipartite graph the maximum matching size equals the minimum vertex cover, follows straight from it.
