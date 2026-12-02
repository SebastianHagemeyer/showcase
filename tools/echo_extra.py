"""Bundles the follow-up analyses of the echo page into ../echo/extra.js:
other bases (echo_bases.json), overlays (echo_overlay.json), primes (echo_primes.json), the loudest echoes (echo_loud.json).

  python echo_extra.py
"""
import json, os
from fractions import Fraction as Fr
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
B, O, PR, LD = J("echo_bases.json"), J("echo_overlay.json"), J("echo_primes.json"), J("echo_loud.json")
R = LD["rows"]                      # n, L, w, lowW, len, gaps[6], lastMax, lastMaxDigit, lastDigitsUsed
out = {"bases": B, "overlay": {k: O[k] for k in ("pairs", "ops", "xor_rule", "opposite")}, "overlay_terms": len(O["terms"]),
       "primes": {k: PR[k] for k in ("families", "rows", "from_row", "primes_total", "pairs", "shared_observed", "shared_expected", "numbers")}}
seen = [r for r in R if r[2] <= 5]   # the balance is only measured where six places can see it
best = Fr(-1); rec = []
for r in seen:
    a = abs(Fr(r[3], r[4]) - Fr(1, 2))
    if a > best: best = a; rec.append({"n": r[0], "bits": bin(r[0])[2:], "w": r[2], "lean": float(a)})
share = lambda r, j: r[5][j] / r[4]
top = lambda j: [{"n": r[0], "w": r[2], "gap": share(r, j)} for r in sorted(R, key=lambda r: (-share(r, j), r[0]))[:5]]
last = sorted(R, key=lambda r: (-Fr(r[6], r[4]), r[0]))[:5]
few = min(r[8] for r in R)
out["loud"] = {"top": LD["top"], "records": rec[1:], "by_depth": {str(k): v for k, v in sorted(Counter(r[2] for r in R).items())},
               "deepest": [{"n": r[0], "w": r[2]} for r in sorted(R, key=lambda r: (-r[2], r[0]))[:5]],
               "last_digit": [{"n": r[0], "digit": r[7], "share": r[6] / r[4]} for r in last],
               "place2": top(1), "place3": top(2), "place6": top(5),
               "fewest_last_digits": few, "fewest_examples": [r[0] for r in R if r[8] == few]}
open(os.path.join(HERE, "..", "echo", "extra.js"), "w").write("window.EXTRA=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(json.dumps(out["loud"])[:900])
