"""Repeating, growing and fitted jazz rows under the kaleidoscope's rules (jazz/, wobble/, kaleidoscope/).

Odd numbers, W to a row, read with nothing moved, columns and rows sorted by what they add. Four rows:
  repeat   1 4 7 3 6 2 5 round and round
  grow     1 4 7 10 13 ..., the first lap never wrapping (the row on The Wobble)
  fitted   the closed walk by 3 sized to the number of bits (only where step 3 closes)
  notens   3 6 9 13 16 19 23 ..., the line of threes with no tens
Prints where the numbers end and how far each picture is from its own mirror image.

  python jazz_grow.py              prints only
  python jazz_grow.py --pictures   also saves the four-copy pictures as k_<row>_<width>.png beside this file
"""
import numpy as np, os, sys
from math import gcd
PICS = "--pictures" in sys.argv
CY = [1, 4, 7, 3, 6, 2, 5]
def walk(m, s): return [((s * k) % m) + 1 for k in range(m + 1)]
def label(v): return v + (v - 1) // 9
def fam(name, bits):
    if name == "repeat": return [CY[k % 7] for k in range(64)]
    if name == "grow":   return [3 * k + 1 for k in range(64)]                 # the first lap, never wrapping
    if name == "fitted":                                                        # the closed walk for exactly this many bits
        m = bits - 1; s = 3 if gcd(3, m) == 1 else None
        return (walk(m, 3) if s else None)
    if name == "fitted-pad": 
        m = bits - 1; return walk(m, 3) + [0] * 64 if gcd(3, m) == 1 else None
    if name == "notens": return [label(3 * (k + 1)) for k in range(64)]         # 3 6 9 13 16 19 23 ...
def run(name, w, save=None):
    W = 1 << w; bits = 2 * w + 1; P = fam(name, bits)
    if P is None: return None
    P = P + [0] * 64
    def step(x):
        s = 0; k = 0
        while x: 
            if x & 1: s += P[k]
            x >>= 1; k += 1
        return s
    home = {}
    def end(n):
        path = []; x = n
        while x not in home and x not in path: path.append(x); x = step(x)
        if x in home: key = home[x]
        else:
            loop = path[path.index(x):]; key = tuple(loop[loop.index(min(loop)):] + loop[:loop.index(min(loop))])
            for y in loop: home[y] = key
        for y in path: home.setdefault(y, key)
        return key
    n = 2 * np.arange(W * W, dtype=np.int64) + 1
    read = np.zeros(W * W, np.int64)
    for k in range(bits): read += P[k] * ((n >> k) & 1)
    R = read.reshape(W, W)
    A = R[1] - R[1, 0]; B = R[:, 0].copy()
    co = np.lexsort((np.arange(W), A)); ro = np.lexsort((np.arange(W), B))
    S = R[ro][:, co]
    vals = np.unique(S); keymap = {int(v): end(int(v)) for v in vals}
    keys = sorted(set(keymap.values()), key=lambda k: k[0]); kid = {k: i for i, k in enumerate(keys)}
    lut = np.zeros(int(vals.max()) + 1, np.int32)
    for v, k in keymap.items(): lut[v] = kid[k]
    E = lut[S]
    cnt = np.bincount(E.ravel(), minlength=len(keys))
    mirror = float((E != E.T).mean())
    anti = float((E != E[::-1, ::-1].T).mean())            # mirror along the other diagonal
    if save:
        from PIL import Image
        g = (40 + 215 * E / max(1, len(keys) - 1)).astype(np.uint8)
        t = np.block([[g, g[:, ::-1]], [g[::-1], g[::-1, ::-1]]])
        im = Image.fromarray(t).resize((768, 768), Image.NEAREST) if t.shape[0] <= 768 else Image.fromarray(t).resize((768, 768), Image.BOX)
        im.save(save)
    order = np.argsort(-cnt)
    ends = ", ".join(("loop " + " ".join(map(str, keys[i])) if len(keys[i]) > 1 else str(keys[i][0])) + ": %.1f of 63" % (63 * cnt[i] / cnt.sum()) for i in order[:6])
    return dict(W=W, bits=bits, places=P[:bits], nkeys=len(keys), ends=ends, mirror=63 * mirror, anti=63 * anti, colA=len(set(A.tolist())), rowB=len(set(B.tolist())), maxread=int(S.max()))
for name in ("repeat", "grow", "fitted", "notens"):
    print("\n==", name)
    for w in (5, 6, 7, 8, 9, 10):
        r = run(name, w, save=os.path.join(os.path.dirname(os.path.abspath(__file__)), "k_%s_%d.png" % (name, 1 << w)) if PICS and w in (5, 7, 8) else None)
        if r is None: print("  W=%d (%d bits): step 3 does not close" % (1 << w, 2 * w + 1)); continue
        print("  W=%4d %2d bits | endings %d | %s | transpose changes %.1f of 63, other diagonal %.1f | col amounts %d, row amounts %d" % (r["W"], r["bits"], r["nkeys"], r["ends"], r["mirror"], r["anti"], r["colA"], r["rowB"]))
        if name == "fitted": print("        places", r["places"])
