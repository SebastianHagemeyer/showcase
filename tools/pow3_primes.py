"""The power-of-3 primes: primes q where "p splits in the root q world" comes down to
"p is plus or minus a power of 3, mod q".

A prime p splits once root q is allowed exactly when q is a square mod p. For q one more than a
multiple of 4, Gauss's reciprocity turns that round: p is a square mod q. So the question is when
the squares mod q are exactly the numbers 3^k and -3^k mod q. That needs 3 and -1 to be squares
(q one more than a multiple of 12) and the powers of 3, with their negatives, to fill all of them.

  python pow3_primes.py     (writes pow3_primes.json and ../pow3/data.js)
"""
import json, os
from sympy import primerange, n_order, legendre_symbol
HERE = os.path.dirname(os.path.abspath(__file__))
TOP = 200_000
qs, band_all, band_hit = [], {}, {}
for q in primerange(5, TOP):
    if q % 12 != 1: continue
    b = q // 10000; band_all[b] = band_all.get(b, 0) + 1
    o = n_order(3, q)
    neg = o % 2 == 0 and pow(3, o // 2, q) == q - 1
    if (o if neg else 2 * o) == (q - 1) // 2:
        qs.append([q, o, 1 if neg else 0]); band_hit[b] = band_hit.get(b, 0) + 1
# check the rule against reciprocity directly for the first 40 q, on every prime p below 20,000
checked = 0
for q, o, neg in qs[:40]:
    grp = {pow(3, k, q) for k in range(o)}; grp |= {q - x for x in grp}
    for p in primerange(2, 20000):
        if p == q: continue
        assert (legendre_symbol(q % p, p) == 1 if p != 2 else (q % 8 in (1, 7))) == (p % q in grp), (q, p)
        checked += 1
twelve = sum(band_all.values())
out = {"top": TOP, "q": qs, "count": len(qs), "twelve": twelve,
       "bands": [[b * 10000, band_all.get(b, 0), band_hit.get(b, 0)] for b in range(TOP // 10000)],
       "checked": checked, "kindA": sum(1 for x in qs if x[2]), "kindB": sum(1 for x in qs if not x[2])}
json.dump(out, open(os.path.join(HERE, "pow3_primes.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "pow3"), exist_ok=True)
open(os.path.join(HERE, "..", "pow3", "data.js"), "w").write("window.POW3=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(f"{len(qs):,} power-of-3 primes below {TOP:,}, out of {twelve:,} primes that are 1 more than a multiple of 12")
print("first:", [x[0] for x in qs[:20]])
print("kind A (-1 is itself a power of 3, so 3 has order (q-1)/2):", out["kindA"], "| kind B (order (q-1)/4):", out["kindB"])
print("rule checked against reciprocity for the first 40 q on every prime below 20,000:", checked, "pairs, no exceptions")
