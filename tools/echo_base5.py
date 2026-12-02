"""The 5 inside ten: the echo families written in base 5.

1. For chosen numbers: the share of each digit in each of the last five base 5 places, the base 5 depth
   (deepest uneven base 5 place), and the loop of the last decimal digit.
2. For every number to TOP: is the deepest uneven base 5 place at most the depth w from the rule, and how often exactly w?
3. For the 5,504 numbers with no echo anywhere: level in every base 5 place, and half ones in base 2?

  python echo_base5.py     (writes echo_base5.json and ../echo/five.js)
"""
import json, os
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
J = 5
def v5(x):
    c = 0
    while x % 5 == 0: x //= 5; c += 1
    return c
def prim(b):
    for p in range(1, len(b) + 1):
        if len(b) % p == 0 and b == b[:p] * (len(b) // p): return b[:p]
def base5(n):
    d = ""
    while n: d = str(n % 5) + d; n //= 5
    return d or "0"
def fam5(k):
    blk = prim(bin(k)[2:]); L = len(blk); bits = [int(c) for c in blk]; P = int(blk, 2); M = 5 ** J
    w = v5(P) + (0 if L % 4 == 0 else 1 + v5(L))
    x = n = 0
    for _ in range(4 * L): x = (2 * x + bits[n % L]) % M; n += 1
    start = (x, n % L); cnt = [[0] * 5 for _ in range(J)]; ln = 0
    while True:
        y = x
        for j in range(J): cnt[j][y % 5] += 1; y //= 5
        x = (2 * x + bits[n % L]) % M; n += 1; ln += 1
        if (x, n % L) == start: break
    deep5 = max([j + 1 for j in range(J) if len(set(cnt[j])) > 1], default=0)
    return blk, L, w, cnt, ln, deep5
def last10(k, cap=400):
    blk = prim(bin(k)[2:]); L = len(blk); bits = [int(c) for c in blk]; x = n = 0
    for _ in range(8 * L): x = (2 * x + bits[n % L]) % 100; n += 1      # two digits carry the 5 underneath
    start = (x, n % L); seq = []
    while True:
        seq.append(x % 10); x = (2 * x + bits[n % L]) % 100; n += 1
        if (x, n % L) == start or len(seq) >= cap: break
    return seq
out = {"places": J, "examples": []}
for k in (9, 2222, 8, 7, 33, 666):
    blk, L, w, cnt, ln, d5 = fam5(k); seq = last10(k)
    out["examples"].append({"n": k, "base5": base5(k), "block": blk, "w": w, "deep5": d5, "shares": [[c / ln for c in row] for row in cnt],
                            "last_loop": seq[:60], "last_loop_len": len(seq), "last_counts": [seq.count(d) for d in range(10)]})
    print(k, "base 5:", base5(k), "| depth", w, "| deepest uneven base 5 place", d5, "| last base 5 digit shares", [round(c / ln, 3) for c in cnt[0]], "| last decimal digit loop", len(seq), "".join(map(str, seq[:40])))
TOP = 4095; tab = Counter(); viol = 0; exact = 0; tested = 0
for k in range(1, TOP + 1):
    blk, L, w, cnt, ln, d5 = fam5(k)
    if w >= J: continue
    tested += 1; tab[(w, d5)] += 1
    if d5 > w: viol += 1
    if d5 == w: exact += 1
out["all"] = {"top": TOP, "tested": tested, "deeper_than_w": viol, "exactly_w": exact, "table": {"%d,%d" % k: v for k, v in sorted(tab.items())}}
print(out["all"])
T = [int(l.split()[1]) for l in open(os.path.join(HERE, "..", "echo", "b-file.txt"))]
lv = sum(1 for k in T if fam5(k)[5] == 0); bal = sum(1 for k in T if (lambda b: b.count("1") * 2 == len(b))(prim(bin(k)[2:])))
out["no_echo"] = {"count": len(T), "level_in_base5": lv, "balanced_in_base2": bal}
print(out["no_echo"])
ob = os.path.join(HERE, "echo_other_bases.json")
if os.path.exists(ob): out["other_bases"] = json.load(open(ob))
json.dump(out, open(os.path.join(HERE, "echo_base5.json"), "w"))
open(os.path.join(HERE, "..", "echo", "five.js"), "w").write("window.FIVE=" + json.dumps(out, separators=(",", ":")) + ";\n")
