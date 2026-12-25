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

!!! warning "Common trap"
    The syndrome gives the error's **position**, not the corrected value. Flip that bit. And the code's *rate* is $4/7$: you pay 75% overhead for single-error correction. Longer Hamming codes such as $(15, 11)$ and $(31, 26)$ are more efficient.

!!! cs "Why CS cares"
    ECC RAM in servers uses extended Hamming codes (SECDED) to fix single-bit memory errors on the fly. QR codes, CDs, DVDs and deep-space probes use the stronger Reed–Solomon codes, and 5G and Wi-Fi use LDPC codes. RAID-5 storage uses parity to rebuild a failed disk. Error correction is why digital data survives an analogue, noisy world.
