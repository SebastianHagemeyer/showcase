"""The 67s and 97s on the 6n +- 1 wheel: a small rabbit hole.

Every 67s number (2^k + 3) is 6n - 1 for odd k and 6n + 1 for even k. Every 97s number (3 * 2^k + 1) is 6n + 1.
Six questions that follow from that, each with a test.

  python wheel6797.py     (writes wheel6797.json and ../wheel/data.js)
"""
import json, math, os, sys
import numpy as np
import gmpy2
from sympy import primerange, isprime
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from potential_67 import classes, FAMS
K67, K97 = FAMS["67s"][2], FAMS["97s"][2]
prp = lambda x: bool(gmpy2.is_strong_prp(gmpy2.mpz(x), 3) and gmpy2.is_strong_prp(gmpy2.mpz(x), 5)) if x > 5 else x in (2, 3, 5)
out = {}
# 1. where they sit, and which n
ok67 = all((2 ** k + 3) % 6 == (5 if k % 2 else 1) for k in range(1, 2001))
ok97 = all((3 * 2 ** k + 1) % 6 == 1 for k in range(1, 2001))
n67 = lambda k: (2 ** k + 3 + 1) // 6 if k % 2 else (2 ** k + 3 - 1) // 6
okn = all(n67(k) == -(-2 ** (k - 1) // 3) for k in range(1, 2001)) and all((3 * 2 ** k + 1 - 1) // 6 == 2 ** (k - 1) for k in range(1, 2001))
out["place"] = {"checked_to": 2000, "67s_alternate": ok67, "97s_all_plus": ok97, "n_formulas": okn,
                "rows67": [{"k": k, "value": 2 ** k + 3, "side": "minus" if k % 2 else "plus", "n": n67(k), "n_bits": bin(n67(k))[2:], "prime": bool(isprime(2 ** k + 3))} for k in range(1, 15)],
                "rows97": [{"k": k, "value": 3 * 2 ** k + 1, "side": "plus", "n": 2 ** (k - 1), "n_bits": bin(2 ** (k - 1))[2:], "prime": bool(isprime(3 * 2 ** k + 1))} for k in range(1, 15)]}
# 2. does living on the wheel make them rich? the weight of a family: how much likelier its numbers are to be prime
#    than ordinary numbers that size. Measured, not multiplied: (share of powers no small prime divides) / (share of ordinary
#    numbers no small prime divides). The small primes do not hit the powers independently, so the shares have to be counted.
NK = 600_000
def measured(A, C, parity=None, marks=(5, 7, 13, 97, 997, 9973, 199999)):
    qs, ms, rs = classes(A, C); alive = np.ones(NK + 1, dtype=bool); alive[0] = False
    if parity is not None: alive[(1 - parity)::2] = False; alive[0] = False
    base = alive.sum(); ordinary = 1.0; steps = []; todo = sorted(zip(qs, ms, rs)); i = 0
    for q in primerange(2, 200_000):
        ordinary *= 1 - 1 / q
        while i < len(todo) and todo[i][0] == q:
            _, m, r = todo[i]; i += 1
            if r >= 0: alive[r::m] = False
        if q in (2, 3) and (A * 2 ** 5 + C) % q == 0 and parity is None: pass
        if q == 3 or q in marks: steps.append({"q": q, "share": float(alive.sum() / base), "weight": float(alive.sum() / base / ordinary)})
    return steps
lab = {3: "2 and 3 (the wheel)", 5: "and 5", 7: "and 7", 13: "up to 13", 97: "every prime under 100", 997: "every prime under 1,000", 9973: "every prime under 10,000", 199999: "every prime under 200,000"}
m67, m97 = measured(1, 3), measured(3, 1)
qs_, ms_, rs_ = classes(1, 3); sm67 = {q: (m, r) for q, m, r in zip(qs_, ms_, rs_) if q < 20}
qs_, ms_, rs_ = classes(3, 1); sm97 = {q: (m, r) for q, m, r in zip(qs_, ms_, rs_) if q < 20}
out["rich"] = {"67s": {"weight": m67[-1]["weight"], "steps": [{"after": lab[x["q"]], "weight": x["weight"]} for x in m67]},
               "97s": {"weight": m97[-1]["weight"], "steps": [{"after": lab[x["q"]], "weight": x["weight"]} for x in m97]},
               "small": {str(q): {"67s": (("1 power in %d" % sm67[q][0]) if sm67[q][1] >= 0 else "never"), "97s": (("1 power in %d" % sm97[q][0]) if sm97[q][1] >= 0 else "never"), "ordinary": "1 number in %d" % q} for q in (5, 7, 11, 13, 17, 19)}}
# 3. which side of the wheel do the 67s primes fall on?
clock = json.load(open(os.path.join(HERE, "clock60.json")))["families"]["67s"]
share = {h["h"]: h["share"] for h in clock["hours"]}
even_pred = sum(v for h, v in share.items() if h % 2 == 0)
t = [k for k in K67 if k >= 20]
out["side"] = {"predicted_plus_share": even_pred, "tested": len(t), "plus": sum(1 for k in t if k % 2 == 0), "minus": sum(1 for k in t if k % 2),
               "all": len(K67), "all_plus": sum(1 for k in K67 if k % 2 == 0), "all_minus": sum(1 for k in K67 if k % 2)}
# 4. twins across the wheel (the slow primality tests are kept in wheel6797_twins.json and reused)
odd67 = [k for k in K67 if k % 2 and k <= 41000]; even67 = [k for k in K67 if k % 2 == 0 and k <= 60000]; p97 = [k for k in K97 if k <= 60000]
cache = os.path.join(HERE, "wheel6797_twins.json")
if os.path.exists(cache): tc = json.load(open(cache))
else:
    tc = {"odd67": [k for k in odd67 if prp(2 ** k + 5)], "fermat": [k for k in even67 if k & (k - 1) == 0 and prp(2 ** k + 1)], "p97": [k for k in p97 if prp(3 * 2 ** k - 1)]}
    json.dump(tc, open(cache, "w"))
small = lambda a, b: [str(a), str(b)]
t67 = [{"k": k, "pair": small(2 ** k + 3, 2 ** k + 5)} for k in tc["odd67"]] + [{"k": k, "pair": small(2 ** k + 1, 2 ** k + 3), "fermat": True} for k in tc["fermat"]]
t97 = [{"k": k, "pair": small(3 * 2 ** k - 1, 3 * 2 ** k + 1)} for k in tc["p97"]]
wm = measured(3, -1)[-1]["weight"]; w5 = measured(1, 5, parity=1)[-1]["weight"]
exp97 = sum(wm / (k * math.log(2)) for k in p97 if k >= 5); exp67 = sum(w5 / (k * math.log(2)) for k in odd67 if k >= 5)
out["twins"] = {"67s": sorted(t67, key=lambda r: r["k"]), "97s": t97, "tested_odd_67": len(odd67), "tested_97": len(p97), "fermat_powers": tc["fermat"],
                "weight_partner_97": wm, "expected_97_from_k5": exp97, "found_97_from_k5": sum(1 for k in tc["p97"] if k >= 5),
                "weight_partner_67": w5, "expected_67_from_k5": exp67, "found_67_odd_from_k5": sum(1 for k in tc["odd67"] if k >= 5)}
# 5. back to back: powers k and k+1 both prime (a 6n - 1 prime, then a 6n + 1 prime on the next row, or the other way)
A_RATE = 3.62
p = lambda k: min(1.0, A_RATE * 60 * share.get(k % 60, 0.0) / k)
exp_bb = sum(p(k) * p(k + 1) for k in range(5, 3_000_000))
S67 = set(K67); bb = [(k, k + 1) for k in K67 if k + 1 in S67]
out["back_to_back"] = {"pairs": bb, "from_k5": [x for x in bb if x[0] >= 5], "expected_from_k5": exp_bb}
# 6. the n behind each number. 67s: n = ceil(2^(k-1) / 3), alternating bits; for even k it is (2^(k-1) + 1) / 3, a Wagstaff number
TOPW = 3000
wag = [q for q in primerange(3, TOPW) if prp((2 ** q + 1) // 3)]
both = [k for k in K67 if k % 2 == 0 and (k - 1) in wag]
loglog = sum(1 / q for q in primerange(3, TOPW)); rate_w = len(wag) / loglog
exp_both = sum(p(k) * rate_w / (k - 1) for k in range(4, TOPW + 1, 2) if isprime(k - 1))
exp_both_big = sum(p(k) * rate_w / (k - 1) for k in range(20, TOPW + 1, 2) if isprime(k - 1))
out["n"] = {"wagstaff_exponents_to": TOPW, "wagstaff_exponents": wag, "both_prime_powers": both, "expected_both": exp_both,
            "both_from_20": [k for k in both if k >= 20], "expected_from_20": exp_both_big}
json.dump(out, open(os.path.join(HERE, "wheel6797.json"), "w"))
open(os.path.join(HERE, "..", "wheel", "data.js"), "w").write("window.WHEEL=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k, v in out.items(): print(k, ":", json.dumps(v)[:900])
