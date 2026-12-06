"""27,720 and the echoes: the heavy counts behind key27720/.
  python tools/key27720.py   (writes key27720/data.js)
Echo of n = the order of 2 mod the odd part of n = how many bits 1/n repeats in.
A family's rows are 2^k x block/(2^L - 1); a place is level when its digits share equally."""
import json, numpy as np
from math import gcd, lcm
from numba import njit
from sympy import n_order, isprime, divisors

def odd(n):
    while n % 2 == 0: n //= 2
    return n
def echo(n):
    n = odd(n); return 1 if n == 1 else n_order(2, n)

@njit(cache=True)
def deep_of(bits, B, J):
    """Run a family's rows mod B^J round one whole loop; return the highest place (1 = last) whose digits are not level, 0 if none."""
    L = bits.shape[0]; MOD = B ** J
    x = 0; n = 0
    for i in range(60 * L):
        x = (2 * x + bits[n % L]) % MOD; n += 1
    x0 = x; p0 = n % L
    cnt = np.zeros((J, B), np.int64)
    while True:
        v = x
        for j in range(J):
            cnt[j, v % B] += 1; v //= B
        x = (2 * x + bits[n % L]) % MOD; n += 1
        if x == x0 and n % L == p0: break
    deep = 0
    for j in range(J):
        lo = cnt[j, 0]; hi = cnt[j, 0]
        for d in range(B):
            lo = min(lo, cnt[j, d]); hi = max(hi, cnt[j, d])
        if hi > lo: deep = j + 1
    return deep

def bitarr(P, L): return np.array([(P >> (L - 1 - i)) & 1 for i in range(L)], np.int64)
def primitive_block(N):
    b = bin(N)[2:]
    for p in range(1, len(b) + 1):
        if len(b) % p == 0 and b == b[:p] * (len(b) // p): return int(b[:p], 2), p
PLACES = {6: 6, 10: 6, 14: 4, 22: 3, 26: 3}
def verdict(deep, J): return "none" if deep == 0 else ("last" if deep == 1 else ("echo" if deep == J else "after%d" % deep))

out = {}
# 1. the ladder: shortest block that holds 1/k for every k up to n
lad = []; prev = None
for n in range(1, 61):
    e = echo(lcm(*range(1, n + 1)))
    lad.append([n, e])
out["ladder"] = lad
# 2. every fraction with 27,720 underneath, as a family (base 10). After 3 shifted bits it is m/d with d | 3465.
fr = []
tot = {"none": 0, "last": 0, "echo": 0, "other": 0}
for d in divisors(3465):
    if d == 1: continue
    L = echo(d); R = (1 << L) - 1
    row = {"d": d, "L": L, "count": 0, "none": 0, "last": 0, "echo": 0, "other": 0, "half": 0, "first_none": None}
    for m in range((d + 1) // 2, d):
        if gcd(m, d) != 1: continue
        P = m * R // d   # leading bit is 1 because m/d >= 1/2
        dp = deep_of(bitarr(P, L), 10, 5); v = verdict(dp, 5)
        k = v if v in ("none", "last", "echo") else "other"
        row["count"] += 1; row[k] += 1; tot[k] += 1
        if bin(P).count("1") * 2 == L: row["half"] += 1
        if k == "none" and row["first_none"] is None: row["first_none"] = [m, P, bin(P)[2:]]
    fr.append(row)
out["fractions"] = fr; out["fraction_totals"] = tot
# 3. the famous numbers as families of their own
fam = []
for N in [2520, 5040, 2310, 27720, 360360, 720720]:
    P, L = primitive_block(N)
    fam.append({"n": N, "bits": bin(N)[2:], "block": bin(P)[2:], "L": L,
                "by_base": {b: verdict(deep_of(bitarr(P, L), b, PLACES[b]), PLACES[b]) for b in PLACES}})
out["famous"] = fam
# 4. smallest number with no echo anywhere in several bases at once (rule: block length a multiple of each base's echo of q,
#    half the bits ones, value not a multiple of q), then checked by running the rows
def smallest(bases):
    qs = [b // 2 for b in bases]; step = lcm(2, *[echo(q) for q in qs])
    L = step
    while True:
        h = L // 2
        v = (1 << (L - 1)) | ((1 << (h - 1)) - 1)    # leading 1 plus h-1 more ones, smallest first
        lim = 1 << L
        while v < lim:
            if all(v % q for q in qs) and primitive_block(v)[1] == L:
                return v, L
            c = v & -v; r = v + c; v = (((r ^ v) >> 2) // c) | r   # next number with the same count of ones
        L += step
multi = []
for bases in [[10], [6], [22], [26], [14], [6, 10], [10, 22], [6, 10, 14], [6, 10, 22], [6, 10, 14, 22], [6, 10, 14, 22, 26]]:
    v, L = smallest(bases)
    chk = {b: verdict(deep_of(bitarr(v, L), b, PLACES[b]), PLACES[b]) for b in [6, 10, 14, 22, 26]}
    ok = all(chk[b] == "none" for b in bases)
    multi.append({"bases": bases, "n": str(v), "L": L, "bits": bin(v)[2:], "check": chk, "ok": ok})
    print(bases, L, v, chk, ok)
out["multi"] = multi
# 5. the echo test against the primes
miss = [n for n in range(3, 100001, 2) if ((n - 1) % echo(n) == 0) != isprime(n)]
out["echo_test"] = {"top": 100000, "misses": len(miss), "first": miss[:12],
                    "primes_odd": sum(1 for n in range(3, 100001, 2) if isprime(n))}
print(json.dumps(tot), out["echo_test"])
for r in fr: print(r)
for f in fam: print(f)
open("key27720/data.js", "w", encoding="utf-8").write("window.KEY=" + json.dumps(out, separators=(",", ":")) + ";\n")
