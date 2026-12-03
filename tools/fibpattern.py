"""The Fibonacci Pattern (fibpattern/).

Read a number's binary string with places worth the Fibonacci numbers 1, 2, 3, 5, 8, 13 ... and
keep translating the answer. There are three ways to line the two rows up:

  neither    binary 1 2 4 8        places 1 2 3 5 8
  binary     binary 2 4 8 ... 1    places 1 2 3 5 8        (binary's 1 at the end, as on oneend/)
  family     binary 1 2 4 8        places 2 3 5 8 ... 1    (the places' 1 at the end, as on threeend/)

Moving both pairs every bit with the place it started on, so it is "neither" again (checked).

For each line-up this follows every number up to a million to where it ends, and runs the finite
check behind the list of endings: a number 7 bits long is at least 64, and the first 7 places add
up to 53, so every chain drops below 64, and those 63 numbers are all followed.

It also measures the sorted picture drawn on the page. The odd number 2(256 r + c) + 1 has a reading
that splits into what its column adds plus what its row adds. This counts how many different
amounts the 256 columns and the 255 full rows add, how many rows have a twin (another row adding
exactly the same), and the steps between neighbouring row amounts. The plain 369 with binary's 1
at the end is measured the same way for comparison.

  python fibpattern.py     (writes ../fibpattern/data.js, window.FIBPAT)
"""
import json, os
from collections import Counter

LIMIT = 1_000_000
W = R = 256
FIB = [1, 2]
while len(FIB) < 420:
    FIB.append(FIB[-1] + FIB[-2])

def bits(x):
    return [x >> k & 1 for k in range(x.bit_length())]
def moved(v):
    return v[1:] + v[:1]
def reader(place, move_bits, move_places):
    def read(x):
        b = bits(x); v = [place(k) for k in range(len(b))]
        if move_bits: b = moved(b)
        if move_places: v = moved(v)
        return sum(p for p, q in zip(v, b) if q)
    return read

fib = lambda k: FIB[k]
LINEUPS = [("neither", "neither moved", "1 2 4 8", "1 2 3 5 8", reader(fib, False, False)),
           ("binary", "binary's 1 at the end", "2 4 8 ... 1", "1 2 3 5 8", reader(fib, True, False)),
           ("family", "Fibonacci's 1 at the end", "1 2 4 8", "2 3 5 8 ... 1", reader(fib, False, True))]
both = reader(fib, True, True)
SHOW = [13, 21, 33, 42, 67]

def endings(read, top):
    home, tally = {}, Counter()
    for n in range(1, top + 1):
        path, x = [], n
        while x not in home and x not in path:
            path.append(x); x = read(x)
        if x in home:
            end = home[x]
        else:
            cyc = path[path.index(x):]; i = cyc.index(min(cyc)); end = tuple(cyc[i:] + cyc[:i])
        for p in path:
            home[p] = end
        tally[end] += 1
    return tally, home

def sorted_stats(read):
    V = [[read(2 * (W * r + c) + 1) for c in range(W)] for r in range(R)]
    A = [V[1][c] - V[1][0] for c in range(W)]
    B = [V[r][0] for r in range(R)]
    assert all(V[r][c] == A[c] + B[r] for r in range(1, R) for c in range(W))    # the split is exact
    dA = sorted(set(A)); dB = sorted(set(B[1:])); cB = Counter(B[1:]); cA = Counter(A)
    return {"col_distinct": len(dA), "col_lo": dA[0], "col_hi": dA[-1],
            "col_twins": sum(c for c in cA.values() if c > 1),
            "row_distinct": len(dB), "row_lo": dB[0], "row_hi": dB[-1],
            "row_twins": sum(c for c in cB.values() if c > 1), "row_group": max(cB.values()),
            "row_steps": sorted(Counter(b - a for a, b in zip(dB, dB[1:])).items()),
            "readings": len({v for row in V for v in row})}

# every number of 7 bits or more reads as something smaller
for L in range(7, 401):
    assert sum(FIB[:L]) < 1 << (L - 1)
WANT = {"neither": {(1,), (2,), (3,)}, "binary": {(1,), (3,), (5,)}, "family": {(1,), (3,)}}

out = {"limit": LIMIT, "show": SHOW, "lineups": []}
for key, label, bn, pn, read in LINEUPS:
    small, _ = endings(read, 63)
    assert set(small) == WANT[key], (key, small)
    tally, home = endings(read, LIMIT)
    assert set(tally) == WANT[key]
    st = sorted_stats(read)
    row = {"key": key, "label": label, "binary": bn, "places": pn, "reads": [read(n) for n in SHOW],
           "ends": [{"loop": list(e), "count": c} for e, c in tally.most_common()], "sorted": st}
    if key == "family":                 # how close to half and half, length by length
        row["by_length"] = [{"bits": L, "share1": sum(home[n] == (1,) for n in range(1 << (L - 1), 1 << L)) / (1 << (L - 1))} for L in range(8, 20)]
    out["lineups"].append(row)
    print(label, [(e, c) for e, c in tally.most_common()], st)
assert all(both(n) == LINEUPS[0][4](n) for n in range(1, LIMIT + 1))

# the plain 369 with binary's 1 at the end, for comparison
out["plain369"] = sorted_stats(reader(lambda k: 3 * (k + 1), True, False))
print("369", out["plain369"])

dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fibpattern", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.FIBPAT=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote", os.path.normpath(dst))
