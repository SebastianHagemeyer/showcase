"""Figures for 30, 33 and 63 (selfread/): are the numbers that read as themselves also no-echo numbers?

In the 369 with the 1 at the end, exactly three numbers read as themselves: 30, 33 and 63. All three
also happen to settle to level digits in base ten (the echo pages). This checks whether that is a
general link or a coincidence of the 3s: for every step from 1 to 200 it lists the numbers below
16,384 that read as themselves, looks each one up in the echo count (echo_scan.json), and compares
the share that are no-echo with numbers of the same bit length.

  python selfread.py     (writes ../selfread/data.js, window.SELFREAD)
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
scan = json.load(open(os.path.join(HERE, "echo_scan.json"), encoding="utf-8"))
fam = {f["n"]: f for f in scan["fams"]}
TOP = scan["top"]

def kind(n):
    g = fam[n]["gaps"]                       # gap between commonest and rarest digit, last place first
    if all(x == 0 for x in g): return "no echo anywhere"
    for w in (1, 2, 3):
        if all(x == 0 for x in g[w:]): return "level after %d" % w
    return "echoes"
def step(x, m):
    L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1))
    return sum(m * (k + 1) for k in range(L) if s >> k & 1)

STEPS = 200
selfs = [(m, n) for m in range(1, STEPS + 1) for n in range(1, TOP + 1) if step(n, m) == n]
non = sum(1 for m, n in selfs if kind(n) != "echoes")
share_by_len = {}
for L in range(1, TOP.bit_length() + 1):
    pool = range(1 << (L - 1), min(1 << L, TOP + 1))
    share_by_len[L] = sum(1 for x in pool if kind(x) != "echoes") / len(pool)
expected = sum(share_by_len[n.bit_length()] for m, n in selfs)
var = sum(share_by_len[n.bit_length()] * (1 - share_by_len[n.bit_length()]) for m, n in selfs)
counts = {}
for x in range(1, TOP + 1):
    counts[kind(x)] = counts.get(kind(x), 0) + 1
small = sum(1 for x in range(1, 64) if kind(x) != "echoes")
out = {"top": TOP, "steps": STEPS,
       "three": [{"n": n, "kind": kind(n), "block": fam[n]["block"]} for n in (30, 33, 63)],
       "counts": counts, "small_non": small,
       "all_steps": {"self_readers": len(selfs), "non_echo": non, "expected": round(expected, 1), "spread": round(math.sqrt(var), 1)},
       "step3": [{"n": n, "kind": kind(n)} for m, n in selfs if m == 3]}
dst = os.path.join(HERE, "..", "selfread", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.SELFREAD=" + json.dumps(out, separators=(",", ":")) + ";" + chr(10))
print(json.dumps(out, indent=1))
