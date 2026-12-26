## Divisibility & GCD

[Lesson →](/number-theory/divisibility-gcd)

| | |
|---|---|
| Division algorithm | $a = qb + r$, $\;0 \le r < b$ (for $b > 0$) |
| Euclid | $\gcd(a, b) = \gcd(b, a \bmod b)$, $\;\gcd(a, 0) = \lvert a\rvert$ |
| Bézout | $\gcd(a, b) = ax + by$ for some integers $x, y$ (extended Euclid) |
| LCM | $\operatorname{lcm}(a, b) = \frac{ab}{\gcd(a, b)}$ |
| Number of divisors | $n = \prod p_i^{e_i} \Rightarrow \tau(n) = \prod (e_i + 1)$ |

## Modular arithmetic

[Lesson →](/number-theory/modular-arithmetic)

| | |
|---|---|
| Congruence | $a \equiv b \pmod n \iff n \mid a - b$ |
| Inverse | $a^{-1} \bmod n$ exists $\iff \gcd(a, n) = 1$ |
| Fermat's little theorem | $p$ prime, $p \nmid a \Rightarrow a^{p-1} \equiv 1 \pmod p$ |
| Euler | $\gcd(a, n) = 1 \Rightarrow a^{\varphi(n)} \equiv 1 \pmod n$ |
| Totient | $\varphi(p) = p - 1$, $\;\varphi(pq) = (p-1)(q-1)$ for primes $p \ne q$, $\;\varphi(p^k) = p^k - p^{k-1}$ |
| Linear congruence | $ax \equiv b \pmod n$ is solvable iff $\gcd(a, n) \mid b$ |

## Chinese remainder theorem

[Lesson →](/number-theory/chinese-remainder)

| | |
|---|---|
| Statement | $m_i$ pairwise coprime $\Rightarrow$ $x \equiv a_i \pmod{m_i}$ has a unique solution mod $M = \prod m_i$ |
| Construction | $x \equiv \sum a_iM_iy_i$, with $M_i = M/m_i$ and $y_i = M_i^{-1} \bmod m_i$ |
| Non-coprime moduli | solvable iff $a_1 \equiv a_2 \pmod{\gcd(m_1, m_2)}$; unique mod the lcm |

## Primes & primality testing

[Lesson →](/number-theory/primality)

| | |
|---|---|
| Trial division | test divisors up to $\sqrt n$ |
| Prime number theorem | $\pi(n) \sim n/\ln n$ |
| Fermat test | $a^{n-1} \not\equiv 1 \pmod n \Rightarrow n$ composite |
| Miller–Rabin | $n - 1 = 2^sd$; $n$ an odd prime, $1 \le a \le n - 1$ $\Rightarrow a^d \equiv 1$ or $a^{2^rd} \equiv -1$ for some $r < s$ |
| Error | $\le 4^{-k}$ after $k$ random rounds |

## Classical ciphers

[Lesson →](/number-theory/classical-ciphers)

| | |
|---|---|
| Caesar | $E(x) = x + k \bmod 26$ |
| Affine | $E(x) = ax + b \bmod 26$, with $\gcd(a, 26) = 1$; $\;D(y) = a^{-1}(y - b)$ |
| Vigenère | shift letter $i$ by key letter $i \bmod \lvert k\rvert$ |

## Diffie–Hellman & discrete logs

[Lesson →](/number-theory/diffie-hellman)

| | |
|---|---|
| Exchange | $A = g^a$, $\;B = g^b$, $\;K = B^a = A^b = g^{ab} \pmod p$ |
| Discrete log | given $g^x \bmod p$, find $x$: believed hard |
| Order | the smallest $k \ge 1$ with $g^k \equiv 1$ (for $p \nmid g$); it divides $p - 1$ |
| Primitive root | order $= p - 1$ |

## RSA

[Lesson →](/number-theory/rsa)

| | |
|---|---|
| Keys | $n = pq$, $\;\gcd(e, \varphi(n)) = 1$, $\;d = e^{-1} \bmod \varphi(n)$ |
| Encrypt / decrypt | $c = m^e \bmod n$, $\;m = c^d \bmod n$ |
| Signatures | $s = m^d$, verify $s^e \equiv m$ |

## Error-correcting codes

[Lesson →](/number-theory/error-correcting-codes)

| | |
|---|---|
| Minimum distance $d_{\min}$ | detects $d_{\min} - 1$ errors; corrects $\lfloor (d_{\min}-1)/2 \rfloor$ |
| Hamming(7,4) | 4 data bits, 3 parity bits, $d_{\min} = 3$; the syndrome gives the error position |
| Parity bit | detects any odd number of errors |
| Linear $[n, k]$ code | encode $\mathbf c = \mathbf dG$; codewords satisfy $H\mathbf c^{\mathsf T} = \mathbf 0$ |
| Syndrome | $\mathbf s = H\mathbf r^{\mathsf T} = H\mathbf e^{\mathsf T}$; one error in position $i$ gives column $i$ of $H$ |
| Linear $d_{\min}$ | smallest weight of a nonzero codeword |
| Hamming family | $[2^r - 1,\ 2^r - 1 - r]$, $d_{\min} = 3$ ($r \ge 2$) |
