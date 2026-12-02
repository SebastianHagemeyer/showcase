"""6n + 1 and 6n - 1 in binary: the data behind the page sixn/.

  python sixn.py     (writes sixn.json and ../sixn/data.js)
"""
import json, math, os, sys
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from echo_last_only import info
out = {}
# 1. the wheels: mark each of 1..m with a 1 if it shares no factor with m. m = 6 gives 6n +- 1.
wheels = []
for m, ps in ((2, [2]), (6, [2, 3]), (30, [2, 3, 5]), (210, [2, 3, 5, 7])):
    blk = "".join("1" if math.gcd(k, m) == 1 else "0" for k in range(1, m + 1)); val = int(blk, 2)
    pad = blk.zfill((len(blk) + 2) // 3 * 3); octal = "".join(str(int(pad[i:i + 3], 2)) for i in range(0, len(pad), 3))
    L, w, deep = info(val)
    wheels.append({"m": m, "primes": ps, "block": blk if m <= 30 else blk[:60] + "...", "value": str(val) if m <= 30 else None, "octal": octal if m <= 30 else None,
                   "ones": blk.count("1"), "share": blk.count("1") / m, "depth": w, "echo": "echo" if deep == 99 else ("none" if deep == 0 else "level after %d" % deep)})
out["wheels"] = wheels
# 2. the site's families: which rows are 6n + 1, which 6n - 1? The remainder by 6 always repeats.
def period(seq):
    for p in range(1, len(seq) // 3):
        if all(seq[i] == seq[i + p] for i in range(len(seq) - p)): return p
def prefix(block, n):
    x = 0; rows = []
    for i in range(n): x = 2 * x + int(block[i % len(block)]); rows.append(x)
    return rows
N = 720
fams = [("The 67s", "2^k + 3", [2 ** k + 3 for k in range(1, N)]),
        ("The 97s", "3 x 2^k + 1", [3 * 2 ** k + 1 for k in range(1, N)]),
        ("The 1null1s", "2^k + 1", [2 ** k + 1 for k in range(1, N)]),
        ("All ones", "2^k - 1", [2 ** k - 1 for k in range(1, N)]),
        ("The 0101s", "bits 10 on repeat", prefix("10", N)),
        ("The 111000s", "bits 111000 on repeat", prefix("111000", N)),
        ("The 000111s", "bits 000111 on repeat", prefix("000111", N)),
        ("The 666s", "bits 1010011010 on repeat", prefix("1010011010", N)),
        ("107 in base 8, on repeat", "bits 001000111 on repeat", prefix("001000111", N)),
        ("The wheel itself", "bits 100010 on repeat", prefix("100010", N))]
rows = []
for name, how, seq in fams:
    r = [x % 6 for x in seq][40:]; p = period(r); cyc = r[:p]
    rows.append({"name": name, "how": how, "period": p, "cycle": cyc, "plus": cyc.count(1) / p, "minus": cyc.count(5) / p, "first": [str(x) for x in seq[:8]]})
out["families"] = rows
# 3. how many 6n +- 1 numbers are prime, and the race between the two kinds
isp = bytearray(10 ** 6 + 1)
for p in primerange(2, 10 ** 6 + 1): isp[p] = 1
cnt = []
for e in range(2, 7):
    X = 10 ** e; cand = [k for k in range(5, X + 1) if k % 6 in (1, 5)]
    cnt.append({"upto": X, "candidates": len(cand), "primes": sum(isp[k] for k in cand), "plus": sum(isp[k] for k in cand if k % 6 == 1), "minus": sum(isp[k] for k in cand if k % 6 == 5)})
out["counts"] = cnt
lead = 0; run = 0
for k in range(5, 10 ** 6 + 1):
    if isp[k]: run += 1 if k % 6 == 5 else -1
    if isp[k] and run > 0: lead += 1
out["race"] = {"minus_ahead_share": lead / sum(isp[5:])}
# 4. facts used in the text, checked
out["checks"] = {"drop_last_bit": all((((k >> 1) % 3 == 0) == (k % 6 == 1)) and (((k >> 1) % 3 == 2) == (k % 6 == 5)) for k in range(1, 100000, 2)),
                 "base4_digit_sum": all((sum(int(c) for c in __import__("numpy").base_repr(k, 4)) % 3) == k % 3 for k in range(1, 20000)),
                 "34_last_digit_only": info(34)[2] == 1, "71_is": 71 % 6, "666_is": 666 % 6}
json.dump(out, open(os.path.join(HERE, "sixn.json"), "w"))
open(os.path.join(HERE, "..", "sixn", "data.js"), "w").write("window.SIXN=" + json.dumps(out, separators=(",", ":")) + ";\n")
for w in wheels: print(w)
for r in rows: print(r["name"], "| period", r["period"], "| cycle", r["cycle"], "| 6n+1 %.2f 6n-1 %.2f" % (r["plus"], r["minus"]), "| first", r["first"])
print(cnt); print(out["race"], out["checks"])
