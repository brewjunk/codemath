---
title: Arithmetic & fractions
summary: Negatives, order of operations, fractions, percentages and scientific notation.
visualiser: fractions
quiz: true
---

## Negative numbers

Think of the number line. Adding moves right and subtracting moves left. Subtracting a negative is adding: $5 - (-3) = 5 + 3 = 8$.

For multiplying and dividing, the signs follow one rule: **same signs give a positive, different signs give a negative**.

$$(-4)\times(-3) = 12, \qquad (-12)\div 4 = -3, \qquad (-2)^2 = 4, \qquad -2^2 = -4.$$

The last two differ because the power binds tighter than the minus sign: $-2^2$ means $-(2^2)$.

## Order of operations

When an expression has several operations, do them in this order:

1. **B**rackets, innermost first.
2. **I**ndices: powers and roots.
3. **D**ivision and **M**ultiplication, left to right.
4. **A**ddition and **S**ubtraction, left to right.

This is BIDMAS, also called PEMDAS. Division and multiplication have *equal* rank, so $12 \div 3 \times 2 = 4 \times 2 = 8$, not $12 \div 6$. Addition and subtraction work the same way.

The **Order of operations** mode in the interactive evaluates an expression one step at a time, always choosing the operation this rule says comes next.

<div class="example" markdown="1">
#### Evaluate $20 - 3\times(4-1)^2 \div 9$

1. Brackets: $4 - 1 = 3$, giving $20 - 3\times 3^2\div 9$.
2. Indices: $3^2 = 9$, giving $20 - 3\times 9\div 9$.
3. Multiply and divide, left to right: $3\times 9 = 27$, then $27\div 9 = 3$.
4. Subtract: $20 - 3 = 17$.
</div>

## Fractions

A fraction $\frac ab$ means $a$ parts of size $\frac1b$. The bottom number, $b$, is the **denominator**: how many equal parts one whole is cut into. The top number, $a$, is the **numerator**: how many of those parts you take.

**Simplify** by dividing the top and bottom by a common factor: $\frac{18}{24} = \frac{3}{4}$, dividing both by $6$. A fraction is in **lowest terms** when the top and bottom share no factor except $1$.

**To add or subtract,** first cut both fractions into parts of the same size, called a common denominator:

$$\frac ab + \frac cd = \frac{ad}{bd} + \frac{bc}{bd} = \frac{ad + bc}{bd}.$$

Any common multiple of $b$ and $d$ works. The *least* common multiple keeps the numbers small: $\frac16 + \frac14 = \frac2{12} + \frac3{12} = \frac5{12}$.

**To multiply,** multiply the tops and multiply the bottoms. **To divide,** multiply by the reciprocal (flip the second fraction):

$$\frac ab\times\frac cd = \frac{ac}{bd}, \qquad \frac ab \div \frac cd = \frac ab\times\frac dc = \frac{ad}{bc}.$$

Pick an operation in the interactive. For $+$ and $-$ the bars are recut into equal parts. For $\times$ the area model shows that $\frac23$ of $\frac34$ is $\frac6{12}$. For $\div$ it counts how many copies of the second fraction fit in the first.

<div class="example" markdown="1">
#### Compute $\frac23 \div \frac49 - \frac56$

1. Divide first, by flipping and multiplying: $\frac23\times\frac94 = \frac{18}{12} = \frac32$.
2. Use the common denominator $6$: $\frac32 = \frac96$.
3. Subtract: $\frac96 - \frac56 = \frac46 = \frac23$.
</div>

!!! warning "Common trap"
    $\frac ab + \frac cd$ is **not** $\frac{a+c}{b+d}$. Check with $\frac12 + \frac12$: the wrong rule gives $\frac24 = \frac12$, but the answer is $1$.

## Decimals, percentages and ratio

A **percentage** is a fraction with denominator $100$: $35\% = \frac{35}{100} = 0.35$.

To **increase** a quantity by $r\%$, multiply by $1 + \frac r{100}$. To **decrease** it, multiply by $1 - \frac r{100}$. Several changes in a row multiply, so a $10\%$ rise followed by a $10\%$ fall is $\times 1.1 \times 0.9 = \times 0.99$: a $1\%$ fall overall.

A **ratio** $a : b$ splits a total into $a + b$ equal shares. To split 60 dollars in the ratio $2 : 3$, cut it into $5$ shares of $12$ dollars each: the parts are $24$ and $36$ dollars.

## Scientific notation

Very large and very small numbers are written as $m\times 10^k$, with $1 \le |m| < 10$ and $k$ a whole number:

$$299\,792\,458 \approx 3.00\times10^{8}, \qquad 0.000\,004\,7 = 4.7\times 10^{-6}.$$

To multiply, multiply the $m$ parts and add the powers: $(3\times10^8)(2\times10^{-3}) = 6\times10^{5}$. If the new $m$ is $10$ or more, shift it back: $5\times10^3 \times 4\times10^2 = 20\times10^5 = 2\times10^6$.

!!! cs "Why CS cares"
    Programming languages apply the same order of operations, though they differ on some cases. In Python, `-2**2` is `-4`, `7 // 2` is floor division (`3`, and `-7 // 2` is `-4`), and `7 / 2` is `3.5`. Floating-point literals use scientific notation directly: `6.02e23` means $6.02\times10^{23}$. Floats can't store most decimals exactly, which is why `0.1 + 0.2` prints `0.30000000000000004`. Exact fraction arithmetic is what Python's `fractions.Fraction` does.
