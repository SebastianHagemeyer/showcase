"""The Wobble (wobble/): where numbers end when read through the growing jazz row, both ways round.

Places 1 4 7 10 13 ... (3k + 1), never wrapping. Odd numbers exactly L bits long.
  forwards:  the first place sits on the last bit.
  backwards: the first place sits on the leading bit.
Read a number, read the answer, and so on until it stops or loops. Forwards everything ends at 20, 21 or
the loop 23 25 24. Backwards at 1, the loop 11 18, 21 or 47. This works out the exact share of each ending
for every length up to 8,192 bits without listing the numbers: where a number ends depends only on its
reading, and how the readings are spread can be built one place at a time. The first reading is spread
the same either way (same places, handed out in the other order), so one pass gives both.

  python wobble.py            about 10 minutes, needs a few GB. Writes ../wobble/data.js and prints the checks.
  python wobble.py 2048       a shorter run (prints the checks, does not write data.js)
"""
import json, os, sys, time
import numpy as np

LMAX = int(sys.argv[1]) if len(sys.argv) > 1 else 8192
t0 = time.time()
top = 3 + sum(3 * k + 1 for k in range(1, LMAX)) + 3 * LMAX

def stepF(x):
    s = 0; k = 0
    while x:
        if x & 1: s += 3 * k + 1
        x >>= 1; k += 1
    return s
def stepR(x):
    b = x.bit_length(); return sum(3 * (b - 1 - k) + 1 for k in range(b) if x >> k & 1)

SM = 1 << 13
def small(step, order):          # where every small number ends, as an index into `order` (the least number of each ending)
    home = {}; E = np.zeros(SM, np.int8)
    for v in range(1, SM):
        path = []; x = v
        while x not in home and x not in path: path.append(x); x = step(x)
        if x in home: key = home[x]
        else:
            lp = path[path.index(x):]; key = min(lp)
            for y in lp: home[y] = key
        for y in path: home.setdefault(y, key)
        E[v] = order.index(home[v])
    return E
ORDF, ORDR = [20, 21, 23, 1], [1, 21, 11, 47]
EF, ER = small(stepF, ORDF), small(stepR, ORDR)

v = np.arange(top, dtype=np.int64); SVF = np.zeros(top, np.int16); POP = np.zeros(top, np.int16); BL = np.zeros(top, np.int16)
for k in range(int(top).bit_length()):
    bit = ((v >> k) & 1).astype(np.int16); SVF += (3 * k + 1) * bit; POP += bit; BL[v >> k > 0] = k + 1
del v, bit
SVR = ((3 * BL - 1) * POP - SVF).astype(np.int16); del POP, BL      # forwards + backwards = (3 x bits - 1) x count of 1s
RM = int(max(SVF.max(), SVR.max())) + 1; assert RM < SM
endsF = [(EF[:RM] == e).astype(float) for e in range(4)]; endsR = [(ER[:RM] == e).astype(float) for e in range(4)]
r = np.arange(RM)
print("tables ready, %.0fs" % (time.time() - t0), flush=True)
print("read as themselves below a million: forwards", [x for x in range(1, 10 ** 6) if stepF(x) == x], "| backwards", [x for x in range(1, 10 ** 6) if stepR(x) == x])
print("forwards + backwards = (3 x bits - 1) x count of 1s, checked to 100,000:", all(stepF(x) + stepR(x) == (3 * x.bit_length() - 1) * bin(x).count("1") for x in range(1, 100000)), flush=True)

p = np.zeros(top); p[1] = 1.0; lo, hi = 1, 1; mu, var = 1.0, 0.0
out = np.zeros((LMAX + 1, 18))       # L, average reading, then per way: 4 shares, centre and spread of the second reading, 2 smeared shares
for k in range(1, LMAX - 1):
    pl = 3 * k + 1
    seg = p[lo:hi + 1] * .5; p[lo:hi + 1] = seg; p[lo + pl:hi + pl + 1] += seg; hi += pl
    mu += pl / 2; var += pl * pl / 4; sd = var ** .5
    nlo = max(lo, int(mu - 9 * sd)); nhi = min(hi, int(mu + 9 * sd) + 1)
    if nlo > lo: p[lo:nlo] = 0
    if nhi < hi: p[nhi + 1:hi + 1] = 0
    lo, hi = nlo, nhi
    L = k + 2; sh = 3 * (k + 1) + 1; w = p[lo:hi + 1]       # the leading bit is always on
    row = [L, mu + sh]
    for SV, ends in ((SVF, endsF), (SVR, endsR)):
        Q = np.bincount(SV[lo + sh:hi + sh + 1], weights=w, minlength=RM)
        c = (Q * r).sum(); cs = max(0.0, (Q * r * r).sum() - c * c) ** .5
        Qs = np.convolve(Q, np.ones(3) / 3, mode="same")      # the same bell with the remainder on 3 smeared out
        row += [(Q * e).sum() for e in ends] + [c, cs, (Qs * ends[0]).sum(), (Qs * ends[1]).sum()]
    out[L] = row
    if L % 1024 == 0: print("  L=%d  %.0fs" % (L, time.time() - t0), flush=True)

ok = out[:, 0] >= 16; o = out[ok]; L = o[:, 0]; mu_ = o[:, 1]
F = o[:, 2:6]; cF = o[:, 6]; FS = o[:, 8]; R = o[:, 10:14]; cR = o[:, 14]; RS = o[:, 16]
NF = ["ends at 20", "ends at 21", "loop 23 25 24"]; NR = ["ends at 1", "ends at 21", "loop 11 18", "ends at 47"]
at = lambda q: int(np.where(L == q)[0][0])

print("\nshares of 63 (forwards: 20, 21, loop | backwards: 1, 21, loop 11 18, 47)")
for q in (17, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192):
    if q <= LMAX: print("%6d | %s | %s" % (q, "  ".join("%5.2f" % (63 * x) for x in F[at(q), :3]), "  ".join("%5.2f" % (63 * x) for x in R[at(q), :4])))
for a, b in ((64, LMAX), (1024, LMAX)):
    m = (L >= a) & (L <= b)
    if not m.any(): continue
    print("lowest and highest, %d to %d bits:" % (a, b))
    for j, n in enumerate(NF): print("   forwards  %-14s %5.2f to %5.2f of 63" % (n, 63 * F[m, j].min(), 63 * F[m, j].max()))
    for j, n in enumerate(NR): print("   backwards %-14s %5.2f to %5.2f of 63" % (n, 63 * R[m, j].min(), 63 * R[m, j].max()))
x = R[:, 0]; hiL = min(len(x) - 2, 1200)
pk = [int(L[i]) for i in range(8, hiL) if x[i] > x[i - 1] and x[i] >= x[i + 1] and x[i] - min(x[max(0, i - 12):i + 12]) > .01]
print("backwards 'ends at 1' peaks at bits:", pk, "| ratios", [round(b / a, 2) for a, b in zip(pk, pk[1:])])
print("the average reading passes a power of 2 at bits:", [round((4 * 2.0 ** k / 3) ** .5, 1) for k in range(9, 21)])
for a, b in ((32, 300), (300, 700)):
    m = (L >= a) & (L < b)
    print("remainder on 3, %d to %d bits: backwards 'ends at 1' swings %.1f of 63, smeared %.1f | forwards 'ends at 20' swings %.1f, smeared %.1f"
          % (a, b, 63 * np.ptp(R[m, 0]), 63 * np.ptp(RS[m]), 63 * np.ptp(F[m, 0]), 63 * np.ptp(FS[m])))
Lq = np.arange(256, LMAX + 1, 8)
for j, n in enumerate(NF):
    e = np.array([np.interp((4 * cF[at(q)] / 3) ** .5, L, F[:, j]) for q in Lq]); a_ = np.array([F[at(q), j] for q in Lq])
    print("echo, forwards %-14s: the share against the share at the short length it echoes: typical gap %.2f of 63, worst %.2f" % (n, 63 * np.abs(e - a_).mean(), 63 * np.abs(e - a_).max()))
print("%d bits has a second reading near %.0f, the average reading of numbers about %.1f bits long" % (LMAX, cF[-1], (4 * cF[-1] / 3) ** .5))

if LMAX == 8192:
    keep = np.zeros(len(L), bool)
    for a, b, stp in ((16, 512, 1), (512, 1024, 2), (1024, 2048, 4), (2048, 4096, 8), (4096, 8193, 16)):
        keep |= (L >= a) & (L < b) & ((L - a) % stp == 0)
    keep[-1] = True
    q4 = lambda a: [int(round(10000 * x)) for x in a]
    data = {"L": [int(x) for x in L[keep]], "F": [q4(F[keep, j]) for j in range(3)], "R": [q4(R[keep, j]) for j in range(4)],
            "cF": [round(float(x), 1) for x in cF[keep]], "cR": [round(float(x), 1) for x in cR[keep]], "top": LMAX}
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "wobble", "data.js")
    with open(dst, "w", encoding="utf8", newline="\n") as f:
        f.write("window.WOBBLE=" + json.dumps(data, separators=(",", ":")) + ";\n")
    print("wrote wobble/data.js, %d lengths" % int(keep.sum()))
print("done, %.0fs" % (time.time() - t0))
