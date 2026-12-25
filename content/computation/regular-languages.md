---
title: Regular expressions & the pumping lemma
summary: 'Regexes, Kleene''s theorem, and proving a language isn''t regular.'
visualiser: regex
quiz: true
---

## Regular expressions

A **regular expression** describes a language by building it from tiny pieces:

| Expression | Language |
|---|---|
| $\varnothing$ | no strings at all |
| $\varepsilon$ | just the empty string |
| $a$ (a symbol) | just the string "$a$" |
| $R \mid S$ | union: anything in $R$ **or** in $S$ |
| $RS$ | concatenation: something from $R$ followed by something from $S$ |
| $R^*$ | **Kleene star**: zero or more strings from $R$, joined together |

Precedence works like arithmetic: $*$ binds tightest, then concatenation, then $\mid$. So $ab^* \mid c$ means $(a(b^*)) \mid c$. Common shorthands are $R^+ = RR^*$ (one or more) and $R? = R \mid \varepsilon$ (optional).

Type an expression in the interactive: it shows every string over $\{a, b\}$ up to length $4$ and fills in the ones that match.

<div class="example" markdown="1">
#### Reading and writing regexes

1. $(a \mid b)^*abb$: anything, then $abb$. That's the strings that **end in** $abb$.
2. $a^*b^*$: some $a$'s, then some $b$'s. It matches $aab$ but not $aba$.
3. An **even number of $a$'s**: $b^*(ab^*ab^*)^*$. Each pass through the starred group uses exactly two $a$'s, and the $b^*$s fill the gaps.
4. Strings with **at least one $a$**: $(a \mid b)^*a(a \mid b)^*$.
</div>

## Kleene's theorem

!!! idea "Key idea"
    A language is regular (some DFA accepts it) **if and only if** some regular expression describes it.

**Regex to NFA (Thompson's construction).** Build an NFA with one start and one accept state for each piece, then glue the pieces together with $\varepsilon$-moves:
- a symbol $a$ is a single $a$-edge;
- $R \mid S$ adds a new start state that branches by $\varepsilon$ into both, and a new accept state they both feed into;
- $RS$ joins $R$'s accept state to $S$'s start state;
- $R^*$ adds a loop back from the end to the start, and a bypass for zero copies.

The NFA has $O(|R|)$ states, and simulating it with *sets* of states takes $O(|R|\cdot|w|)$ time. The interactive's tester works exactly this way.

**NFA to regex (state elimination).** Remove states one at a time, relabelling the edges with regexes for the paths that went through each removed state. When only the start and accept states are left, the label between them is the regex.

## The pumping lemma

Some languages aren't regular. $\{a^nb^n : n \ge 0\}$ would need to *count* the $a$'s, and a finite automaton only has finitely many states to count with. The pumping lemma makes that intuition into a proof technique.

!!! idea "Pumping lemma"
    If $L$ is regular, there's a number $p \ge 1$ (the pumping length) such that every $s \in L$ with $|s| \ge p$ can be split as $s = xyz$ with
    1. $|xy| \le p$,
    2. $|y| \ge 1$,
    3. $xy^iz \in L$ for **every** $i \ge 0$.

*Why it's true:* take a DFA for $L$ with $p$ states. Reading the first $p$ symbols of $s$ visits $p + 1$ states, so by the pigeonhole principle some state repeats. The input between the two visits is $y$: a loop you can go round any number of times, or skip.

To prove $L$ is **not** regular, play a game against an adversary, who makes every choice the lemma lets them make:

1. The adversary picks $p$.
2. **You** pick a string $s \in L$ with $|s| \ge p$.
3. The adversary picks *any* split $s = xyz$ obeying rules 1 and 2.
4. **You** pick an $i$ with $xy^iz \notin L$.

If you can always win, $L$ isn't regular. Try the **Pumping game** in the interactive.

<div class="example" markdown="1">
#### $L = \{a^nb^n : n \ge 0\}$ is not regular

1. Suppose $L$ is regular, with pumping length $p$.
2. Choose $s = a^pb^p \in L$. Its length is $2p \ge p$.
3. Any split has $|xy| \le p$, and the first $p$ symbols of $s$ are all $a$'s. So $y = a^k$ for some $k \ge 1$.
4. Pump down with $i = 0$: $xz = a^{p-k}b^p$. It has fewer $a$'s than $b$'s, so it isn't in $L$.
5. That contradicts the lemma, so $L$ is not regular. ∎
</div>

<div class="example" markdown="1">
#### Balanced brackets aren't regular either, by closure

1. Suppose the language $B$ of balanced bracket strings were regular.
2. Regular languages are closed under intersection, so $B \cap (^*)^*$ would be regular too: the brackets that are all opens followed by all closes.
3. But $B \cap (^*)^*$ is $\{(^n)^n\}$, which is $a^nb^n$ with the symbols renamed. That isn't regular, so $B$ isn't. This is why parsers need more than a regex: see [Context-free grammars](/computation/context-free-grammars).
</div>

!!! warning "Common trap"
    The pumping lemma only proves languages are **not** regular. Some non-regular languages also satisfy its conditions, so passing the "pumping test" proves nothing. And in step 3 you must beat **every** legal split, not just one convenient split. Choosing $s$ well, as $a^pb^p$ does, forces $y$ into a single block.

!!! cs "Why CS cares"
    Regular expressions are everywhere: `grep`, editors, input validation, log parsing and lexer generators such as `lex` and `flex`. Kleene's theorem is why regexes can run in linear time on an automaton (RE2, Rust's `regex`). Backtracking engines (Perl, Python, JavaScript) support extras such as backreferences, which aren't regular, and they can take exponential time on patterns like `(a*)*b`: that's ReDoS. The pumping lemma is also why you shouldn't try to parse HTML or JSON with a regex.
