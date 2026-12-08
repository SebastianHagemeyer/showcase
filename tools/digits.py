"""Data for digits/ (Numbers on the Pyramid): where the 3 x 5 digits 0-9 fall in the prime projections.

Reads the GPU digit search (glyph_search results/digits3x5_0-1M: digits.npy + meta.json, made by
scripts/gpudigits.py, every ring to 1,000,000 across the whole ring, both colour ways) and the wall proofs
(results/digits3x5_walls.json, made by scripts/digitwalls.py), and writes digits/data.js:
  for every digit and colour way: the count of perfect copies (digit + clean 20-square border) to 1,000,000,
  the proved wall, the angle range, a histogram of angles (0.1 degree bins, 45 to 63.6), and every copy to
  ring 250,000 for the pyramid (rings stored as steps, squares as ring minus square).

  python tools/digits.py [glyph_search folder]      (a few seconds)
"""
import json, math, os, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "digits", "data.js")
RES = os.path.join(SRC, "results", "digits3x5_0-1M")
M = json.load(open(os.path.join(RES, "meta.json")))
R = np.load(os.path.join(RES, "digits.npy"))
WL = json.load(open(os.path.join(SRC, "results", "digits3x5_walls.json")))
P = R[(R[:, 3] == 0) & (R[:, 4] == R[:, 5])]          # perfect: every digit square right, all 22 border squares clean
PYR = 250_000
A0, A1, BW = 45.0, 63.6, 0.1
NB = int(round((A1 - A0) / BW))

digits = {}
tot = {"g": 0, "o": 0}
for t, name in enumerate(M["names"]):
    d, how = name.split(" ", 1)
    key = "g" if how.startswith("green") else "o"
    X = P[P[:, 0] == t][:, 1:3].astype(np.int64)
    X = X[np.lexsort((X[:, 1], X[:, 0]))]
    n, k = X[:, 0] + 2, X[:, 1] + 1                     # centre square of the digit
    ang = np.degrees(np.arctan(n / k))
    al = k / n
    hist = np.histogram(ang, bins=NB, range=(A0, A1))[0]
    Y = X[X[:, 0] + 2 <= PYR]
    w = WL["digits"][f"{d} {'green' if key == 'g' else 'orange'}"]["wall"]
    near = None
    if w:
        a, b = map(int, w.split("/"))
        near = int((al < a / b + 0.01).sum())
    rec = dict(n=int(len(X)), wall=w, near=near, amin=round(float(ang.min()), 3), amax=round(float(ang.max()), 3),
               first=[int(X[0, 0]), int(X[0, 1])], hist=hist.tolist(),
               pn=int(len(Y)), dt=np.diff(Y[:, 0], prepend=0).tolist(), back=(Y[:, 0] - Y[:, 1]).tolist())
    digits.setdefault(d, {"rows": M["shapes"][d]})[key] = rec
    tot[key] += len(X)

data = dict(upto=int(M["upto"]), pyr=PYR, a0=A0, a1=A1, bw=BW, ng=tot["g"], no=tot["o"],
            order=list("0123456789"), digits=digits, amax_pairs=WL["amax"])
open(OUT, "w", encoding="utf-8").write("// Made by tools/digits.py from the GPU digit search. Do not edit.\nconst DG=" +
                                        json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes;", tot, "perfect copies;",
      sum(digits[d][k]["pn"] for d in digits for k in "go"), "on the pyramid to", PYR)
for d in data["order"]:
    print(d, {k: (digits[d][k]["n"], digits[d][k]["wall"], digits[d][k]["near"]) for k in "go"})
