---
title: Finite automata
summary: 'DFAs, NFAs and the subset construction.'
visualiser: automaton
quiz: true
---

## Strings and languages

An **alphabet** $\Sigma$ is a finite set of symbols, such as $\{0, 1\}$. A **string** is a finite sequence of symbols. Its length is $|w|$, and the **empty string** $\varepsilon$ has length $0$. $\Sigma^*$ is the set of *all* strings, and a **language** is any set of strings $L \subseteq \Sigma^*$: for example, "binary numbers divisible by 3", or "valid identifiers".

The question this section asks is: **what kind of machine can decide whether a string is in a language?** The simplest answer is a machine with a fixed, finite memory.

## Deterministic finite automata

A **DFA** reads its input one symbol at a time, left to right. It is always in one of finitely many **states**, and each symbol moves it to exactly one next state. Formally, $M = (Q, \Sigma, \delta, q_0, F)$:

- $Q$, a finite set of states;
- $\Sigma$, the alphabet;
- $\delta : Q \times \Sigma \to Q$, the transition function;
- $q_0 \in Q$, the start state;
- $F \subseteq Q$, the accepting states.

Extend $\delta$ to whole strings: $\delta^*(q, \varepsilon) = q$ and $\delta^*(q, wa) = \delta(\delta^*(q, w), a)$. $M$ **accepts** $w$ if $\delta^*(q_0, w) \in F$. The **language of** $M$ is the set of strings it accepts, and a language is **regular** if some DFA accepts it.

Type a string in the interactive and press **Step**: the amber state is where the machine is, and the amber edge is the one it just took.

<div class="example" markdown="1">
#### A DFA for binary numbers divisible by 3

1. Reading a bit $b$ turns the number $n$ into $2n + b$. So you only need to remember $n \bmod 3$: three states $r_0, r_1, r_2$, with $\delta(r_i, b) = r_{(2i + b) \bmod 3}$.
2. Start in $r_0$ (the empty string is $0$) and accept in $r_0$.
3. Trace `110`: $r_0 \xrightarrow{1} r_1 \xrightarrow{1} r_0 \xrightarrow{0} r_0$. Accepted, and indeed $110_2 = 6$.
4. Trace `1011`: $r_0 \to r_1 \to r_2 \to r_2 \to r_2$. Rejected, and $1011_2 = 11 \equiv 2 \pmod 3$: the state *is* the remainder.
</div>

!!! idea "Key idea"
    A DFA's states are its **only** memory. Designing one means asking: what is the least I need to remember about the input so far to decide the answer? For divisibility by 3 that's the remainder; for "ends in 01" it's the last two symbols.

## Build your own

Choose **✎ Build your own** in the interactive to draw a machine, or **✎ Edit a copy** to start from one of the examples.

1. **+ State** adds a state. The **Arrow** tool joins two states, using the symbol you pick. **Accepting** and **Start** mark states.
2. The **transition table** underneath shows the same machine as $\delta$. You can type into it, rename states and change the alphabet.
3. Type strings to test, one per line. You'll also see the shortest strings the machine accepts, which is a quick way to spot a mistake.

It tells you whether what you drew is a DFA or an NFA, and why. Your machine is saved in this browser.

Try to build a DFA over $\{0, 1\}$ for each of these:

- strings with an **even number of `1`s** ($2$ states);
- strings with **no two `1`s in a row** ($3$ states, one of them a dead state);
- strings that **start and end with the same symbol** ($5$ states).

## Nondeterministic finite automata

An **NFA** relaxes the rules: from a state, a symbol may lead to **several** next states, or to **none**. (Many definitions also allow $\varepsilon$-moves, which change state without reading anything.) An NFA accepts $w$ if **some** sequence of choices ends in an accepting state.

Two ways to picture it: the machine magically *guesses* the right choice; or it runs **all choices in parallel** and tracks the **set** of states it could be in. The second picture is the one that works in practice. Choose an NFA example in the interactive and watch the set of current states. To try $\varepsilon$-moves, build your own and give an arrow the symbol $\varepsilon$.

<div class="example" markdown="1">
#### An NFA for "contains `11`"

1. States $q_0, q_1, q_2$. $q_0$ loops on everything; on a `1` it may also *guess* that this starts the `11` and move to $q_1$. $q_1 \xrightarrow{1} q_2$, and $q_2$ (accepting) loops on everything.
2. Track the set on `10110`: $\{q_0\} \xrightarrow{1} \{q_0, q_1\} \xrightarrow{0} \{q_0\} \xrightarrow{1} \{q_0, q_1\} \xrightarrow{1} \{q_0, q_1, q_2\} \xrightarrow{0} \{q_0, q_2\}$.
3. The final set contains $q_2$, so it's **accepted**. The `0` after the first `1` killed that guess ($q_1$ has no move on `0`), but a later guess succeeded.
</div>

## The subset construction

Tracking sets of states *is* a DFA, whose states are sets of NFA states. That proves:

$$\text{NFAs and DFAs recognise exactly the same languages.}$$

To build the DFA, start from $\{q_0\}$. For each set $T$ and symbol $a$, the next set is every state reachable from some state of $T$ on $a$. A set is accepting if it contains an accepting NFA state. Only the reachable sets matter. The interactive builds the table: for "contains `11`" the construction reaches $4$ sets (two of them behave identically, so the smallest DFA has $3$ states).

The price is size. An NFA with $n$ states can need up to $2^n$ DFA states, and sometimes it really does. For "the third symbol from the end is `1`" the NFA has $4$ states, while every DFA needs $2^3 = 8$, because it has to remember the last three symbols. Try that preset.

## Closure properties

If $L_1$ and $L_2$ are regular, then so are:

- the **complement** $\overline{L_1}$: take a DFA and swap accepting and non-accepting states;
- the **intersection** $L_1 \cap L_2$ and the **union** $L_1 \cup L_2$: run both DFAs at once. The **product construction** has states $Q_1 \times Q_2$, so $|Q_1|\cdot|Q_2|$ of them, and accepts when both (or either) accept;
- the **concatenation** $L_1L_2$ and the **star** $L_1^*$: easiest with NFAs (see [Regular expressions](/computation/regular-languages)).

!!! warning "Common trap"
    Swapping accept states complements a **DFA**, but **not** an NFA. An NFA accepts if *some* path accepts, and swapping only changes which paths succeed. Determinise first. Also, a DFA must have a move for **every** state and symbol; if a drawing leaves some out, they implicitly go to a "dead" state that rejects for ever.

!!! cs "Why CS cares"
    Lexers, the first stage of every compiler, are DFAs built from regular expressions. So are regex engines (grep and RE2 use the automaton approach), network packet filters, protocol and UI state machines, and hardware controllers. Model checkers verify software by exploring a finite automaton of its states. Thinking "what is the finite state I need to remember?" is a powerful design habit well beyond theory.
