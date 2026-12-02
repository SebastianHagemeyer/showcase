"""Base 13 and the 12-slot register.

Powers of two go through all twelve non-zero remainders mod 13 before repeating, so the last
base 13 digit of a 67s number (2^n + 3) or a 97s number (3*2^n + 1) names its slot on the
12-slot register. This gathers what the base 13 page shows: the slot-to-digit dials, the
first laps written in base 13, the known primes' last digits, how the gaps of the
6n plus or minus 1 rule look in base 13, and the digit tests base 13 makes easy.

  python base13.py     (writes base13.json and ../base13/data.js)
Needs clock60.json. Checks every claim on all marked numbers up to 100,000.
"""
import json, os
from collections import Counter
from sympy import isprime, factorint, n_order, primerange

HERE = os.path.dirname(os.path.abspath(__file__))
D = "0123456789ABC"
def b13(v):
    s = ""
    while v: s = D[v % 13] + s; v //= 13
    return s or "0"
KNOWN = {f: [r["k"] for r in v["rows"]] for f, v in json.load(open(os.path.join(HERE, "clock60.json")))["families"].items()}
VAL = {"67s": lambda n: 2 ** n + 3, "97s": lambda n: 3 * 2 ** n + 1}
LIVE = {"67s": [0, 3, 4, 6, 7], "97s": [0, 5, 6, 8, 9]}
out = {"fams": {}}
for f in ("67s", "97s"):
    kill = {s: [p for p in (5, 7, 13) if VAL[f](s + 12) % p == 0] for s in range(12)}
    assert [s for s in range(12) if not kill[s]] == LIVE[f]
    digit = [D[VAL[f](s + 12) % 13] for s in range(12)]
    assert len(set(digit)) == 12                                   # twelve slots, twelve different digits
    rows = []
    for n in range(0, 36):
        v = VAL[f](n); fac = factorint(v)
        prime = len(fac) == 1 and list(fac.values())[0] == 1
        rows.append({"n": n, "v": v, "b": b13(v), "prime": prime, "f": "" if prime else " × ".join(str(q) + ("^" + str(e) if e > 1 else "") for q, e in sorted(fac.items()))})
    big = [k for k in KNOWN[f] if k >= 3]
    ends = Counter(D[VAL[f](k % 12 + 12) % 13] for k in big)
    assert set(ends) <= {digit[s] for s in LIVE[f]}
    out["fams"][f] = {"live": LIVE[f], "kill": [kill[s] for s in range(12)], "digit": digit, "rows": rows,
                      "known": len(big), "ends": {d: ends[d] for d in sorted(ends)}}

# the gaps of the 6n +- 1 rule, by last base 13 digit
TOP = 100_000
marked = [v for v in range(5, TOP + 1) if v % 6 in (1, 5)]
pr = set(v for v in marked if isprime(v))
g, p = Counter(), Counter()
for v in marked: (p if v in pr else g)[v % 13] += 1
out["gaps"] = {"top": TOP, "marked": len(marked), "gaps": sum(g.values()), "primes": len(pr),
               "by_digit": [{"d": D[d], "gaps": g[d], "primes": p[d]} for d in range(13)]}
gapset = [v for v in marked if v not in pr]
out["bases"] = [{"base": b, "flagged": sum(1 for v in gapset if v % b == 0)} for b in (5, 7, 11, 13, 17, 19)]

# the tests base 13 makes easy, checked on every marked number
def dsum(v): return sum(D.index(c) for c in b13(v))
def alt(v, m=13):
    s, sg = 0, 1
    while v: s += sg * (v % m); sg = -sg; v //= m
    return s
unmarked = [v for v in range(5, TOP + 1) if v % 6 not in (1, 5)]
out["checks"] = {
    "digit_sum_rule": all(dsum(v) % 6 in (1, 5) for v in marked) and not any(dsum(v) % 6 in (1, 5) for v in unmarked),
    "seven": all((alt(v) % 7 == 0) == (v % 7 == 0) for v in marked),
    "five": all((alt(v, 169) % 5 == 0) == (v % 5 == 0) for v in marked),
    "seventeen": all((alt(v, 169) % 17 == 0) == (v % 17 == 0) for v in marked),
    "flag_13": sum(1 for v in gapset if v % 13 == 0), "flag_13_7": sum(1 for v in gapset if v % 13 == 0 or v % 7 == 0),
    "flag_all": sum(1 for v in gapset if any(v % q == 0 for q in (5, 7, 13, 17))),
}
out["full_laps"] = [q for q in primerange(3, 70) if n_order(2, q) == q - 1]
json.dump(out, open(os.path.join(HERE, "base13.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "base13"), exist_ok=True)
open(os.path.join(HERE, "..", "base13", "data.js"), "w", encoding="utf-8").write("window.B13=" + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
for f in out["fams"]: print(f, "digits by slot", "".join(out["fams"][f]["digit"]), "| known primes end in", out["fams"][f]["ends"])
print(out["gaps"]["by_digit"][:3], out["bases"], out["checks"], out["full_laps"])
