"""Data for pinwheel/: the 5 x 5 pinwheel in the prime projections picture.

Reads the GPU search results (gpusearch.py, s5.npy + meta.json), the CPU any-border search
(pinwheel_anyborder_0-600k.json) and the wall proofs (walls_proved.json) from the search folder,
and writes pinwheel/data.js.

usage: python tools/pinwheel.py <glyph_search folder>
"""
import json, math, os, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
R = os.path.join(SRC, "results")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "pinwheel", "data.js")
L23 = math.degrees(math.atan(1.5))

M = json.load(open(os.path.join(R, "gpu_0-10M", "meta.json")))
S = np.load(os.path.join(R, "gpu_0-10M", "s5.npy"))
pin = np.array([m[0] == "pinwheel" for m in M["meta5"]])
P = S[pin[S[:, 0]]]
hand = np.array([1 if M["meta5"][p][1] == "mirrored" else 0 for p in P[:, 0]])
green = np.array([1 if M["meta5"][p][2].startswith("green") else 0 for p in P[:, 0]])
perf = (P[:, 3] == 0) & (P[:, 4] == 24)
exb = (P[:, 3] == 0) & (P[:, 4] == 23)
off = P[:, 3] == 1
ang = np.degrees(np.arctan((P[:, 1] + 2) / (P[:, 2] + 2)))

rng = np.random.default_rng(1)
offi = np.flatnonzero(off)
offs = rng.choice(offi, min(6000, len(offi)), replace=False)

def rows(idx): return [[int(P[i, 1]), int(P[i, 2]), int(hand[i])] for i in idx]

# exact shape with any border, rings to 600,000 (CPU)
A = json.load(open(os.path.join(R, "pinwheel_anyborder_0-600k.json")))
by = {}
for p, t, c, d, cl in A["near"]:
    if d != 0: continue
    a = math.degrees(math.atan((t + 2) / (c + 2)))
    b = by.setdefault(cl, [0, 0, 0.0])
    b[0] += 1; b[1] += a > L23; b[2] = max(b[2], a)
border = [[cl, by[cl][0], by[cl][1], round(by[cl][2], 3)] for cl in sorted(by, reverse=True)]

# where the multiples of 7 cross the exact-shape copies
ex = perf | exb
sev = {}
for hd in (0, 1):
    m = ex & (hand == hd)
    J = np.zeros((7, 7), int)
    for t, c in zip(P[m, 1], P[m, 2]): J[(-t) % 7, (-c) % 7] += 1
    sev[hd] = J.tolist()
x = (P[ex, 1].astype(np.int64) - 2 * P[ex, 2].astype(np.int64)) % 7
h7 = [[v, int((x == v).sum()), int(hand[ex][x == v].sum())] for v in range(7)]
x2 = (P[off, 1].astype(np.int64) - 2 * P[off, 2].astype(np.int64)) % 7
h7off = [[v, int((x2 == v).sum()), int(hand[off][x2 == v].sum())] for v in range(7)]
# 7-ring / 7-square on the border
def b7(m):
    t = P[m, 1].astype(np.int64); c = P[m, 2].astype(np.int64)
    return [int(m.sum()), int(np.isin((-t) % 7, [5, 6]).sum()), int(np.isin((-c) % 7, [5, 6]).sum())]
border7 = {"perfect": b7(perf), "exact, border 1 off": b7(exb), "shape 1 off, border clean": b7(off)}

# proven walls vs the data
walls = []
wf = os.path.join(R, "walls_proved.json")
if os.path.exists(wf):
    WP = json.load(open(wf))
    G7 = np.load(os.path.join(R, "gpu_0-10M", "g7.npy"))
    for w in WP:
        if w["kind"] == "7x7":
            idx = [i for i, m in enumerate(M["meta7"]) if m[0] == w["glyph"] and (m[1].startswith("green") == (w["ink"] == 1))]
            X = G7[np.isin(G7[:, 0], idx) & (G7[:, 3] == 0) & (G7[:, 4] == 32)]
            a = np.degrees(np.arctan((X[:, 1] + 3) / (X[:, 2] + 3))) if len(X) else np.array([])
        else:
            if w["kind"] == "pinwheel":
                idx = [i for i, m in enumerate(M["meta5"]) if m[0] == "pinwheel" and m[1] == w["glyph"] and (m[2].startswith("green") == (w["ink"] == 1))]
            else:
                idx = [i for i, m in enumerate(M["meta5"]) if m[0] == "glyph" and m[1] == w["glyph"] and (m[2].startswith("green") == (w["ink"] == 1))]
            X = S[np.isin(S[:, 0], idx) & (S[:, 3] == 0) & (S[:, 4] == 24)]
            a = np.degrees(np.arctan((X[:, 1] + 2) / (X[:, 2] + 2))) if len(X) else np.array([])
        walls.append(dict(kind=w["kind"], glyph=w["glyph"], ink=w["ink"], wall=w["perfect_wall"], shape_wall=w["shape_wall"],
                          best=w["best_clean"], border=w["border"], n=int(len(a)), hi=round(float(a.max()), 3) if len(a) else None))

data = dict(
    upto=int(M["upto"]), l23=L23,
    perfect=rows(np.flatnonzero(perf)), oneoff=rows(offs),
    counts=dict(perfect=[int((perf & (hand == 0)).sum()), int((perf & (hand == 1)).sum())],
                exact_border1=[int((exb & (hand == 0)).sum()), int((exb & (hand == 1)).sum())],
                shape1=[int((off & (hand == 0)).sum()), int((off & (hand == 1)).sum())]),
    perfect_inverted=int((perf & (green == 0)).sum()),
    exact_max=round(float(ang[ex].max()), 4), perfect_max=round(float(ang[perf].max()), 4),
    shape1_past=int((off & (ang > L23)).sum()), shape1_total=int(off.sum()),
    border=border, anyborder_upto=int(A["upto"]),
    sevens=sev, hand7=h7, hand7off=h7off, border7=border7, walls=walls)
open(OUT, "w").write("// Made by tools/pinwheel.py from the GPU and CPU pinwheel searches. Do not edit.\nconst PW=" +
                     json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes;", len(data["perfect"]), "perfect,", len(walls), "walls")

# ---- shapes.js: every glyph colouring with perfect copies, for the dropdown + wall minimap ----
G7J = json.load(open(os.path.join(SRC, "scripts", "paint_glyphs_final.json")))
G5J = json.load(open(os.path.join(SRC, "scripts", "glyphs5.json")))
PATS = {"one way": ["10111", "10100", "11111", "00101", "11101"], "mirrored": ["11101", "00101", "11111", "10100", "10111"]}
shapes = []
if os.path.exists(wf):
    G7 = np.load(os.path.join(R, "gpu_0-10M", "g7.npy"))
    rng2 = np.random.default_rng(2)
    for w in json.load(open(wf)):
        kind, g, ink = w["kind"], w["glyph"], w["ink"]
        if kind == "7x7":
            idx = [i for i, m in enumerate(M["meta7"]) if m[0] == g and m[1].startswith("green") == (ink == 1)]
            X = G7[np.isin(G7[:, 0], idx) & (G7[:, 3] == 0) & (G7[:, 4] == 32)]; rows = G7J[str(g)]; off = 3
        else:
            if kind == "pinwheel":
                idx = [i for i, m in enumerate(M["meta5"]) if m[0] == "pinwheel" and m[1] == g and m[2].startswith("green") == (ink == 1)]; rows = PATS[g]
            else:
                idx = [i for i, m in enumerate(M["meta5"]) if m[0] == "glyph" and m[1] == g and m[2].startswith("green") == (ink == 1)]; rows = G5J[str(g)]["rows"]
            X = S[np.isin(S[:, 0], idx) & (S[:, 3] == 0) & (S[:, 4] == 24)]; off = 2
        if not len(X): continue
        X = X[np.argsort(X[:, 1])]
        first = [[int(t), int(c)] for t, c in X[:6, 1:3]]
        pts = X if len(X) <= 120 else X[np.sort(rng2.choice(len(X), 120, replace=False))]
        a = np.degrees(np.arctan((X[:, 1] + off) / (X[:, 2] + off)))
        shapes.append(dict(kind=kind, glyph=g, ink=ink, rows=rows, wall=w["perfect_wall"], n=int(len(X)),
                           hi=round(float(a.max()), 3), lo=round(float(a.min()), 3), off=off, first=first,
                           pts=[[int(t), int(c)] for t, c in pts[:, 1:3]]))
open(os.path.join(os.path.dirname(OUT), "shapes.js"), "w").write(
    "// Made by tools/pinwheel.py: perfect copies of every glyph colouring, for the dropdown. Do not edit.\nconst SH=" +
    json.dumps(dict(upto=int(M["upto"]), shapes=shapes), separators=(",", ":")) + ";\n")
print("shapes.js:", len(shapes), "shapes")
