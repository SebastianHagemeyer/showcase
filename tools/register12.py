"""The 12-slot register: where a prime of the 67s (2^n + 3) or the 97s (3*2^n + 1) can sit.

Three small primes each rule out one power in every few, for ever:
  5 every 4th power, 7 every 3rd, 13 one in every 12.
Laid on a register 12 slots wide that leaves 5 live slots. This checks the rule against
every known prime of both families, checks that the 97s' register is the 67s' read
backwards (for every prime under 3,000), tests the ideas that did not hold up (base 7,
base 8, peaks and dips of the two-digit path), and works out what testing the next
candidates would take.

  python register12.py     (writes register12.json and ../register/data.js)
Needs clock60.json and potential_67.json from the clock tools.
"""
import json, math, os, time
from collections import Counter
from math import comb
import numpy as np
import gmpy2
from sympy import primerange, n_order, factorint

HERE = os.path.dirname(os.path.abspath(__file__))
FAM = json.load(open(os.path.join(HERE, "clock60.json")))["families"]
POT = json.load(open(os.path.join(HERE, "potential_67.json")))["67s"]
KNOWN = {"67s": [r["k"] for r in FAM["67s"]["rows"]], "97s": [r["k"] for r in FAM["97s"]["rows"]]}
VALUE = {"67s": lambda n: (1 << n) + 3, "97s": lambda n: 3 * (1 << n) + 1}
LIMIT = 3000
out = {"lane_limit": LIMIT}

# ---- lanes: for each prime p, the one slot in every lap that p divides ----
def lanes(fam):
    res = []
    for p in primerange(5, LIMIT):
        o, x = n_order(2, p), 1
        for n in range(o):
            v = (x + 3) % p if fam == "67s" else (3 * x + 1) % p
            if v == 0: res.append((p, o, n)); break
            x = x * 2 % p
    return res
LANES = {f: lanes(f) for f in KNOWN}
a, b = {p: (o, r) for p, o, r in LANES["67s"]}, {p: (o, r) for p, o, r in LANES["97s"]}
both = sorted(set(a) | set(b))
out["mirror"] = {"primes": len(both), "mirrored": sum(1 for p in both if p in a and p in b and (a[p][1] + b[p][1]) % a[p][0] == 0)}
out["first_lanes"] = {f: [{"p": p, "lap": o, "slot": r} for p, o, r in LANES[f][:8]] for f in KNOWN}

# ---- the register: 12 slots, who kills each one ----
fams = {}
for f in KNOWN:
    kill = {s: [p for p, o, r in LANES[f] if 12 % o == 0 and s % o == r] for s in range(12)}
    live = [s for s in range(12) if not kill[s]]
    K = KNOWN[f]
    fit = [k for k in K if k >= 3]
    cells = []
    for n in range(96):                      # the first 8 laps, factored
        v = VALUE[f](n); fac = factorint(v)
        prime = len(fac) == 1 and list(fac.values())[0] == 1
        cells.append({"n": n, "v": str(v), "prime": prime,
                      "f": "" if prime else " × ".join(str(q) + ("^" + str(e) if e > 1 else "") for q, e in sorted(fac.items()))})
    fams[f] = {"known": K, "live": live, "kill": [kill[s] for s in range(12)],
               "fit": sum(1 for k in fit if k % 12 in live), "of": len(fit),
               "by_slot": {str(s): [k for k in fit if k % 12 == s] for s in live}, "cells": cells}
out["fams"] = fams
out["both"] = sorted(set(KNOWN["67s"]) & set(KNOWN["97s"]))

# ---- how much the lanes condense the 67s list ----
A = KNOWN["67s"]; N = A[-1] + 1
def alive(limit, start=3):
    al = np.ones(N, dtype=bool); al[:start] = False
    for p, o, r in LANES["67s"]:
        if p <= limit: al[r::o] = False
    return al
al12 = np.ones(N, dtype=bool); al12[:3] = False
for p, o, r in LANES["67s"]:
    if p in (5, 7, 13): al12[r::o] = False
alall = alive(LIMIT)
out["condense"] = {"powers": N - 3, "register": int(al12.sum()), "all_lanes": int(alall.sum()), "known": len([k for k in A if k >= 3])}

# ---- ideas that were tested and did not hold: base 7, base 8, peaks and dips ----
w = np.zeros(N); al8 = alive(LIMIT, 8); idx = np.nonzero(al8)[0]; w[idx] = 1.0 / idx   # chance of a prime falls off as 1/power
big = [k for k in A if k >= 8]
def digit_test(base):
    sh = np.array([w[d::base].sum() for d in range(base)]); sh /= sh.sum()
    obs = Counter(k % base for k in big)
    chi = sum((obs[d] - len(big) * sh[d]) ** 2 / (len(big) * sh[d]) for d in range(base) if sh[d] > 0)
    return {"base": base, "expected": [round(float(len(big) * s), 1) for s in sh], "observed": [obs[d] for d in range(base)],
            "chi2": round(float(chi), 2), "df": int((sh > 0).sum() - 1), "n": len(big)}
out["digit_tests"] = [digit_test(7), digit_test(8), digit_test(12)]
e = {r: (pow(2, r + 20, 100) + 3) % 100 for r in range(20)}
def kind(r):
    x, y, z = e[(r - 1) % 20], e[r], e[(r + 1) % 20]
    return "peak" if y > x and y > z else "dip" if y < x and y < z else "rising" if z > y else "falling"
sh20 = np.array([w[r::20].sum() for r in range(20)]); sh20 /= sh20.sum(); obs20 = Counter(k % 20 for k in big)
path = []
for K_ in ("peak", "dip", "rising", "falling"):
    rs = [r for r in range(20) if kind(r) == K_]
    path.append({"kind": K_, "expected": round(float(sum(sh20[r] for r in rs) * len(big)), 1), "observed": sum(obs20[r] for r in rs)})
te, to = path[0]["expected"] + path[1]["expected"], path[0]["observed"] + path[1]["observed"]
p_ = te / len(big)
out["path_test"] = {"rows": path, "turn_expected": round(te, 1), "turn_observed": to, "n": len(big),
                    "chance": round(sum(comb(len(big), j) * p_ ** j * (1 - p_) ** (len(big) - j) for j in range(to, len(big) + 1)), 2),
                    "lap": [{"r": r, "ending": e[r], "kind": kind(r)} for r in range(20)]}
jumps = [y - x for x, y in zip(A, A[1:])]
out["jump_digits"] = [Counter(j % 12 for j in jumps)[d] for d in range(12)]

# ---- the next candidates, and what a search would take ----
last, DEPTH, W = A[-1], 2_000_000, 600
ps = np.array(list(primerange(5, DEPTH)), dtype=np.int64)
r = np.array([pow(2, last + 1, int(p)) for p in ps], dtype=np.int64)
cands = []
for j in range(W):
    if not np.any((r + 3) % ps == 0): cands.append(last + 1 + j)
    r = r * 2 % ps
x = gmpy2.mpz(3); Nn = gmpy2.mpz(2) ** (last + 1) + 3
t = time.time()
for _ in range(200): x = x * x % Nn
ms = (time.time() - t) / 200 * 1000
d200 = POT["depth"][-1]
out["next"] = {"last": last, "sieve_depth": DEPTH, "window": W, "candidates": cands[:12], "kept_in_window": len(cands),
               "odds_one_in": round(d200["odds_one_in"] * math.log(d200["limit"]) / math.log(DEPTH)),
               "tests_to_even": round(d200["to_even"] * math.log(d200["limit"]) / math.log(DEPTH)),
               "tests_to_ninety": round(d200["to_ninety"] * math.log(d200["limit"]) / math.log(DEPTH)),
               "even_mark": POT["even_mark"], "ninety_mark": POT["ninety_mark"],
               "digits": int((last + 1) * math.log10(2)) + 1,
               "gmpy2_ms_per_squaring": round(ms, 1), "gmpy2_hours_per_test": round(ms * last / 3.6e6, 1), "cores": os.cpu_count()}

json.dump(out, open(os.path.join(HERE, "register12.json"), "w"))
open(os.path.join(HERE, "..", "register", "data.js"), "w", encoding="utf-8").write("window.REG=" + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
for f in fams: print(f, "live", fams[f]["live"], "fit", fams[f]["fit"], "of", fams[f]["of"])
print("mirror", out["mirror"], "both", out["both"]); print("condense", out["condense"])
print("digit tests", out["digit_tests"]); print("path", out["path_test"]["rows"], out["path_test"]["turn_expected"], out["path_test"]["turn_observed"], out["path_test"]["chance"])
print("next", out["next"])
