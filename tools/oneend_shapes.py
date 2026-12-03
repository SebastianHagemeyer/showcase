"""The numbers that read as themselves (oneend/, and two entries on proofs/).

With the 1's place at the end, a number L bits long with bits b1 (the 1's bit) ... bL reads, in the
system with places m, 2m, 3m ..., as
    m * ( 1*b2 + 2*b3 + ... + (L-1)*bL + L*b1 ).
This lists, for the 369 families and for every step from 1 to 12, the numbers that read as
themselves, and checks three shapes with exact arithmetic for every step up to 200:
    all 1s            2^L - 1        reads as  m * L(L+1)/2
    all 1s then a 0   2^L - 2        reads as  m * (L-1)L/2
    a 1 at each end   2^(L-1) + 1    reads as  m * (2L - 1)
It also runs the finite check the proof needs: in the plain 369 every number of 8 bits or more reads
as something smaller, so every chain ends among the numbers below 128, and those are all followed.

  python oneend_shapes.py     (writes ../oneend/shapes.js, window.ONESHAPES)
"""
import json, os

M1 = [1, 3, 6, 9] + [d + x for d in range(10, 400, 10) for x in (3, 5, 8)]
def step(x, place):
    L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1))
    return sum(place(k) for k in range(L) if s >> k & 1)
def shape(n):
    b = bin(n)[2:]
    if set(b) == {"1"}: return "all 1s"
    if len(b) > 1 and b[-1] == "0" and set(b[:-1]) == {"1"}: return "all 1s then a 0"
    if len(b) > 1 and b[0] == "1" and b[-1] == "1" and set(b[1:-1]) <= {"0"}: return "a 1 at each end"
    return ""

fams = [("3 6 9 12", "the plain 369", lambda k: 3 * (k + 1)), ("3 6 9 13", "one bump, at 13", lambda k: 3 * (k + 1) + (k == 3)),
        ("1 3 6 9 13", "a 1 in front", lambda k: M1[k]), ("7 14 21", "the 7 14 21", lambda k: 7 * (k + 1))]
fams += [("%ds" % m, "places %d, %d, %d" % (m, 2 * m, 3 * m), (lambda k, m=m: m * (k + 1))) for m in (1, 2, 4, 5, 6, 8, 9, 10, 11, 12)]
rows = []
for name, label, place in fams:
    fixed = [n for n in range(1, 20000) if step(n, place) == n]
    rows.append({"name": name, "label": label,
                 "fixed": [{"n": n, "bits": bin(n)[2:], "shape": shape(n), "pos": (n - 1) // 2 if n % 2 else None} for n in fixed]})
    print(name, [(f["n"], f["bits"], f["shape"]) for f in rows[-1]["fixed"]])

STEPS, LENGTHS = 200, 60
shapes = {"all 1s": [], "all 1s then a 0": [], "a 1 at each end": []}
for m in range(1, STEPS + 1):
    for L in range(1, LENGTHS + 1):
        if m * L * (L + 1) == 2 * (2 ** L - 1): shapes["all 1s"].append({"m": m, "n": 2 ** L - 1, "L": L})
        if L >= 2 and m * (L - 1) * L == 2 * (2 ** L - 2): shapes["all 1s then a 0"].append({"m": m, "n": 2 ** L - 2, "L": L})
        if L >= 2 and m * (2 * L - 1) == 2 ** (L - 1) + 1: shapes["a 1 at each end"].append({"m": m, "n": 2 ** (L - 1) + 1, "L": L})
print(shapes)

# the finite check behind the proof, plain 369
p3 = lambda k: 3 * (k + 1)
assert all(3 * L * (L + 1) // 2 < 2 ** (L - 1) for L in range(8, 400))       # 8 bits or more: the reading is smaller
assert all(step(n, p3) < 128 for n in range(1, 128))                          # below 128 stays below 128
ends = set()
for n in range(1, 128):
    seen = []; x = n
    while x not in seen:
        seen.append(x); x = step(x, p3)
    loop = seen[seen.index(x):]; i = loop.index(min(loop)); ends.add(tuple(loop[i:] + loop[:i]))
assert ends == {(30,), (33,), (63,), (27, 39, 42)}, ends
print("finite check passes:", sorted(ends))
out = {"rows": rows, "shapes": shapes, "steps": STEPS, "lengths": LENGTHS}
dst = os.path.join(os.path.dirname(__file__), "..", "oneend", "shapes.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.ONESHAPES=" + json.dumps(out, separators=(",", ":")) + ";\n")
