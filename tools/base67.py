"""Base 6 and base 7 run side by side, one step at a time.
Reading 1: two counters (lanes of 6 and lanes of 7) fed the same count; lamps read as binary and added.
Reading 2: base 7 with the digit 6 switched off, which is the base 6 digits read as a base 7 number."""
import json, math, os
from sympy import primerange, isprime
N = 100_000
PR = list(primerange(2, 1_300_000))
def digs(n, b):
    d = []
    while n: d.append(n % b); n //= b
    return d or [0]
def lamps(n, b):
    g = o = 0
    for i, d in enumerate(digs(n, b)):
        if d: g |= 1 << i
        if d == b - 1: o |= 1 << i
    return g, o
def show(n, b): return "".join(map(str, digs(n, b)[::-1]))
out = {}
rows = []
for n in range(0, 50):
    g6, o6 = lamps(n, 6); g7, o7 = lamps(n, 7)
    rows.append([n, show(n, 6), show(n, 7), g6, g7, g6 + g7, o6, o7, o6 + o7, int(show(n, 6), 7)])
out["rows"] = rows
for r in rows[:16]: print(r)
def rep(label, f):
    vals = [f(n) for n in range(1, N + 1)]
    mx = max(vals); pc = sum(1 for v in vals if isprime(v)); odd = sum(v % 2 for v in vals)
    match = [n for n in range(1, N + 1) if vals[n - 1] == PR[n - 1]]
    oddp = sum(1 for x in range(1, mx + 1, 2) if isprime(x)); odda = (mx + 1) // 2
    r = {"max": mx, "prime_share": pc / N, "odd_share": odd / N, "predicted": odd / N * oddp / odda, "matches": match[:10], "distinct": len(set(vals))}
    out[label] = r
    print("%-26s max %-6d prime %.1f%% (predicted %.1f%%) odd %.0f%% matches %s distinct %d" % (label, mx, 100 * r["prime_share"], 100 * r["predicted"], 100 * r["odd_share"], match[:8], r["distinct"]))
    return vals
rep("green 6", lambda n: lamps(n, 6)[0]); rep("green 7", lambda n: lamps(n, 7)[0])
rep("orange 6", lambda n: lamps(n, 6)[1]); rep("orange 7", lambda n: lamps(n, 7)[1])
gs = rep("green 6 + green 7", lambda n: lamps(n, 6)[0] + lamps(n, 7)[0])
os_ = rep("orange 6 + orange 7", lambda n: lamps(n, 6)[1] + lamps(n, 7)[1])
rep("green 6 + orange 7", lambda n: lamps(n, 6)[0] + lamps(n, 7)[1])
rep("orange 6 + green 7", lambda n: lamps(n, 6)[1] + lamps(n, 7)[0])
rep("all four", lambda n: sum(lamps(n, 6)) + sum(lamps(n, 7)))
# which small numbers does green+green never make?
made = set(gs); out["green_sum_missing_under_64"] = [v for v in range(64) if v not in made]
print("green sum never makes (under 64):", out["green_sum_missing_under_64"])
# how often do the two counters carry on the same step, and line up fully (both all-empty lanes)
print("both right lanes empty every", 42, "steps")
# Reading 2: base 6 digits read in base 7
R = lambda n: int(show(n, 6), 7)
seq = [R(n) for n in range(0, 40)]; out["read7"] = seq
print("base 6 digits read in base 7:", seq[:30])
Rp = [R(p) for p in PR if p <= N]
np_ = len(Rp); hit = sum(1 for v in Rp if isprime(v))
ctrl = [R(n) for n in range(2, N + 1) if not isprime(n) and n % 2 and n % 3]
chit = sum(1 for v in ctrl if isprime(v))
allv = [R(n) for n in range(2, N + 1)]; ahit = sum(1 for v in allv if isprime(v))
out["read7_primes"] = {"primes_in": np_, "prime_out": hit, "share": hit / np_, "control_share": chit / len(ctrl), "all_share": ahit / len(allv),
                       "first": [(p, R(p)) for p in PR[:60] if isprime(R(p))][:12]}
print("primes in -> prime out: %d of %d (%.1f%%); non-primes with no factor 2 or 3: %.1f%%; all numbers: %.1f%%" % (hit, np_, 100 * hit / np_, 100 * chit / len(ctrl), 100 * ahit / len(allv)))
print("first:", out["read7_primes"]["first"])
# what survives: digit sum s gives n mod 5 and R mod 6
ok = all((sum(digs(n, 6)) - n) % 5 == 0 and (sum(digs(n, 6)) - R(n)) % 6 == 0 for n in range(1, 5000))
out["digit_sum_link"] = ok; print("digit sum = n mod 5 = reading mod 6:", ok)
from collections import Counter
c = Counter(R(p) % 6 for p in PR if 5 < p <= N); print("reading mod 6 for primes:", sorted(c.items()))
c2 = Counter((p % 5, R(p) % 6) for p in PR if 5 < p <= N); print(sorted(c2.items())[:12])
print("even readings share for primes:", sum(1 for v in Rp if v % 2 == 0) / np_, " multiples of 3:", sum(1 for v in Rp if v % 3 == 0) / np_)
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "base67.json"), "w"))
