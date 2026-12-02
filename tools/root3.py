"""The root 3 world (page root3/): what happens to the primes when 3 carries two columns over.

With that carry rule two columns over is worth 3 and one column over is worth root 3, so every number is
a + b*root3. A prime p splits there when p = a^2 - 3b^2 (up to sign) has a solution. Checks:

  - the rule: p splits exactly when p is 1 or 11 more than a multiple of 12 (direct search to 50,000)
  - the same split seen from the carryless side: x^2 - 3 factors in carryless base p exactly when p splits,
    and is a square in bases 2 and 3 (direct check to 2,000); p = a^2 - 3b^2 gives the factor a/b
  - the 67s (2^k + 3) and 97s (3 * 2^k + 1): every known 97s prime splits; a 67s prime splits exactly when k is
    odd, and why so few do (k one more than a multiple of 4 always gives a multiple of 5)
  - the three 97s primes that are a square minus 3: 13, 97 and 193

  python root3.py     (writes root3.json and ../root3/data.js)
"""
import json, os
from math import isqrt
HERE = os.path.dirname(os.path.abspath(__file__))
SYM = "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
N = 1_000_000
sv = bytearray([1]) * (N + 1); sv[0] = sv[1] = 0
for i in range(2, isqrt(N) + 1):
    if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
P = [p for p in range(2, N + 1) if sv[p]]

def rep(p):
    for b in range(0, isqrt(p) + 2):
        for sg in (1, -1):
            a2 = 3 * b * b + sg * p
            if a2 >= 0:
                a = isqrt(a2)
                if a * a == a2: return [a, b, sg]
    return None
law_bad = sum(1 for p in P if 5 <= p <= 50000 and (rep(p) is not None) != (p % 12 in (1, 11)))
counts = {r: sum(1 for p in P if p > 3 and p % 12 == r) for r in (1, 5, 7, 11)}
def b13root(p):
    m = p % 12
    return "D" if m == 1 and p > 1 else "C" if m == 0 else SYM[m - 1]
table = []
for p in P:
    if p > 113: break
    table.append({"p": p, "mod12": p % 12, "root13": b13root(p), "rep": rep(p) if p > 3 else None})

# carryless side
def cstr(coeffs, p): return "".join(SYM[(c or p) - 1] for c in coeffs)
carry_bad, carry_rows = 0, []
for p in P:
    if p > 2000: break
    roots = [r for r in range(p) if (r * r - 3) % p == 0]
    kind = "square" if p in (2, 3) else ("splits" if roots else "stays")
    world = "square" if p in (2, 3) else ("splits" if p % 12 in (1, 11) else "stays")
    carry_bad += kind != world
    if p <= 31:
        row = {"p": p, "number": cstr([1, 0, (-3) % p], p), "kind": kind}
        if roots:
            r = roots[0]; row["factors"] = [cstr([1, (-r) % p], p), cstr([1, r % p], p)]
        table_rep = rep(p) if p > 3 else None
        if table_rep and kind == "splits":
            a, b, _ = table_rep; row["rep"] = table_rep; row["a_over_b"] = a * pow(b, -1, p) % p
        carry_rows.append(row)
ab_ok = all(((a * pow(b, -1, p)) ** 2 - 3) % p == 0 for p in P[2:3000] if p % 12 in (1, 11) for a, b, _ in [rep(p)])

# the 67s and 97s
d = json.load(open(os.path.join(HERE, "clock60.json")))
fam = {}
for f, v in d["families"].items():
    ks = [r["k"] for r in v["rows"]]
    val = (lambda k: 2 ** k + 3) if f == "67s" else (lambda k: 3 * 2 ** k + 1)
    rows = []
    for k in ks:
        p = val(k)
        if p <= 3: continue
        kind = "splits" if p % 12 in (1, 11) else "stays"
        rows.append({"k": k, "kind": kind, "rep": rep(p) if (p < 10 ** 7 and kind == "splits") else None, "p": p if p < 10 ** 12 else None})
    fam[f] = {"rows": rows, "splits": sum(1 for r in rows if r["kind"] == "splits"), "stays": sum(1 for r in rows if r["kind"] == "stays")}
fam["67s"]["odd_k_iff_split"] = all((r["k"] % 2 == 1) == (r["kind"] == "splits") for r in fam["67s"]["rows"] if r["k"] >= 2)
# sieve prediction: share of surviving exponents that are odd
K = 200000
ps = [p for p in range(5, 3000) if sv[p]]
alive = bytearray([1]) * (K + 1); alive[0] = alive[1] = 0
for p in ps:
    o, v = 1, 2 % p
    while v != 1: v = v * 2 % p; o += 1
    v = 1
    for k in range(o):
        if (v + 3) % p == 0:
            for j in range(k, K + 1, o): alive[j] = 0
        v = v * 2 % p
odd = sum(alive[k] for k in range(3, K + 1, 2)); even = sum(alive[k] for k in range(2, K + 1, 2))
fam["67s"]["sieve_odd_share"] = odd / (odd + even)
fam["67s"]["k_1_mod_4_survivors"] = sum(alive[k] for k in range(5, K + 1, 4))
squares = [k for k in range(0, 2001) if isqrt(3 * 2 ** k + 1) ** 2 == 3 * 2 ** k + 1]

out = {"law_mismatches_5_to_50000": law_bad, "counts_to_1m": counts, "table": table,
       "carry_mismatches_to_2000": carry_bad, "carry_rows": carry_rows, "a_over_b_ok": ab_ok,
       "families": fam, "squares_3_2k_plus_1": squares}
json.dump(out, open(os.path.join(HERE, "root3.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "root3"), exist_ok=True)
open(os.path.join(HERE, "..", "root3", "data.js"), "w").write("window.ROOT3=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("law mismatches:", law_bad, "| counts:", counts, "| carry mismatches:", carry_bad, "| a/b ok:", ab_ok)
for f in fam: print(f, {k: v for k, v in fam[f].items() if k != "rows"})
print("3*2^k+1 squares:", squares)
for r in carry_rows: print(r)
