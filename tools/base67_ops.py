"""Every way of combining the lamps of a base 6 counter and a base 7 counter fed the same count.
green = lane not empty, orange = lane full. a = base 6 lamps, b = base 7 lamps, read as binary."""
import json, os
from sympy import isprime
N = 100_000
def lamps(n, b):
    g = o = L = 0
    while n:
        d = n % b; n //= b
        if d: g |= 1 << L
        if d == b - 1: o |= 1 << L
        L += 1
    return g, o, L
OPS = {
    "added": lambda a, b, la, lb: a + b,
    "6 minus 7": lambda a, b, la, lb: a - b,
    "7 minus 6": lambda a, b, la, lb: b - a,
    "xor": lambda a, b, la, lb: a ^ b,
    "and": lambda a, b, la, lb: a & b,
    "or": lambda a, b, la, lb: a | b,
    "if 6 then 7": lambda a, b, la, lb: (~a | b) & ((1 << max(la, lb)) - 1),
    "if 7 then 6": lambda a, b, la, lb: (~b | a) & ((1 << max(la, lb)) - 1),
    "6 above 7": lambda a, b, la, lb: a * 2 ** lb + b,
    "7 above 6": lambda a, b, la, lb: b * 2 ** la + a,
}
T = [(lamps(n, 6), lamps(n, 7)) for n in range(N + 1)]
out = {}
for lamp, idx in (("green", 0), ("orange", 1)):
    out[lamp] = {}
    print(lamp)
    for name, f in OPS.items():
        vals = [f(T[n][0][idx], T[n][1][idx], T[n][0][2], T[n][1][2]) for n in range(1, N + 1)]
        ds = set(vals); pc = sum(1 for v in vals if isprime(abs(v)))
        r = {"first": vals[:14], "distinct": len(ds), "min": min(vals), "max": max(vals), "prime_share": pc / N,
             "missing": [v for v in range(32) if v not in ds], "odd": sum(v % 2 for v in vals) / N,
             "zero_share": vals.count(0) / N, "neg_share": sum(1 for v in vals if v < 0) / N,
             "primes_made": len([v for v in ds if v > 1 and isprime(v)]), "primes_below_max": sum(1 for v in range(2, max(vals) + 1) if isprime(v))}
        out[lamp][name] = r
        print("  %-12s first %s | distinct %d, %d to %d | prime %.1f%% odd %.0f%% zero %.0f%% neg %.0f%% | missing<32 %s | primes made %d of %d" % (name, vals[:12], r["distinct"], r["min"], r["max"], 100 * r["prime_share"], 100 * r["odd"], 100 * r["zero_share"], 100 * r["neg_share"], r["missing"][:12], r["primes_made"], r["primes_below_max"]))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "base67_ops.json"), "w"))
