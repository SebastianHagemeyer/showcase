"""More experiments on the lane counters.
A. Mirror: is the orange row of n the inverted green row of (cycle - 1 - n)?
B. Twin primes and carries on the 4 2 1 and primes counters.
C. Every lane full on the primes counter (primorial - 1) and the step after (primorial + 1).
D. Two counters read together against each alone.
E. How many lanes roll over on the next step, primes against allowed numbers."""
import json, os, math
from math import gcd, prod
from sympy import primerange, isprime, factorint, primorial
N = 100_000
PRS = list(primerange(2, 100))
out = {}
def digits(n, tops):
    d = []
    for t in tops: d.append(n % (t + 1)); n //= t + 1
    return d
# A. mirror
ok = True
for tops in ([1, 2, 4], [3, 6, 9], [9, 6, 3], [1, 2, 4, 8], [1, 2, 4, 6, 10]):
    M = prod(t + 1 for t in tops)
    for n in range(M):
        a = digits(n, tops); b = digits(M - 1 - n, tops)
        o = [int(x == t) for x, t in zip(a, tops)]; g = [int(x != 0) for x in b]
        if any(x == y for x, y in zip(o, g)): ok = False
out["mirror_ok"] = ok; print("A mirror (orange of n = inverted green of cycle-1-n):", ok)
# B. twins
P = list(primerange(5, N)); ps = set(P)
twins = [p for p in P if p + 2 in ps]
out["twins"] = len(twins)
allfull2 = all(p % 6 == 5 for p in twins)
out["twins_all_5_mod_6"] = allfull2
tri = [p for p in twins if p % 30 == 29]; out["twins_triple"] = len(tri)
quad = [p for p in twins if p % 210 == 209]; out["twins_quad"] = len(quad)
print("B twin pairs past 3 below 100,000:", len(twins), "all one below a multiple of 6:", allfull2, "| straddling a multiple of 30:", len(tri), tri[:6], "| of 210:", len(quad), quad[:6])
# share of double-carry steps (n = 5 mod 6) that are twin pairs
steps = [n for n in range(5, N, 6)]
out["double_carries"] = len(steps); print("  double-carry steps:", len(steps), "share with a twin pair %.1f%%" % (100 * len(twins) / len(steps)))
# cousin primes (p, p+4) and sexy (p, p+6) in carry terms
cous = [p for p in P if p + 4 in ps]; print("  cousins (p, p+4):", len(cous), "all 1 mod 6:", all(p % 6 == 1 for p in cous if p > 3))
# C. primorial -1 / +1
rows = []
for k in range(1, 16):
    pm = primorial(k)
    lo, hi = pm - 1, pm + 1
    rows.append({"lanes": k, "top_prime": PRS[k - 1], "minus": str(lo), "minus_prime": bool(isprime(lo)), "plus": str(hi), "plus_prime": bool(isprime(hi)),
                 "minus_factor": None if isprime(lo) or lo < 2 or k > 12 else " x ".join(str(f) for f, e in sorted(factorint(lo).items()) for _ in range(e)),
                 "plus_factor": None if isprime(hi) or k > 12 else " x ".join(str(f) for f, e in sorted(factorint(hi).items()) for _ in range(e))})
    print("C", k, PRS[k - 1], lo, isprime(lo), rows[-1]["minus_factor"], "|", hi, isprime(hi), rows[-1]["plus_factor"])
out["euclid"] = rows
# D. two counters together
def share(cond):
    keep = [n for n in range(2, N + 1) if cond(n)]
    return len(keep), sum(1 for n in keep if isprime(n)) / len(keep), keep[:8]
r = {}
r["421 all full"] = share(lambda n: n % 30 == 29)
r["963 all full"] = share(lambda n: n % 280 == 279)
r["both all full"] = share(lambda n: n % 30 == 29 and n % 280 == 279)
r["421 allowed"] = share(lambda n: gcd(n, 30) == 1)
r["963 allowed"] = share(lambda n: gcd(n, 70) == 1)
r["both allowed"] = share(lambda n: gcd(n, 210) == 1)
for k, v in r.items(): print("D %-14s kept %-6d prime %.1f%% first %s" % (k, v[0], 100 * v[1], v[2]))
out["together"] = {k: {"kept": v[0], "share": v[1], "first": v[2]} for k, v in r.items()}
# E. lanes that roll over on the next step (trailing full lanes) on the primes counter
def trailing(n):
    k = 0
    for p in PRS:
        if n % p == p - 1: k += 1; n //= p
        else: break
    return k
from collections import Counter
allowed = [n for n in range(8, N) if gcd(n, 30030) == 1]
ca = Counter(trailing(n) for n in allowed); cp = Counter(trailing(n) for n in allowed if isprime(n))
out["carry"] = {str(k): [ca[k], cp[k]] for k in sorted(ca)}
print("E trailing full lanes: allowed vs primes share", {k: (round(100 * ca[k] / len(allowed), 1), round(100 * cp[k] / sum(cp.values()), 1)) for k in sorted(ca)})
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "counter_more.json"), "w"))
