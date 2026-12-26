---
title: Planarity & Hamilton cycles
summary: Euler's formula V − E + F = 2, Kuratowski, and Hamilton cycles.
visualiser: planar
quiz: true
---

## Planar graphs

A graph is **planar** if it can be drawn in the plane with no crossing edges. A particular crossing-free drawing is a *plane drawing*. The first preset in the interactive is a mess of crossings, but it is planar: drag the vertices until no edge is red.

## Euler's formula

For any connected plane drawing,

$$V - E + F = 2,$$

where $F$ counts the regions (**faces**), including the unbounded outer face.

**Proof sketch.** Start with a spanning tree: it has $E = V - 1$ and $F = 1$, so $V - E + F = 2$. Each extra edge closes a cycle and splits one face into two, so $E$ and $F$ both go up by 1 and the total doesn't change. $\blacksquare$

!!! idea "Key idea"
    In a simple plane graph with at least 3 edges, walking round any face's boundary takes at least 3 edge-steps, and the boundary walks add up to $2E$ (each edge is walked once from each side). So $3F \le 2E$, and combining that with Euler's formula gives
    $$E \le 3V - 6.$$
    If there are no triangles (for example, in a bipartite graph), faces need at least 4 edges, so $E \le 2V - 4$.

<div class="example" markdown="1">
#### $K_5$ and $K_{3,3}$ are not planar

1. $K_5$: $V = 5$, $E = 10$, but $3V - 6 = 9 < 10$. So it is not planar.
2. $K_{3,3}$: $V = 6$, $E = 9$. It's bipartite, so a planar drawing would need $E \le 2V - 4 = 8$. But $9 > 8$, so it is not planar.
3. This is the "three utilities" puzzle: you can't connect three houses to gas, water and electricity without crossings.
</div>

**Kuratowski's theorem:** a graph is planar **if and only if** it contains no subdivision of $K_5$ or $K_{3,3}$. The edge bounds are only *necessary* conditions. The Petersen graph satisfies $E \le 3V - 6$, yet it is not planar.

**Four colour theorem:** every planar graph can be properly coloured with at most 4 colours. It was the first major theorem proved with a computer (1976).

## Euler vs Hamilton

| | Euler circuit | Hamilton cycle |
|---|---|---|
| Visits every… | **edge** exactly once | **vertex** exactly once |
| Exists iff | connected (ignoring isolated vertices), and every degree is even | no simple test known |
| Complexity | linear time (Hierholzer's algorithm) | **NP-complete** (no fast algorithm known; see [P, NP & NP-completeness](/computation/complexity)) |

Switch to *Hamilton cycle* mode and try to find one by clicking vertices. The cube has one; the Petersen graph has none, however you try.

<div class="example" markdown="1">
#### Sufficient conditions

1. **Dirac:** if $n \ge 3$ and every vertex has degree $\ge n/2$, there is a Hamilton cycle.
2. **Ore:** it's enough that $\deg u + \deg v \ge n$ for every non-adjacent pair $u, v$.
3. So $K_n$ always has one, but these conditions aren't necessary: a plain cycle $C_n$ with $n \ge 5$ has every degree $2 < n/2$, yet is itself Hamiltonian.
</div>

!!! warning "Common trap"
    "Planar" is about whether *some* drawing has no crossings, not the drawing in front of you. A messy picture proves nothing. To show a graph is **non**-planar, use an edge bound or find a $K_5$ or $K_{3,3}$ subdivision.

!!! cs "Why CS cares"
    Circuit board and chip layout want few crossings, because every crossing costs a layer or a via. Map colouring is register allocation in disguise. Planar graphs have special fast algorithms and small separators. Hamilton cycles are the heart of the travelling salesman problem, the classic NP-hard optimisation problem behind logistics and routing.
