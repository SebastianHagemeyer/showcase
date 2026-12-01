"""A rule from the lamps: keep a number when at least G green lamps and at least O orange lamps are lit.
How many of the kept numbers are prime? Tested on several counters, numbers 2 to 100,000."""
import json, os, math
from sympy import primerange, isprime
N = 100_000
PR = list(primerange(2, 200))
COUNTERS = {
    "4 2 1": ([1, 2, 4], False),
    "9 6 3": ([3, 6, 9], False),
    "...8 4 2 1 for ever": ([1, 2, 4, 8], True),
    "primes for ever": (None, True),
}
def lit(name, n):
    tops, forever = COUNTERS[name]
    g = o = 0; i = 0
    while (n > 0) if forever else (i < len(tops)):
        t = (PR[i] - 1) if tops is None else tops[i % len(tops)]
        d = n % (t + 1); n //= t + 1
        g += d != 0; o += d == t; i += 1
    return g, o
isp = [False, False] + [True] * (N - 1)
for i in range(2, int(N ** .5) + 1):
    if isp[i]:
        for j in range(i * i, N + 1, i): isp[j] = False
out = {}
for name in COUNTERS:
    L = [lit(name, n) for n in range(N + 1)]
    res = []
    for G in range(0, 8):
        for O in range(0, 8):
            if O > G: continue
            keep = [n for n in range(2, N + 1) if L[n][0] >= G and L[n][1] >= O]
            if len(keep) < 20: continue
            pr = sum(1 for n in keep if isp[n])
            firstbad = next((n for n in keep if not isp[n]), None)
            run = 0
            for n in keep:
                if isp[n]: run += 1
                else: break
            res.append({"G": G, "O": O, "kept": len(keep), "primes": pr, "share": pr / len(keep), "first": keep[:14], "first_bad": firstbad, "run": run})
    out[name] = res
    print(name)
    for r in sorted(res, key=lambda r: -r["share"])[:6]:
        print("   green>=%d orange>=%d: kept %d, prime %.1f%%, first %s, starts with %d primes, first miss %s" % (r["G"], r["O"], r["kept"], 100 * r["share"], r["first"][:10], r["run"], r["first_bad"]))
    r = next(x for x in res if x["G"] == 2 and x["O"] == 2)
    print("   THE RULE green>=2 orange>=2: kept %d, prime %.1f%%, first %s, run %d, first miss %s" % (r["kept"], 100 * r["share"], r["first"], r["run"], r["first_bad"]))
print("all numbers prime share %.1f%%" % (100 * sum(isp) / N))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lamp_rule.json"), "w"))
