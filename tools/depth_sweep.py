# How deep does a one-bit family's digit pattern go?
#   python depth_sweep.py
# Sweeps 1,000 "back" families (a power of two plus an odd number c: the 67s are c = 3) and
# 1,000 "front" families (an odd number B times a power of two, plus 1: the 97s are B = 3).
# For each one it works out, exactly, the gap between the most and least common digit at each
# of the last nine places, over one whole cycle of the last nine digits (1,562,500 numbers).
# Prints how many families are flat after the last digit, how many stop after two places,
# and how many go deeper.
import numpy as np
from collections import Counter
M, PLACES, CYC = 10 ** 9, 9, 4 * 5 ** 8
p2 = np.empty(CYC, dtype=np.int64)
x = pow(2, 40, M)
for i in range(CYC):
    p2[i] = x
    x = (2 * x) % M


def gaps(B, c):
    v = (B * p2 + c) % M
    out = []
    for j in range(PLACES):
        share = np.bincount((v // 10 ** j) % 10, minlength=10) / CYC * 100
        g = float(share.max() - share.min())
        out.append(0.0 if g < 1e-9 else round(g, 6))
    return out


def kind(g):
    deep = [i + 1 for i, v in enumerate(g) if v]
    if deep == [1]:
        return "flat after the last digit"
    if deep == [1, 2]:
        return "last two places only"
    return "deeper (furthest uneven place: %d)" % max(deep)


for label, fams in (("BACK  2^k + c, odd c under 2000", [(1, c) for c in range(1, 2000, 2)]),
                    ("FRONT B * 2^k + 1, odd B under 2000, not multiples of 5", [(B, 1) for B in range(1, 2000, 2) if B % 5]),
                    ("FRONT B * 2^k + 1, odd multiples of 5 under 2000", [(B, 1) for B in range(5, 2000, 10)])):
    tally, sizes = Counter(), Counter()
    for B, c in fams:
        g = gaps(B, c)
        tally[kind(g)] += 1
        for v in g[1:]:
            if v:
                sizes[v] += 1
    print(label, "-", len(fams), "families")
    for k, n in sorted(tally.items()):
        print("   %4d  %s" % (n, k))
    print("   gap sizes seen past the last digit:", sorted(sizes, reverse=True))
