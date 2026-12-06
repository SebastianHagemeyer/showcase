"""Data for vertebra/: the vertebra (the explorer's "hipbones") and the pinwheel, two shapes either side of 2/3.

Reads the GPU motif search for the vertebra (gpumotif.py: motif.npy + meta.json, rings to 2,000,000) and
the pinwheel copies from the main GPU search (s5.npy + meta.json), and writes vertebra/data.js.

usage: python tools/vertebra.py <glyph_search folder>
"""
import json, math, os, sys
import numpy as np
from sympy import factorint, isprime

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
R = os.path.join(SRC, "results")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vertebra", "data.js")

VM = json.load(open(os.path.join(R, "hipbones_0-2M", "meta.json")))
V = np.load(os.path.join(R, "hipbones_0-2M", "motif.npy"))
UP = int(VM["upto"])
ex = V[V[:, 2] == 0]; one = V[V[:, 2] == 1]

def fac(n): return " x ".join(f"{p}^{e}" if e > 1 else str(p) for p, e in sorted(factorint(int(n)).items()))
bands = []
for t in sorted(set(ex[:, 0].tolist())):
    xs = sorted(ex[ex[:, 0] == t][:, 1].tolist())
    bands.append(dict(p=t, p6=t + 6, prime=bool(isprime(t) and isprime(t + 6)),
                      rows=[fac(t + r) for r in range(1, 6)], squares=xs,
                      sides=sum(1 for x in xs if isprime(x) and isprime(x + 10))))
pairs = sum(1 for p in range(11, UP, 12) if isprime(p) and isprime(p + 6))

PM = json.load(open(os.path.join(R, "gpu_0-10M", "meta.json")))
S = np.load(os.path.join(R, "gpu_0-10M", "s5.npy"))
pin = np.array([m[0] == "pinwheel" for m in PM["meta5"]])
P = S[pin[S[:, 0]]]
P = P[(P[:, 3] == 0) & (P[:, 4] == 24) & (P[:, 1] <= UP)]

ang = lambda t, c, o: math.degrees(math.atan((t + o) / (c + o)))
va = [ang(t + 3, x + 5, 0) for t, x in V[V[:, 2] <= 1][:, :2]]
pa = [ang(t, c, 2) for t, c in P[:, 1:3]]
data = dict(upto=UP,
            exact=[[int(t), int(x)] for t, x in ex[:, :2]], oneoff=[[int(t), int(x)] for t, x in one[:, :2]],
            pin=[[int(t), int(c)] for t, c in P[:, 1:3]],
            bands=bands, pairs=pairs,
            vmin=round(min(va), 3), vmax=round(max(va), 3), pmin=round(min(pa), 3), pmax=round(max(pa), 3),
            sides_both=int(sum(1 for t, x in ex[:, :2] if isprime(int(x)) and isprime(int(x) + 10))),
            row3_seven=int(((ex[:, 0] + 3) % 7 == 0).sum()),
            top420=sorted(set((ex[:, 0] % 420).tolist())), left60=sorted(set((ex[:, 1] % 60).tolist())))
open(OUT, "w").write("// Made by tools/vertebra.py from the GPU searches. Do not edit.\nconst VB=" +
                     json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes;", len(bands), "bands,", len(P), "pinwheels to", UP)
