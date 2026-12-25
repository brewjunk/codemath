---
title: Turing machines & decidability
summary: 'What any computer can compute, and what nothing can.'
visualiser: turing
quiz: true
---

## Turing machines

A **Turing machine (TM)** is a finite automaton with an unbounded **tape** it can read, write and move along. That one change gives it all the memory it could ever need.

At each step, the machine looks at its **state** and the **symbol under the head**. Its transition function then says three things: what to **write**, which way to **move** (left or right), and which **state** to go to next:

$$\delta(q, a) = (b, D, q') \qquad D \in \{L, R\}.$$

The input starts on the tape, with blanks ␣ everywhere else. The machine runs until it enters **accept** or **reject**, or it may run for ever. In the interactive, press **Step** to watch the head and the current rule.

<div class="example" markdown="1">
#### A TM that decides $\{a^nb^n\}$

1. In state $q_0$, cross off the first $a$ (write $X$) and move right into $q_1$.
2. In $q_1$, skip right over $a$'s and $Y$'s to the first $b$. Cross it off (write $Y$), then go into $q_2$.
3. In $q_2$, move left back to the $X$, then step right into $q_0$ and repeat.
4. When $q_0$ sees a $Y$ instead of an $a$, every $a$ is used up. $q_3$ checks that only $Y$'s remain, then accepts at the blank.
5. Any mismatch, such as a $b$ with no $a$ left or an $a$ with no $b$, finds no rule, and the machine rejects. This language isn't regular, but a TM decides it easily.
</div>

!!! idea "Church–Turing thesis"
    Anything that can be computed by an algorithm, in any reasonable sense, can be computed by a Turing machine. Python, C, a RAM machine and the λ-calculus all compute exactly the same functions as TMs (they differ only in speed). It's a *thesis*, not a theorem, because "algorithm" is informal; but every model ever proposed has turned out to be equivalent.

## Decidable and recognisable

- A language $L$ is **decidable** (recursive) if some TM **always halts**, accepting the strings in $L$ and rejecting the rest.
- $L$ is **recognisable** (recursively enumerable) if some TM accepts exactly the strings in $L$. On strings outside $L$ it may reject, *or loop for ever*.

Every decidable language is recognisable. $L$ is decidable exactly when both $L$ and its complement are recognisable: run both machines side by side, and one of them must eventually accept.

A **universal Turing machine** $U$ takes an encoding $\langle M, w \rangle$ of a machine and an input, and simulates $M$ on $w$. It is an interpreter: the idea behind the stored-program computer.

## The halting problem

$$\mathrm{HALT} = \{\langle M, w\rangle : M \text{ halts on input } w\}$$

$U$ shows that HALT is **recognisable**: simulate $M$, and accept if it halts. But it is **not decidable**.

<div class="example" markdown="1">
#### No program can decide halting

1. Suppose a TM $H$ decides HALT: $H(\langle M, w\rangle)$ always halts, and says whether $M$ halts on $w$.
2. Build $D$: on input $\langle M\rangle$, run $H(\langle M, \langle M\rangle\rangle)$. If $H$ says "halts", **loop for ever**; if it says "loops", **halt**.
3. Run $D$ on its own code $\langle D\rangle$. If $D$ halts, then $H$ said "halts", so $D$ loops. If $D$ loops, then $H$ said "loops", so $D$ halts. Either way it's a contradiction.
4. So $H$ can't exist. This is Cantor's diagonal argument: list every machine against every input, and $D$ does the opposite of the diagonal, so it differs from every machine in the list. Switch the interactive to **Diagonal argument** to see it.
</div>

There's also a counting reason why most languages are undecidable. TMs are finite strings, so there are **countably** many of them. But languages are subsets of $\Sigma^*$, and there are **uncountably** many of those (see [Countability & infinity](/discrete/countability)). So almost every language has no TM at all.

## Reductions

To show a new problem $B$ is undecidable, **reduce** a known undecidable problem $A$ to it: show that a decider for $B$ could be used to build a decider for $A$. This is written $A \le B$.

<div class="example" markdown="1">
#### $E = \{\langle M\rangle : M \text{ accepts no strings}\}$ is undecidable

1. Reduce from $A_{TM} = \{\langle M, w\rangle : M \text{ accepts } w\}$, which is undecidable by the same diagonal argument.
2. Given $\langle M, w\rangle$, build $M_w$: "ignore your input; run $M$ on $w$; accept if it accepts".
3. $M_w$ accepts *every* string if $M$ accepts $w$, and *none* otherwise. So $\langle M_w\rangle \in E \iff \langle M, w\rangle \notin A_{TM}$.
4. A decider for $E$ would therefore decide $A_{TM}$. It doesn't exist, so $E$ is undecidable.
</div>

!!! idea "Rice's theorem"
    **Every** non-trivial property of the *language* a program recognises is undecidable. ("Non-trivial" means some programs have it and some don't.) Does it accept anything? Is its language finite? Regular? Equal to another program's? All undecidable.

!!! warning "Common trap"
    The direction of a reduction matters. To prove $B$ is hard, reduce the **known hard** problem **to** $B$ ($A \le B$), not the other way round. Also, "undecidable" doesn't mean "never solvable": a specific program can often be proved to halt. It means no *single* algorithm works for *every* input. Questions about bounded runs, such as "does it halt within $10^6$ steps?", are decidable: just run it.

!!! cs "Why CS cares"
    This is why no compiler can detect every infinite loop, no antivirus can recognise every malicious program, and no static analyser is both sound and complete. Real tools give up somewhere: they **over-approximate** (false alarms, as type checkers do), **under-approximate** (missed bugs, as testing does), or **time out**. Rice's theorem is the precise statement of "no algorithm can tell, in general, what language a program accepts".
