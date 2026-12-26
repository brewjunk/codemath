---
title: Floating-point error
summary: 'Machine epsilon, rounding, cancellation and conditioning.'
visualiser: floatbits
quiz: true
---

## How a double is stored

Computers store real numbers in **floating point**: scientific notation in base 2. An IEEE 754 **double** uses 64 bits:

| Field | Bits | Meaning |
|---|---|---|
| sign $s$ | 1 | $0$ for positive, $1$ for negative |
| exponent $e$ | 11 | stored with a **bias** of $1023$, so $e = 1023$ means $2^0$ |
| fraction $f$ | 52 | the bits after the binary point |

For a **normal** number, $1 \le e \le 2046$, and the value is

$$(-1)^s \times (1.f)_2 \times 2^{\,e - 1023}.$$

The leading $1$ isn't stored (it's the "hidden bit"), so the significand really has $53$ bits. The exponent field $e = 0$ is used for $\pm 0$ and **subnormals** ($0.f \times 2^{-1022}$, which fill the gap near zero), and $e = 2047$ for $\pm\infty$ and NaN. Normal doubles range from about $2.2 \times 10^{-308}$ to $1.8 \times 10^{308}$ (subnormals reach down to about $4.9 \times 10^{-324}$), with $15$ to $17$ significant decimal digits.

<div class="example" markdown="1">
#### Encoding $-6.25$

1. In binary, $6.25 = 110.01_2 = 1.1001_2 \times 2^2$.
2. The sign is $1$ (negative). The exponent field is $2 + 1023 = 1025 = 10000000001_2$. The fraction is $1001$ followed by $48$ zeros.
3. All together, the bits are `1 10000000001 1001000…0`: in hex, `C019000000000000`. Type $-6.25$ into the interactive to see them.
</div>

## Rounding and machine epsilon

Most reals, $0.1$ included, have infinite binary expansions, so they get **rounded** to the nearest double. **Machine epsilon** is the gap between $1$ and the next double:

$$\varepsilon = 2^{-52} \approx 2.22 \times 10^{-16}.$$

Rounding to nearest gives the fundamental model: every basic operation $\circ \in \{+, -, \times, \div, \sqrt{\ }\}$ is computed **exactly and then rounded**:

$$\operatorname{fl}(x \circ y) = (x \circ y)(1 + \delta), \qquad |\delta| \le u = \tfrac{\varepsilon}{2} = 2^{-53},$$

provided the result neither overflows nor lands in the subnormal range.

So every operation has a tiny **relative** error. Absolute spacing grows with magnitude: the gap between neighbouring doubles near $x$ is about $\varepsilon|x|$. Between $2^{53}$ and $2^{54}$ the gap is $2$, so $2^{53} + 1$ can't be stored: it rounds back to $2^{53}$.

!!! warning "Common trap"
    $0.1 + 0.2 \ne 0.3$ in floating point. The stored $0.1$ is really $0.1000000000000000055\ldots$, and the sum rounds to $0.30000000000000004$. Never test floats with `==`. Compare with a tolerance, such as $|a - b| \le 10^{-9}\max(|a|, |b|)$, or use integers (count cents, not dollars) or decimal or rational types when exactness matters.

## Absolute and relative error

If $\hat{x}$ approximates $x$, the **absolute error** is $|\hat{x} - x|$ and the **relative error** is $|\hat{x} - x| / |x|$. A relative error near $10^{-k}$ means roughly $k$ correct significant digits.

## Catastrophic cancellation

Subtracting two **nearly equal** numbers keeps their absolute error but wipes out their leading digits, so the **relative** error explodes. If $x$ and $y$ agree in their first $k$ digits, about $k$ digits of accuracy are lost.

<div class="example" markdown="1">
#### A quadratic that goes wrong

1. Solve $x^2 - 10^8x + 1 = 0$. The roots are about $10^8$ and $10^{-8}$.
2. The textbook formula for the small root is $\dfrac{10^8 - \sqrt{10^{16} - 4}}{2}$. But $\sqrt{10^{16} - 4}$ agrees with $10^8$ to about $16$ digits, so the subtraction cancels almost everything. In doubles it gives $7.45 \times 10^{-9}$: **25% wrong**.
3. Fix it without subtracting. The product of the roots is $c/a = 1$, so compute the big root $x_1 \approx 10^8$ safely (it's a sum, with no cancellation), then $x_2 = 1/x_1 = 10^{-8}$, accurate to full precision.
4. The same idea works generally: rewrite to avoid the subtraction. For example, $1 - \cos x = 2\sin^2(x/2)$, and $\sqrt{x+1} - \sqrt{x} = 1/(\sqrt{x+1} + \sqrt{x})$. See the interactive's **Cancellation** mode.
</div>

**Finite differences** show the trade-off clearly. The forward difference $\frac{f(x+h) - f(x)}{h}$ has truncation error about $\frac{h}{2}|f''|$, which falls as $h$ shrinks. But the subtraction has rounding error about $\varepsilon|f|/h$, which grows. The total is smallest near $h \approx \sqrt{\varepsilon} \approx 10^{-8}$, where you get only about $8$ correct digits. The **Finite differences** mode plots the V shape.

## Conditioning and stability

These are two separate questions.

- **Conditioning** is a property of the *problem*: how much does the answer change when the input changes slightly? The **relative condition number** of $f$ at $x$ is

$$\kappa(x) = \left|\frac{x\,f'(x)}{f(x)}\right|,$$

the factor by which relative input error is amplified. For $\sqrt{x}$, $\kappa = \tfrac12$: well conditioned. For $x - 1$ near $x = 1$, $\kappa = |x/(x-1)|$ is huge: ill conditioned. That's cancellation again. For linear systems, $\kappa(A) = \|A\|\|A^{-1}\|$ plays the same role. In the usual 2-norm it is $\sigma_1/\sigma_n$, the ratio of the largest and smallest singular values (see [SVD & PCA](/linear-algebra/svd-pca)).

- **Stability** is a property of the *algorithm*: does it add no more error than the problem's conditioning forces? The textbook quadratic formula is unstable for the small root; the rewritten one is stable.

!!! idea "Key idea"
    Expect to lose about $\log_{10}\kappa$ digits even with a perfect algorithm. A well-conditioned problem with a stable algorithm gives about $16 - \log_{10}\kappa$ correct digits in double precision. If you get far fewer, look for a subtraction of nearly equal numbers.

!!! cs "Why CS cares"
    Floating point is everywhere: graphics, physics engines, machine learning, finance, scientific computing. Real bugs follow from ignoring it. The Patriot missile's clock drifted because $0.1$ isn't exact in binary. Summing many small numbers into a big one loses them, which is why `math.fsum` and Kahan summation exist. Machine learning trains in 16-bit floats ($\varepsilon = 2^{-10}$ for half precision, or $2^{-7}$ for bfloat16) and scales the losses to avoid **underflow**. And `-0`, `NaN != NaN` and $\infty$ all behave exactly as the IEEE standard says.
