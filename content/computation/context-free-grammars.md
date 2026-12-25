---
title: Context-free grammars
summary: 'Grammars, derivations, parse trees and ambiguity.'
visualiser: grammar
quiz: true
---

## Grammars

A finite automaton can't match brackets, because it can't count. A **grammar** can: it builds strings by **rewriting**, and rules can nest inside one another without limit.

A **context-free grammar (CFG)** is $G = (V, \Sigma, R, S)$:

- $V$, the **nonterminals** (variables), such as $S$ and $E$;
- $\Sigma$, the **terminals**: the alphabet the final strings use;
- $R$, the **rules** (productions), each of the form $A \to \alpha$, where $\alpha$ is a string of terminals and nonterminals (possibly $\varepsilon$);
- $S \in V$, the **start symbol**.

$A \to \alpha \mid \beta$ is shorthand for two rules. "Context-free" means a rule for $A$ can be applied wherever $A$ appears, whatever surrounds it.

A **derivation** starts from $S$ and repeatedly replaces one nonterminal with the right-hand side of one of its rules; $\Rightarrow$ marks one step. The **language** $L(G)$ is the set of terminal strings that can be derived from $S$. A language is **context-free** if some CFG generates it.

<div class="example" markdown="1">
#### A grammar for $a^nb^n$

1. $S \to aSb \mid \varepsilon$. Each use of $S \to aSb$ adds one $a$ on the left and one $b$ on the right, so they always match.
2. Derive $aaabbb$: $S \Rightarrow aSb \Rightarrow aaSbb \Rightarrow aaaSbbb \Rightarrow aaabbb$. That's $4$ steps: $3$ uses of $S \to aSb$, then $S \to \varepsilon$.
3. So a CFG handles exactly the language the pumping lemma showed is **not** regular. Every regular language is context-free, but not the other way round.
</div>

## Parse trees and leftmost derivations

A **parse tree** records *which* rule expanded each nonterminal, but not the order. The root is $S$; each internal node is a nonterminal, with its rule's right-hand side as its children; reading the leaves from left to right gives the string.

One tree corresponds to many derivations, which differ only in the order of the steps. A **leftmost derivation** always expands the leftmost nonterminal, and it matches its tree one to one. Pick a grammar in the interactive and press **Derive** to watch the tree grow one leftmost step at a time.

## Ambiguity

A grammar is **ambiguous** if some string has **two or more different parse trees** (equivalently, two leftmost derivations). That matters, because compilers use the *tree* to decide meaning.

<div class="example" markdown="1">
#### Two meanings for $a + a * a$

1. Take $E \to E + E \mid E * E \mid (E) \mid a$.
2. Tree 1 puts $+$ at the root: $a + (a * a)$.
3. Tree 2 puts $*$ at the root: $(a + a) * a$.
4. With numbers, $2 + 3 * 4$ would mean $14$ under one tree and $20$ under the other. The grammar is ambiguous, and the interactive shows both trees.
5. A chain $a + a + \dots + a$ with $k$ copies of $a$ has as many trees as there are ways to bracket it: the Catalan number $C_{k-1} = \frac{1}{k}\binom{2k-2}{k-1}$, so $2, 5, 14, \dots$ for $k = 3, 4, 5$.
</div>

**Fixing it:** use one nonterminal per precedence level.

$$E \to E + T \mid T \qquad T \to T * F \mid F \qquad F \to (E) \mid a$$

Now $*$ can only be built inside a $T$, below any $+$, so it binds tighter. And because $E \to E + T$ recurses on the *left*, $a + a + a$ groups as $(a + a) + a$: left-associative. Every string has exactly one tree; switch the interactive to "Unambiguous arithmetic" to check.

!!! warning "Common trap"
    Ambiguity is a property of the **grammar**, not of the language: the two arithmetic grammars generate the same strings. (A few languages are *inherently* ambiguous: every grammar for them is ambiguous.) And there's no algorithm that decides whether an arbitrary CFG is ambiguous: it's undecidable.

## Normal form and parsing

Every CFG can be converted to **Chomsky normal form**, where every rule is $A \to BC$ or $A \to a$ (plus $S \to \varepsilon$ if needed). A derivation of a string of length $n \ge 1$ then takes exactly $2n - 1$ steps: $n - 1$ uses of $A \to BC$ to make $n$ nonterminals, then $n$ uses of $A \to a$.

The **CYK algorithm** uses this to decide membership for *any* CFG by dynamic programming over substrings, in $O(n^3)$ time. Practical parsers for programming languages (LL and LR) restrict the grammar so that parsing takes $O(n)$ time.

!!! idea "Key idea"
    The machine for context-free languages is a **pushdown automaton**: an NFA plus a stack. The stack is the unbounded memory that matches $a$'s to $b$'s, or each "(" to its ")". CFLs are closed under union, concatenation and star, but **not** under intersection or complement: $\{a^nb^nc^m\} \cap \{a^mb^nc^n\} = \{a^nb^nc^n\}$, which isn't context-free.

!!! cs "Why CS cares"
    Every programming language's syntax is specified by a CFG, often written in **BNF**. Parser generators (yacc, bison, ANTLR) turn that grammar into a parser, and the parse tree becomes the abstract syntax tree the compiler works on. JSON, XML, regex syntax itself and SQL are all context-free. Ambiguity is a real bug class: the "dangling else" in `if a then if b then s else t` is the classic example.
