# The mod 8 law for stacked no-echo families (proof, 2026-12-08)

## Statement

Let p be an odd prime, k the order of 2 mod p, and L a multiple of k with L even. Put h = L/2. The
**family** is F = { n : n has exactly L bits (top bit 1), exactly h ones, and p does not divide n }.
(For p = 5 these are the base 10 no-echo numbers. For base 2p they are the base 2p ones.)

**Theorem.** The XOR of all members of F is

| p mod 8 | XOR of the family |
|---|---|
| 1 or 7 (2 is a square mod p) | 0 |
| 5 | 0101...01 = (2^L - 1)/3 |
| 3 | 1010...10 = 2(2^L - 1)/3 |

This holds for every admissible L, including the first one.

## Proof

**Step 0: rotation.** Let G be the set of all h-subsets S of Z/L (bit strings with leading zeros allowed) with
r(S) = sum of 2^i over i in S, not 0 mod p. Rotating by one place sends r to 2r (because k divides L, so 2^L = 1 mod p),
so G is closed under rotation. Bit j of XOR(F) is #{S in G : L-1 in S, j in S} mod 2 = P(j+1), where
P(d) = #{S in G : 0, d in S} mod 2 and P(0) = #{S in G : 0 in S}.

**Step 1: roots of unity in characteristic 2.** Let K = GF(2^k). It contains all p-th roots of unity, and 1/p = 1 in K.
So #{r(S) = 0} = sum over all p-th roots z of z^(forced) [y^t] prod(1 + y z^(2^i)), and P(d) is the same sum over z != 1:

  P(d) = sum over z != 1 of F_d(z),   F_d(z) = z^(1 + 2^d) [y^(h-2)] prod over i not in {0,d} of (1 + y z^(2^i)).

The roots z != 1 fall into s = (p-1)/k groups (orbits of squaring). For an orbit o, let M(y) = prod over the orbit of (1 + y z)
(coefficients in GF(2), degree k). The product over all L places is M^q with q = L/k. Write T_o(d) for the sum of F_d
over one orbit, so P(d) = sum over orbits of T_o(d).

**Step 2 (k even): T_o(d) does not depend on L.** When k is even, 2^(k/2) = -1 mod p, the orbit is closed under z -> 1/z,
and M is a palindrome. Let m = k/2.

* The middle coefficient of M is 1. Pair z with 1/z: M = y^m prod (w + t) with w = y + 1/y and t = z + 1/z. The constant
  term of w^j is binomial(j, j/2), which is even for j > 0, so the middle coefficient is prod (z + 1/z), a nonzero element
  of GF(2), hence 1. Since M^(2n) = M(y^2)^n and M^(2n+1) = M(y^2)^n M(y) mod 2, and the palindrome pairs cancel, the
  middle coefficient of every power M^n is 1.
* d not 0 mod k: with sigma = Frobenius^d, lambda = 1/(z + sigma z), kappa = lambda + sigma^(-1) lambda,
  theta(e) = Tr(kappa z^e), partial fractions give T_o(d) = [y^(h+1)] M^(q-1) U(y) with U = M * sum_i kappa_i/(1 + y z_i),
  a polynomial of degree < k. Since theta(0) = theta(1) = theta(2) = 0 and kappa(1/z) = z^2 kappa(z), the series Theta
  satisfies Theta(y) = y^2 Theta(1/y), so U is a palindrome at degree k + 2. The pairs cancel against the palindrome
  M^(q-1), leaving T_o(d) = U_(m+1) times the middle coefficient of M^(q-1), which is 1.
* d = 0 mod k, d != 0: T_o = [y^(h-2)] M^(q-2) (M')^2, and the same palindrome argument leaves a fixed coefficient.
* d = 0: T_o = [y^(h-1)] M^(q-1) M', leaving [y^(m-1)] M' = m mod 2.

**Step 3 (k even): the value is (m + d) mod 2.** Since T_o(d) does not depend on q, take q = 2^(ek), a power of 2 with
q = 1 mod p. Then M^q = M(y^q) is sparse, z^q = z, and the sum collapses to

  T_o(d) = Tr( (z w + sigma(z w)) / (z + sigma z) ),   w = H(z),  H(x) = sum over j < m of m_j x^(m-j).

Because M(y) = y^m (1 + H(y) + H(1/y)) and M(z) = 0, w satisfies tau(w) = w + 1 where tau = Frobenius^m (tau z = 1/z).
Write the trace argument as w + (w + sigma w) gamma with gamma = sigma z/(z + sigma z). Then:

* Tr(w) = Tr over GF(2^m) of (w + tau w) = Tr over GF(2^m) of 1 = m mod 2.
* tau(gamma) = gamma + 1, so eta = gamma + sigma^(-1) gamma is fixed by tau and Tr(w eta) = Tr over GF(2^m) of eta.
* Tr over GF(2^m) of eta = (sum of gamma_i over a window of m consecutive Frobenius images) + (the same window shifted by d).
  Moving a window one step changes its sum by gamma_(i+m) + gamma_i = 1, so the two windows differ by d mod 2.

So T_o(d) = (m + d) mod 2. The cases d = 0 and d = 0 mod k give m directly (for d = 0 mod k, with q = 2^(ek) the sum is Tr(w)).

**Step 4: count the orbits.** For k even, P(d) = s (m + d) mod 2. By Euler's criterion, (2/p) = 2^((p-1)/2) = 2^(ks/2),
which is 1 when s is even and (-1)^s when s is odd. So:

* 2 a square mod p: s even, P = 0, XOR = 0.
* 2 not a square: s odd, so k has the same power of 2 as p - 1. If p = 5 mod 8 then m is even and bit j of the XOR is
  (j + 1) mod 2: the even places, (2^L - 1)/3. If p = 3 mod 8 then m is odd and bit j is j mod 2: the odd places, 2(2^L - 1)/3.

**Step 5 (k odd).** Then -1 is not a power of 2 mod p, so k divides (p-1)/2, 2 is a square, and q is even. The orbit o' of 1/z
has M_o'(y) = y^k M_o(1/y). The same Theta identity now reads y^2 Theta_o(1/y) = Theta_o'(y) + y (because theta(1) = Tr(1) = k = 1),
and reversing the polynomial gives T_o + T_o' = middle coefficient of M_o^q. For even q that coefficient is 0
(M^(2n) = M(y^2)^n, and an odd middle degree leaves nothing). The cases d = 0 and d = 0 mod k reverse the same way. So orbits cancel
in mirror pairs and XOR = 0. QED.

## Checks (scripts in this folder)

* closedT.py: Step 3's closed formula equals the direct per-orbit value for every orbit of p = 5, 13, 11, 17, 43, 19, 29, 41, 109.
* edges.py: per-orbit value (m + d) mod 2 for every d, including d = 0 and same-class d, q = 1, 2, 3; mirror orbits equal for
  k odd (p = 7, 31, 73, 23); brute-force XOR of whole families at the first and second lengths for 9 primes.
* ../noecho_stack_proof.py: the law on 30 primes up to 400 bits.

Not checked against the literature. The ingredients (Gauss's characteristic 2 root of unity filter, Euler's criterion,
quadratic character of 2) are classical; the statement about XOR of balanced binary strings was not found.
