"""Data for the words section of letters/: every small word found perfect (letters one blank column apart, one clean
border round the whole word) by the GPU word search (glyph_search/scripts/gpuwords.py, results/words_0-10M), plus the
5 x 5 letter pairs from the big letter run (results/lettersall_0-10M). Writes letters/words.js.
usage: python tools/letterwords.py <glyph_search folder>"""
import json, math, os, sys
import numpy as np
from collections import defaultdict
from sympy import isprime, factorint

SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Code\showcase-social\prime-projections\glyph_search"
R = os.path.join(SRC, "results")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "letters", "words.js")
M = json.load(open(os.path.join(R, "words_0-10M", "meta.json"))); W = np.load(os.path.join(R, "words_0-10M", "word.npy"))
SH = M["shapes"]; KEYS = list(SH)
LABEL = {"I4SbI4Sb": ("ISIS", "4 tall, straight I, square S"), "i4Sbi4Sb": ("ISIS", "4 tall, dotted i, square S"),
         "RA": ("RA", "5 tall, pointed A"), "RA sq": ("RA", "5 tall, flat-topped A"), "Ra b": ("Ra", "5 tall, small a"),
         "RA4": ("RA", "4 tall, pointed A"), "RA4 sq": ("RA", "4 tall, flat-topped A")}
ORDER = ["I4SbI4Sb", "i4Sbi4Sb", "RA", "Ra b", "RA sq", "RA4", "RA4 sq"]
P = W[(W[:, 3] == 0) & (W[:, 4] == W[:, 5])]
def ang(t, c, h, w): return math.degrees(math.atan((t + (h - 1) / 2) / (c + (w - 1) / 2)))
def smallest(n): return min(factorint(n))
vers = []
for key in ORDER:
    t_ = KEYS.index(key)
    for ink in (1, 0):
        X = P[P[:, 0] == 2 * t_ + (0 if ink else 1)]
        if not len(X): continue
        X = X[np.argsort(X[:, 1])]
        rows = SH[key]; h, w = len(rows), len(rows[0])
        cop = []
        for t, c in X[:, 1:3]:
            t, c = int(t), int(c); above, below = t - 1, t + h
            cop.append([t, c, round(ang(t, c, h, w), 3), int(isprime(above)), int(isprime(below)), smallest(above), smallest(below)])
        vers.append(dict(key=key, word=LABEL[key][0], label=LABEL[key][1], rows=rows, ink=ink, copies=cop))
# SISI: spotted by eye one column right of the best five-tall ISIS (the search only tried the ISIS order); checked square by square
def _divs(m):
    out=[];i=1
    while i*i<=m:
        if m%i==0: out+=[i] if i*i==m else [i,m//i]
        i+=1
    return out
def _green(n,k):
    if k>=n-1: return False
    A=[a for a in _divs(n) if 1<a<n]; C=_divs(k)
    return any(c<a and c*n>a*k for a in A for c in C)
S3=["111","100","111","001","111"]; I5=["1"]*5
SISI=["0".join([S3[i],I5[i],S3[i],I5[i]]) for i in range(5)]
for t, c in [(9406956, 7540448)]:
    h, w = 5, 11
    assert all(_green(t+i, c+j) == (SISI[i][j] == "1") for i in range(h) for j in range(w))
    assert not any(_green(n, k) for n, k in [(t-1, k) for k in range(c-1, c+w+1)] + [(t+h, k) for k in range(c-1, c+w+1)] + [(n, c-1) for n in range(t, t+h)] + [(n, c+w) for n in range(t, t+h)])
    vers.insert(0, dict(key="SISI", word="SISI", label="5 tall, narrow S", rows=SISI, ink=1,
        copies=[[t, c, round(ang(t, c, h, w), 3), int(isprime(t-1)), int(isprime(t+h)), smallest(t-1), smallest(t+h)]], note="spotted by eye: the search only tried the ISIS order"))
allc = [c for v in vers for c in v["copies"]]
five = [c for v in vers for c in v["copies"] if len(v["rows"]) == 5]
four = [c for v in vers for c in v["copies"] if len(v["rows"]) == 4]
stats = dict(total=len(allc), isis=sum(len(v["copies"]) for v in vers if v["word"] == "ISIS"), sisi=sum(len(v["copies"]) for v in vers if v["word"] == "SISI"),
             ra=sum(len(v["copies"]) for v in vers if v["word"] not in ("ISIS", "SISI")),
             green=sum(len(v["copies"]) for v in vers if v["ink"] == 1),
             amin=min(c[2] for c in allc), amax=max(c[2] for c in allc),
             five=len(five), five_both=sum(1 for c in five if c[3] and c[4]),
             four=len(four), four_one=sum(1 for c in four if c[3] or c[4]))
# 5 x 5 letter pairs from the big run
LM = json.load(open(os.path.join(R, "lettersall_0-10M", "meta.json"))); LS = np.load(os.path.join(R, "lettersall_0-10M", "s5.npy"))
LP = LS[(LS[:, 3] == 0) & (LS[:, 4] == 24)]
pos = defaultdict(set)
for p, t, c, d, cl in LP: _, n, ink = LM["meta5"][p]; pos[(int(t), int(c), ink[0])].add(n)
pairs = defaultdict(list)
for (t, c, k), A in pos.items():
    B = pos.get((t, c + 6, k))
    if B: pairs[(sorted(A)[0][0].upper() + sorted(B)[0][0].upper(), k)].append([t, c])
pr = sorted(([w, k, len(v), sorted(v)[0]] for (w, k), v in pairs.items()), key=lambda x: -x[2])
near = {}
for key, lab in (("Is3Is3", "straight I, narrow S"), ("is3is3", "dotted i, narrow S"), ("IsIs", "straight I, wide square S"), ("ISIS", "straight I, wide round S"), ("isis", "dotted i, wide square S"), ("iSiS", "dotted i, wide round S")):
    t_ = KEYS.index(key); X = W[(W[:, 0] == 2 * t_) | (W[:, 0] == 2 * t_ + 1)]
    ex = X[X[:, 3] == 0]
    near[key] = dict(label=lab, exact=int(len(ex)), best_border=int(ex[:, 4].max()) if len(ex) else None, border=int(X[0, 5]) if len(X) else None,
                     best_off=int(X[:, 3].min()) if len(X) else None)
data = dict(upto=int(M["upto"]), versions=vers, stats=stats, near5=near, pairs5=pr, pairs5_total=sum(x[2] for x in pr), letters_upto=int(LM["upto"]))
open(OUT, "w").write("// Made by tools/letterwords.py from the GPU word search. Do not edit.\nconst LW=" + json.dumps(data, separators=(",", ":")) + ";\n")
print("wrote", OUT, os.path.getsize(OUT), "bytes"); print(stats); print(pr[:12])
