"""Data for alphabet/: where the 5 x 5 letters of letters/ fall on the pyramid, and the M and W stamp.

Reads the GPU letter search (letters_0-2M: s5.npy + meta.json) and the alphabet (letters5.json) from the
glyph search folder, the proven walls from letters/data.js, and writes alphabet/data.js:
  every perfect copy (letter + clean 24-square border) of every letter in both colours, to ring 2,000,000,
  and for a few letters the "painter" of each of the 49 squares: the simplest fraction a/b, a dividing
  the ring and b the square, with 1 < a/b < ring/square, that makes the square green (none: orange).

  python tools/alphabet.py [glyph_search folder]      (about a minute)
"""
import json, math, os, sys
from bisect import bisect_right
from collections import Counter
from math import gcd
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "alphabet", "data.js")
M = json.load(open(os.path.join(SRC, "results", "letters_0-2M", "meta.json")))
S = np.load(os.path.join(SRC, "results", "letters_0-2M", "s5.npy"))
F = json.load(open(os.path.join(SRC, "scripts", "letters5.json")))
s = open(os.path.join(ROOT, "letters", "data.js"), encoding="utf-8").read()
LT = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
P = S[(S[:, 3] == 0) & (S[:, 4] == 24)]          # perfect: no wrong letter square, all 24 border squares clean
meta = M["meta5"]

def copies(ch, green):
    idx = [i for i, m in enumerate(meta) if m[1] == ch and m[2].startswith("green") == green]
    X = P[np.isin(P[:, 0], idx)][:, 1:3].astype(np.int64)
    return X[np.lexsort((X[:, 1], X[:, 0]))]       # by ring, then square

def divs(x):
    d, b, i = [], [], 1
    while i * i <= x:
        if x % i == 0:
            d.append(i)
            if i * i != x: b.append(x // i)
        i += 1
    return d + b[::-1]
def painter(n, k):
    dn = divs(n)
    for b in divs(k):
        i = bisect_right(dn, b)
        if i < len(dn) and dn[i] * k < b * n:
            a = dn[i]; g = gcd(a, b); return f"{a // g}/{b // g}"
    return ""
def paintmap(X, N=600):
    sel = X[np.linspace(0, len(X) - 1, min(N, len(X))).astype(int)]
    cells = []
    for i in range(7):
        row = []
        for j in range(7):
            c = Counter(painter(int(t) - 1 + i, int(k) - 1 + j) for t, k in sel)
            lab, v = c.most_common(1)[0]
            row.append([lab, round(v / len(sel) * 100), round(c[""] / len(sel) * 100)])
        cells.append(row)
    return dict(n=int(len(X)), sampled=int(len(sel)), cells=cells)

letters, allang = {}, {"g": [], "o": []}
for ch in sorted(F):
    d = {"rows": F[ch]["rows"]}
    for key, green in (("g", True), ("o", False)):
        X = copies(ch, green)
        t, k = X[:, 0], X[:, 1]
        # stored compactly: rings as steps from the one before, squares as ring minus square
        d[key] = dict(n=int(len(X)), dt=np.diff(t, prepend=0).tolist(), back=(t - k).tolist(),
                      wall=LT["letters"][ch][key]["wall"])
        allang[key] += [math.degrees(math.atan((a + 2) / (b + 2))) for a, b in X]
    letters[ch] = d

# the M and W stamp: how many orange-on-green copies have every square the two small rules need
def stamp(X, four):   # rings top-1, top+2, top+5 multiples of 3; ring top+four a multiple of 4; square c = 1 mod 6
    t, c = X[:, 0], X[:, 1]
    return int((((t - 1) % 3 == 0) & ((t + four) % 4 == 0) & (c % 6 == 1)).sum())
Mo, Wo, Mg = copies("M", False), copies("W", False), copies("M", True)
L23 = math.degrees(math.atan(1.5))
past23 = lambda X: int((np.degrees(np.arctan((X[:, 0] + 2) / (X[:, 1] + 2))) > L23).sum())
data = dict(
    upto=int(M["upto"]), letters=letters,
    ng=len(allang["g"]), no=len(allang["o"]),
    gmax=round(max(allang["g"]), 3), gmin=round(min(allang["g"]), 3),
    omax=round(max(allang["o"]), 3), omin=round(min(allang["o"]), 3),
    paint={"Mo": paintmap(Mo), "Wo": paintmap(Wo), "Ho": paintmap(copies("H", False)), "Mg": paintmap(Mg)},
    stampM=stamp(Mo, 1), stampW=stamp(Wo, 3), past23M=past23(Mo), past23W=past23(Wo),
    c6M=int((Mo[:, 1] % 6 == 1).sum()), c6W=int((Wo[:, 1] % 6 == 1).sum()))
open(OUT, "w", encoding="utf-8").write("// Made by tools/alphabet.py from the GPU letter search. Do not edit.\nconst AB=" +
                                        json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes;", data["ng"], "green,", data["no"], "orange;",
      "stamp M", data["stampM"], "of", len(Mo), "W", data["stampW"], "of", len(Wo), "; c=1 mod 6:", data["c6M"], data["c6W"])
