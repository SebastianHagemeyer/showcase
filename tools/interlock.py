"""Figures for Blocks That Interlock (interlock/).

A family here is a string of bits, one more bit per row, each row read as an ordinary number.
The echo pages build the string by repeating one block. This tool builds it from two blocks.

Way 1, still repeating (so the echo page's rule applies):
  zip    the two blocks dealt alternately, a bit from each (blocks of the same length)
  join   one block after the other
Way 2, never repeating: the two blocks laid down in an order that never repeats
  Thue-Morse order   A, then at each step everything so far again with A and B swapped: A B B A B A A B
  Fibonacci order    each stage is the last stage followed by the one before:           A B A A B A B A
and counted to 2^22 rows, with seeded random bits for comparison. Every pair of different 8-bit
no-echo blocks is also run in both orders, to 2^18 rows.

  python interlock.py     (writes ../interlock/data.js, window.INTERLOCK)
"""
import json, math, os, random
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
P = 4; M = 10 ** P; TOPK = 22; N = 1 << TOPK

def loop_counts(block):
    L = len(block); cyc = L * (4 * 5 ** P) // math.gcd(L, 4 * 5 ** P); skip = 4 * L + P
    bits = [int(ch) for ch in block]; c = [[0] * 10 for _ in range(P)]; v = 0
    for i in range(skip + cyc):
        v = (2 * v + bits[i % L]) % M
        if i >= skip:
            x = v
            for p in range(P):
                c[p][x % 10] += 1; x //= 10
    return cyc, c

def kind(block):
    rows, c = loop_counts(block); lev = [len(set(r)) == 1 for r in c]
    return "silent" if all(lev) else "past" if all(lev[1:]) else "echo"

zipb = lambda a, b: "".join(x + y for x, y in zip(a, b))
flip = lambda a: "".join("1" if x == "0" else "0" for x in a)

# ---- way 1 ----
opp = []
for L in range(1, 9):
    k = Counter(); fives = 0
    for n in range(1 << (L - 1), 1 << L):
        a = format(n, "b"); z = zipb(a, flip(a)); kd = kind(z); five = int(z, 2) % 5 == 0
        k[kd] += 1; fives += five
        assert (kd == "silent") == (L % 2 == 0 and not five), z      # the rule, every time
    opp.append({"bits": L, "blocks": 1 << (L - 1), "silent": k["silent"], "fives": fives})
S8 = [format(n, "b") for n in range(128, 256) if kind(format(n, "b")) == "silent"]
def pairs(make):
    k = Counter(); fives = 0
    for a in S8:
        for b in S8:
            z = make(a, b); kd = kind(z); five = int(z, 2) % 5 == 0
            k[kd] += 1; fives += five
            assert (kd == "silent") == (not five), z
    return {"pairs": len(S8) ** 2, "silent": k["silent"], "fives": fives}
join8 = pairs(lambda a, b: a + b); zip8 = pairs(zipb)
assert zipb("10", "01") == "1001" and zipb("10", "10") == "1100"

# ---- way 2 ----
def thue(n): return [bin(i).count("1") & 1 for i in range(n)]
def fib(n):
    a, b = "0", "01"                       # 0 is block A, 1 is block B:  A, AB, ABA, ABAAB ...
    while len(b) < n: a, b = b, b + a
    return [int(ch) for ch in b[:n]]
def lay(order, A, B):
    out = []
    for o in order:
        out.extend(B if o else A)
        if len(out) >= N: break
    return out[:N]
MARKS = [1 << k for k in range(10, TOPK + 1)]
def run(bits):
    """Counts of each digit in each place; the gap in each place at every mark; the counts at the end."""
    c = [[0] * 10 for _ in range(P)]; v = 0; gaps = []; mi = 0; snaps = {}
    for i, b in enumerate(bits):
        v = (2 * v + b) % M; x = v
        for p in range(P):
            c[p][x % 10] += 1; x //= 10
        if i + 1 == MARKS[mi] if mi < len(MARKS) else False:
            gaps.append([round((max(r) - min(r)) / (i + 1) * 100, 5) for r in c]); mi += 1
        if (i + 1) & i == 0 and i + 1 >= 64: snaps[i + 1] = list(c[0])
    return gaps, c, snaps
tm, fw = thue(N), fib(N); rng = random.Random(7)
bit = lambda s: [int(ch) for ch in s]
never = {}
for name, A, B in (("9 and 12", "1001", "1100"), ("9 and 8", "1001", "1000"), ("1 and 0", "1", "0")):
    row = {}
    for oname, order in (("thue", tm), ("fib", fw)):
        g, c, snaps = run(lay(order, bit(A), bit(B)))
        row[oname] = {"gaps": g, "tone5": [round(abs(sum(r[0::2]) - sum(r[1::2])) / N, 5) for r in c]}
        if name == "1 and 0" and oname == "thue": tm_counts, tm_snaps = c, snaps
    never[name] = row
g, c, _ = run([int(rng.random() < .5) for _ in range(N)]); never["random bits"] = {"gaps": g}

# every pair of different 8-bit no-echo blocks, in both orders, last digit only, to 2^18 rows
import numpy as np
def pair_test(order):
    L, K = 8, 18; pr = [(a, b) for a in S8 for b in S8 if a != b]; k = len(pr)
    A = np.array([[int(ch) for ch in a] for a, b in pr], dtype=np.int64); B = np.array([[int(ch) for ch in b] for a, b in pr], dtype=np.int64)
    v = np.zeros(k, dtype=np.int64); c = np.zeros((k, 10), dtype=np.int64); idx = np.arange(k)
    for j in range((1 << K) // L):
        blk = B if order[j] else A
        for i in range(L):
            v = (2 * v + blk[:, i]) % 10; c[idx, v] += 1
    gap = (c.max(axis=1) - c.min(axis=1)) / (1 << K) * 100
    five = np.array([(int(a, 2) + int(b, 2)) % 5 == 0 for a, b in pr])     # 2^8 leaves 1 over 5, so the join leaves a + b
    assert all((int(a + b, 2) % 5 == 0) == f for (a, b), f in zip(pr, five))
    return k, gap, five
k, g_tm, five = pair_test(tm); _, g_fib, _ = pair_test(fw)
stuck_tm = g_tm > 1
assert (stuck_tm == five).all(), "Thue-Morse order: the pairs that keep an echo are not exactly the multiples of 5"
assert not (g_fib > 1).any()
pairs8 = {"pairs": k, "rows": 1 << 18, "thue_echo": int(stuck_tm.sum()), "thue_level": int((~stuck_tm).sum()),
          "thue_worst_level": round(float(g_tm[~stuck_tm].max()), 3), "thue_least_echo": round(float(g_tm[stuck_tm].min()), 2),
          "fib_worst": round(float(g_fib.max()), 4)}
g, c139, _ = run(lay(tm, bit("10001011"), bit("10001101")))
pairs8["ex139"] = round(g[-1][0], 2)

# the Thue-Morse bits on their own: the last digit is the same shape at every power of 2 counted
PATTERN = [8, 8, 8, 8, 4, 8, 8, 4, 4, 4]         # sixty-fourths
exact_from = min(n for n in tm_snaps if all(tm_snaps[m] == [q * m // 64 for q in PATTERN] for m in tm_snaps if m >= n))
out = {"rows": N, "marks": MARKS, "opp": opp, "join8": join8, "zip8": zip8, "silent8": len(S8), "pairs8": pairs8, "never": never,
       "thue": {"pattern": PATTERN, "exact_from": exact_from,
                "shares": [[round(x / N * 100, 3) for x in r] for r in tm_counts],
                "tone5": never["1 and 0"]["thue"]["tone5"]}}
with open(os.path.join(HERE, "..", "interlock", "data.js"), "w", encoding="utf-8") as fh:
    fh.write("window.INTERLOCK=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(json.dumps({k: out[k] for k in ("opp", "join8", "zip8", "silent8", "pairs8", "thue")}, indent=None))
for k, r in never.items():
    print(k, {o: (r[o]["gaps"][0], r[o]["gaps"][-1], r[o].get("tone5")) for o in r} if "thue" in r else (r["gaps"][0], r["gaps"][-1]))
