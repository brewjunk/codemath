---
title: Number systems
summary: Binary, hexadecimal, two's complement and floating point.
visualiser: bases
quiz: true
---

## Place value in any base

In base $b$, each digit is worth a power of $b$. Decimal $345$ means $3\cdot10^2 + 4\cdot10 + 5$. Binary (base 2) uses the digits 0 and 1:

$$(101101)_2 = 1\cdot2^5 + 0\cdot2^4 + 1\cdot2^3 + 1\cdot2^2 + 0\cdot2 + 1 = 32 + 8 + 4 + 1 = 45.$$

Computers use binary because a wire is either on or off. **Hexadecimal** (base 16, digits $0$–$9$ then A–F for 10–15) is a compact way to write binary: each hex digit is exactly 4 bits, so `0x2D` $= 0010\,1101_2 = 45$. Flip bits in the interactive and watch all the representations update.

## Converting to binary

Divide by 2 repeatedly. The remainders, read from bottom to top, are the bits.

<div class="example" markdown="1">
#### $45$ to binary

1. $45 = 2\cdot22 + \mathbf1$, $22 = 2\cdot11 + \mathbf0$, $11 = 2\cdot5 + \mathbf1$.
2. $5 = 2\cdot2 + \mathbf1$, $2 = 2\cdot1 + \mathbf0$, $1 = 2\cdot0 + \mathbf1$.
3. Read the remainders upwards: $101101_2$.
4. Group into fours from the right: $0010\;1101_2$, which is `0x2D`.
</div>

An $n$-bit unsigned integer holds $0$ to $2^n - 1$: 255 for 8 bits, 65,535 for 16 bits, about $4.3\times10^9$ for 32 bits.

## Negative numbers: two's complement

**Two's complement** gives the top bit a *negative* weight: in 8 bits, it's worth $-2^7 = -128$ instead of $+128$. So the range is $-128$ to $127$, and

$$\texttt{11111111} = -128 + 127 = -1.$$

!!! idea "Key idea"
    To negate in two's complement, **flip every bit, then add 1**. Addition then works exactly as for unsigned numbers, so the hardware needs one adder for both. That's why every modern CPU uses it.

<div class="example" markdown="1">
#### $-45$ in 8 bits

1. $+45 = 00101101$.
2. Flip the bits: $11010010$.
3. Add 1: $11010011$.
4. Check: $-128 + 64 + 16 + 2 + 1 = -45$. ✓
</div>

**Overflow:** $127 + 1$ in 8-bit signed arithmetic wraps round to $-128$. Arithmetic on $n$ bits is really arithmetic mod $2^n$: only the remainder on division by $2^n$ is kept, like a clock that wraps round. Press **+1** at 127 in the interactive.

## Floating point (IEEE 754)

Real numbers are stored in scientific notation, in binary:

$$x = (-1)^{s}\times 1.m_2 \times 2^{e - 127}$$

for 32-bit `float`: 1 sign bit, 8 exponent bits (stored with a bias of 127) and 23 mantissa bits. 64-bit `double` uses 11 exponent bits and 52 mantissa bits.

- The leading `1.` is implicit, which buys one free bit of precision.
- An exponent field of all zeros gives **zero** and the *subnormal* numbers. All ones gives **±∞** and **NaN**.
- Precision is relative: about 7 significant decimal digits for `float` and 16 for `double`.

<div class="example" markdown="1">
#### Encode $-6.25$ as a 32-bit float

1. Sign: the number is negative, so $s = 1$.
2. Binary: $6.25 = 4 + 2 + \tfrac14 = 110.01_2$.
3. Normalise to $1.m \times 2^{p}$: $110.01_2 = 1.1001_2 \times 2^{2}$.
4. Exponent field: $p + 127 = 129 = 10000001_2$.
5. Mantissa field: the bits after the point, padded to 23: $1001\,0000\ldots0$.
6. Together: `1 10000001 10010000000000000000000`, which is `0xC0C80000`.
7. Decode to check: $(-1)^1 \times 1.1001_2 \times 2^{129 - 127} = -1.5625 \times 4 = -6.25$. ✓
</div>

By contrast, $0.1 = 0.000110011\ldots_2$ repeats forever in binary, so a float can only store the nearest $24$-bit approximation.

!!! warning "Common trap"
    $0.1$ has no finite binary expansion (just as $\frac13$ has none in decimal), so `0.1 + 0.2 == 0.3` is **false** in almost every language. Compare floats with a tolerance, `abs(a - b) < 1e-9`, and never use floats for money.

!!! cs "Why CS cares"
    Bit patterns are the raw material of computing: masks, flags, permissions (`chmod 755` is octal), colours (`#FF8800`), IP addresses and hashes. Integer overflow has caused real disasters (the Ariane 5 rocket, the Year 2038 problem), and floating-point rounding is why numerical code needs care. Understanding representation explains bugs that otherwise look like magic.
