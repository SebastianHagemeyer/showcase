"""Why the no-echo stacks come out the way they do (follow-up to noecho_stack.py, 2026-12-08).
Untracked research script; prints every check.  Usage: python tools/noecho_stack_proof.py   (a few minutes)

THE LINK.  Over GF(16) the 5th roots of unity exist (2 has order 4 by 5), and 1/5 = 1 in characteristic 2, so
   #(L-bit, weight L/2, not a multiple of 5, given bits forced) mod 2 = Tr_{GF16/GF2}( zeta^s [y^t] prod(1 + y zeta^(2^pos)) ).
The four classes of places (pos mod 4) carry zeta, zeta^2, zeta^4, zeta^8: one Frobenius orbit, whose product is
   Phi(y) = 1 + y + y^2 + y^3 + y^4.
So every bit of every stack is a fixed GF(2) sum of a few middle coefficients of Phi(y)^(q-2) mod 2  (L = 4q).
Write a_k(n) = coefficient of y^(2n+k) in Phi^n, mod 2 (a_k = a_-k).  Symmetry cancels all but a_0, a_2, a_3:
   odd members:  top 1 | classes 0,3 = 1 + a3 | classes 1,2 = 1 + a2 + a3      (n = q - 2)
   whole family: top 0 | classes 0,2 = a0 = 1 | classes 1,3 = 0   ->  (2^L - 1)/3, now PROVED for every L.
Mod 2, Phi^(2n) = Phi^n(y^2) and Phi^(2n+1) = Phi^n(y^2) Phi(y), giving the 4-state machine
   a1(2n) = 0, a2(2n) = a1(n), a3(2n) = 0;   a1(2n+1) = a1(n)+1, a2(2n+1) = a2(n)+a1(n)+1, a3(2n+1) = a2(n)+a1(n).
Hence a1(m) = (trailing 1s of m) mod 2, a0 = 1 always, a2*a3 = 0 always (so 0110 never appears), and
   ODD-HALF THEOREM: 9s  iff  coefficient of y^(2q-2) in (1+y+y^2+y^3+y^4)^(q-2) is odd;
                     otherwise all 1s when q is even, 1null1 when q is odd.
The halving rule follows (proof in the notes printed below) and is checked here far past the page's 2,000 bits.
Shares over all q (exact, from the machine's stationary chances 2/5, 4/15, 2/15, 1/5): 9s 7/15, all 1s 1/3, 1null1 1/5.

OTHER BASES (base 2p, block length a multiple of 2's order by p, half ones, not a multiple of p):
   whole family stacks to 0 when 2 is a square by p (p = 1, 7 by 8), to 0101..01 when p = 5 by 8, to 1010..10 when
   p = 3 by 8.  That is the quadratic character of 2 (second supplement to quadratic reciprocity). Checked, NOT proved.
   Base 6 odd half: null1null iff q = L/2 is odd and q - 1 ends in an odd number of 0s, else nothing (proved the same
   way with (1+y+y^2)^n: the same a1 function).
"""
import numpy as np
from functools import lru_cache
from fractions import Fraction

# ---------- GF(16) ----------
def gmul(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        b >>= 1; a <<= 1
        if a & 16: a ^= 0b10011
    return r
def gpow(a, e):
    r = 1
    for _ in range(e): r = gmul(r, a)
    return r
ZETA = gpow(2, 3)
def tr(a):
    s, x = 0, a
    for _ in range(4): s ^= x; x = gmul(x, x)
    return s
def pmul(p, r):
    out = [0] * (len(p) + len(r) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(r): out[i + j] ^= gmul(a, b)
    return out
def clmul(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        b >>= 1; a <<= 1
    return r
def clpow(base, e):
    r = 1
    while e:
        if e & 1: r = clmul(r, base)
        base = clmul(base, base); e >>= 1
    return r
def S(q, F):
    c = [0] * 4; s = 0
    for p in F: c[p % 4] += 1; s += pow(2, p, 5)
    g = [1]
    for r in range(4):
        z = gpow(ZETA, pow(2, r, 5))
        for _ in range(2 - c[r]): g = pmul(g, [1, z])
    zs = gpow(ZETA, s % 5); P = clpow(0b11111, q - 2); tot = 0
    for j, gj in enumerate(g):
        d = 2 * q - len(F) - j
        if d >= 0 and (P >> d) & 1: tot ^= tr(gmul(zs, gj))
    return tot
def par(L, p, force):
    h = L // 2
    dp = np.zeros((h + 2, p), np.uint8); dp[1, pow(2, L - 1, p)] = 1
    for pos in range(L - 2, -1, -1):
        w = pow(2, pos, p); want = force.get(pos)
        nd = np.zeros_like(dp)
        if want != 1: nd ^= dp
        if want != 0: nd[1:] ^= np.roll(dp, w, axis=1)[:-1]
        dp = nd
    return int(dp[h, 1:].sum() & 1)

print("1. Trace formula vs direct count, q = 2..79, ten forced-bit patterns each")
bad = 0
for q in range(2, 80):
    L = 4 * q
    for force in ({}, {0: 1}, {0: 1, 1: 1}, {0: 1, 2: 1}, {0: 1, 3: 1}, {0: 1, 4: 1}, {1: 1}, {2: 1}, {3: 1}, {4: 1}):
        bad += par(L, 5, force) != S(q, [L - 1] + list(force))
print("   mismatches:", bad)

@lru_cache(None)
def A(m):
    if m == 0: return (0, 0, 0)
    a1, a2, a3 = A(m // 2)
    return (0, a1, 0) if m % 2 == 0 else (a1 ^ 1, a2 ^ a1 ^ 1, a2 ^ a1)
print("2. 4-state recursion vs Phi^m mod 2 (m < 3000), and a0 = 1:")
ok = True
for m in range(3000):
    P = clpow(0b11111, m)
    ok &= tuple((P >> (2 * m + k)) & 1 for k in (1, 2, 3)) == A(m) and (P >> (2 * m)) & 1 == 1
print("  ", ok)

def v2(m): return (m & -m).bit_length() - 1
def outcome(q):
    if q == 1: return 0
    _, c2, c3 = A(q - 2); return {(1, 0): 0, (0, 0): 1, (0, 1): 2}[(c2, c3)]
memo = {1: 0}
def rule(q):
    stack = [q]
    while stack:
        x = stack[-1]
        if x in memo: stack.pop(); continue
        if x % 2 == 0: memo[x] = 1 if v2(x) % 2 else 0; stack.pop(); continue
        y = (x + 1) // 2
        if y not in memo: stack.append(y); continue
        c = memo[y]; memo[x] = c if v2(x - 1) % 2 == 0 else {0: 2, 2: 0, 1: 0}[c]; stack.pop()
    return memo[q]
N = 1 << 21
print("3. Halving rule vs theorem, q < %d (lengths to %d bits): mismatches %d" % (N, 4 * N, sum(rule(q) != outcome(q) for q in range(1, N))))
print("""   Proof sketch.  q even: n = q-2 even, a3 = 0, a2(n) = a1(n/2) = v2(q/2) mod 2 -> all 1s iff v2(q) odd.
   q = 2t+1: n = 2(t-1)+1, a2 + a3 = 1 and a3 = a1(t-1) + a2(t-1).
     t odd:  a1+a2 of the even number t-1 is a1((t-1)/2) = v2(t+1)-1 mod 2, and (t+1) is even, so the rule's
             swap (v2(q-1) = 1 + v2(t) = 1 odd) of outcome(t+1) gives the same answer.
     t even: both sides reduce, with s = t/2 - 1, to a1(s) = v2(s+1) mod 2, which is the a1 closed form.""")

# ---------- other bases ----------
def order(p):
    k, x = 1, 2 % p
    while x != 1: x = x * 2 % p; k += 1
    return k
def pattern(L, p, k, odd):
    base = {0: 1} if odd else {}
    return par(L, p, base), tuple(par(L, p, {**base, pos: 1}) for pos in range(1, k + 1))
print("4. Whole-family stack in base 2p vs p by 8 (lengths 2..5 steps of the block, up to 400 bits)")
allok = True
for p in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127):
    k = order(p); step = k if k % 2 == 0 else 2 * k
    if p % 8 in (1, 7): want = (0, tuple([0] * k))
    elif p % 8 == 5: want = (0, tuple((pos % 2 == 0) * 1 for pos in range(1, k + 1)))
    else: want = (1, tuple((pos % 2 == 1) * 1 for pos in range(1, k + 1)))
    got = [pattern(L, p, k, False) == want for L in range(2 * step, 6 * step, step) if L <= 400]
    allok &= all(got)
    print("   p=%3d (%d by 8, order %3d): %d lengths, %s" % (p, p % 8, k, len(got), "ok" if all(got) else "FAIL"))
print("   all as predicted:", allok)
print("5. Base 6 odd half: null1null iff q odd and v2(q-1) odd (q = 2..300)")
print("  ", all((pattern(2 * q, 3, 2, True)[1] == (1, 1)) == (q % 2 == 1 and v2(q - 1) % 2 == 1) for q in range(2, 301)))
