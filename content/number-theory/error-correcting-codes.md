---
title: Error-correcting codes
summary: Parity, Hamming distance and the Hamming (7,4) code.
visualiser: hamming
quiz: true
---

## Noise happens

Bits get flipped by cosmic rays in RAM, scratches on discs, and interference on Wi-Fi or deep-space links. **Error-detecting** codes notice that something went wrong. **Error-correcting** codes also work out *what* was sent. Both work by adding carefully chosen redundant bits.

## Parity: detect one error

Append a bit that makes the number of 1s even: $1011 \to 1011\mathbf{1}$. If a single bit flips, the count becomes odd and the receiver knows there's an error. It can't tell *which* bit flipped, though, and two flips cancel out unnoticed.

## Hamming distance

The **Hamming distance** $d(x, y)$ between two bit strings is the number of positions where they differ. For example, $d(10110, 11100) = 2$. The **minimum distance** $d_{\min}$ of a code is the smallest distance between any two different codewords.

!!! idea "Key idea"
    A code with minimum distance $d_{\min}$ can **detect** up to $d_{\min} - 1$ errors and **correct** up to $\left\lfloor\frac{d_{\min}-1}{2}\right\rfloor$.
    Picture each codeword with a ball of radius $t$ around it. If the balls don't overlap, every received word with at most $t$ errors is still closest to the codeword that was sent.

Parity bits give $d_{\min} = 2$: they detect 1 error and correct none. To correct a single error you need $d_{\min} \ge 3$.

## The Hamming (7,4) code

Hamming's idea (1950) was to send 4 data bits with 3 parity bits, each parity bit checking a *different overlapping group*:

| Parity bit | Checks positions |
|---|---|
| $p_1$ (pos 1) | 1, 3, 5, 7 |
| $p_2$ (pos 2) | 2, 3, 6, 7 |
| $p_4$ (pos 4) | 4, 5, 6, 7 |

The data goes in positions 3, 5, 6 and 7. Each parity bit is set so that its group has even parity. The interactive draws the three groups as **circles**: every position sits in a different combination of circles.

<div class="example" markdown="1">
#### Encode $1011$

1. The data bits go in positions 3, 5, 6, 7: $d = (1, 0, 1, 1)$.
2. $p_1 = 1 \oplus 0 \oplus 1 = 0$, covering positions 3, 5, 7.
3. $p_2 = 1 \oplus 1 \oplus 1 = 1$, covering 3, 6, 7. $p_4 = 0 \oplus 1 \oplus 1 = 0$, covering 5, 6, 7.
4. The codeword (positions 1–7) is $0\,1\,1\,0\,0\,1\,1$. This is the interactive's starting state.
</div>

## Decoding with the syndrome

At the receiver, recheck each circle. The circles with odd parity identify the error. Write the failing checks as a binary number $s_4 s_2 s_1$: that number, the **syndrome**, *is the position of the flipped bit*. A syndrome of $0$ means no error.

<div class="example" markdown="1">
#### Received $0\,1\,1\,0\,1\,1\,1$

1. Circle 1 (positions 1, 3, 5, 7): $0 + 1 + 1 + 1 = 3$, odd, so $s_1 = 1$.
2. Circle 2 (positions 2, 3, 6, 7): $1 + 1 + 1 + 1 = 4$, even, so $s_2 = 0$.
3. Circle 4 (positions 4, 5, 6, 7): $0 + 1 + 1 + 1 = 3$, odd, so $s_4 = 1$.
4. The syndrome is $101_2 = 5$, so flip bit 5 back. The data is $1011$ again.
</div>

Flip *two* bits in the interactive and watch it go wrong. The syndrome points at a third, innocent bit, so the decoder "corrects" to the wrong codeword. Hamming(7,4) has $d_{\min} = 3$: it corrects one error, and detects two errors only if it doesn't also try to correct.

## Linear codes: the matrix view

Work with bits as numbers mod $2$, where $1 + 1 = 0$ and addition is XOR. The words of length $n$ form a [vector space](/linear-algebra/span-independence) over this two-element field, written $\mathbb F_2^n$. A **linear code** is a subspace: the sum of two codewords is a codeword. Hamming(7,4) is one, and so is any code built from parity checks.

A linear code with $k$ data bits and length $n$ is called an $[n, k]$ code. It has two matrix descriptions:

- A **generator matrix** $G$ ($k \times n$), whose rows are a basis of the code. Encoding is a matrix product: $\mathbf c = \mathbf d\,G$.
- A **parity-check matrix** $H$ ($(n - k) \times n$), whose rows are the parity checks. The codewords are exactly the solutions of $H\mathbf c^{\mathsf T} = \mathbf 0$, the null space of $H$.

If $\mathbf r = \mathbf c + \mathbf e$, with an error pattern $\mathbf e$, then the **syndrome** is

$$\mathbf s = H\mathbf r^{\mathsf T} = H\mathbf c^{\mathsf T} + H\mathbf e^{\mathsf T} = H\mathbf e^{\mathsf T}.$$

It depends only on the error, not on what was sent. A single error in position $i$ gives column $i$ of $H$. For Hamming(7,4), column $i$ of $H$ is $i$ written in binary, which is exactly why the syndrome spells out the position. Switch the interactive to **Matrices** to see both products.

$$H = \begin{pmatrix} 0&0&0&1&1&1&1 \\ 0&1&1&0&0&1&1 \\ 1&0&1&0&1&0&1 \end{pmatrix} \qquad \text{(rows: the 4s, 2s and 1s bits of the column number)}$$

!!! idea "Key idea"
    For a linear code, the minimum distance equals the smallest **weight** (number of $1$s) of a nonzero codeword, since $d(\mathbf a, \mathbf b) = \operatorname{wt}(\mathbf a + \mathbf b)$ and $\mathbf a + \mathbf b$ is a codeword. It's also the fewest columns of $H$ that add to zero. Hamming's columns are distinct and nonzero, so no one or two of them sum to $\mathbf 0$, but three can ($1 + 2 + 3$ in binary). So $d_{\min} = 3$. With $r$ check bits, using all $2^r - 1$ nonzero columns gives the Hamming $[2^r - 1,\ 2^r - 1 - r]$ code.

<div class="example" markdown="1">
#### Encode with $G$, check with $H$

1. The rows of $G$ are the codewords for the data $1000$, $0100$, $0010$, $0001$:
   $$G = \begin{pmatrix} 1&1&1&0&0&0&0 \\ 1&0&0&1&1&0&0 \\ 0&1&0&1&0&1&0 \\ 1&1&0&1&0&0&1 \end{pmatrix}.$$
2. For $\mathbf d = 1011$, $\mathbf c = \mathbf dG$ is the XOR of rows 1, 3 and 4: $1110000 \oplus 0101010 \oplus 1101001 = 0110011$, matching the encoding above.
3. Corrupt bit 6: $\mathbf r = 0110001$. Then $H\mathbf r^{\mathsf T}$ adds the columns at the $1$s of $\mathbf r$ (positions $2, 3, 7$): $010 \oplus 011 \oplus 111 = 110$, which is column $6$.
</div>

!!! warning "Common trap"
    The syndrome gives the error's **position**, not the corrected value. Flip that bit. And the code's *rate* is $4/7$: you pay 75% overhead for single-error correction. Longer Hamming codes such as $(15, 11)$ and $(31, 26)$ are more efficient.

!!! cs "Why CS cares"
    ECC RAM in servers uses extended Hamming codes (SECDED) to fix single-bit memory errors on the fly. QR codes, CDs, DVDs and deep-space probes use the stronger Reed–Solomon codes, and 5G and Wi-Fi use LDPC codes. RAID-5 storage uses parity to rebuild a failed disk. Error correction is why digital data survives an analogue, noisy world.
