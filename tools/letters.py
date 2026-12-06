"""Data for letters/: a 5 x 5 alphabet found in the prime projections picture.

Reads the GPU letter search (gpusearch.py with G5FILE=letters5.json LETTERS=1: s5.npy + meta.json),
the wall proofs (letters_walls.json) and the alphabet (letters5.json) from the search folder,
and writes letters/data.js: for each letter and colour, how many perfect copies (shape plus a clean
24-square border), up to 40 of them, the proven wall, and the nearest copy if none is perfect.

usage: python tools/letters.py <glyph_search folder>
"""
import json, math, os, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
R = os.path.join(SRC, "results")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "letters", "data.js")
M = json.load(open(os.path.join(R, "letters_0-2M", "meta.json")))
S = np.load(os.path.join(R, "letters_0-2M", "s5.npy"))
F = json.load(open(os.path.join(SRC, "scripts", "letters5.json")))
WL = {(w["letter"], w["ink"]): w for w in json.load(open(os.path.join(R, "letters_walls.json")))}

out = {}
for ch in sorted(F):
    out[ch] = {"rows": F[ch]["rows"]}
    for ink, name in ((1, "g"), (0, "o")):
        idx = [i for i, m in enumerate(M["meta5"]) if m[1] == ch and m[2].startswith("green") == (ink == 1)]
        X = S[np.isin(S[:, 0], idx)]
        per = X[(X[:, 3] == 0) & (X[:, 4] == 24)]
        per = per[np.argsort(per[:, 1])]
        near = X[~((X[:, 3] == 0) & (X[:, 4] == 24))]
        near = near[np.argsort(near[:, 1])]
        out[ch][name] = dict(
            perfect=int(len(per)), oneoff=int(len(near)),
            copies=[[int(t), int(c)] for t, c in per[:40, 1:3]],
            nearest=[[int(t), int(c), int(d), int(cl)] for t, c, d, cl in near[:5, 1:5]] if len(per) == 0 else [],
            wall=WL[(ch, ink)]["perfect_wall"])
data = dict(upto=int(M["upto"]), letters=out)
open(OUT, "w").write("// Made by tools/letters.py from the GPU letter search. Do not edit.\nconst LT=" +
                     json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes")
