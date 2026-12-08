"""Stacking the No-Echos (page noecho-stack/). Writes noecho-stack/data.js and prints every check.

A no-echo number has a bit length L that is a multiple of 4, exactly half its bits ones, and is not a
multiple of 5 (the list in echo/b-file.txt). A family is all of them with the same length.

What it works out:
 1. Each family flipped together (XOR of every member): 1010...1 = (2^L - 1)/3. Counted mod 2 for every
    family to MAXBITS (default 1000) by a remainder-by-5 count. Not a proof.
 2. The odd members only, and the even members only: three outcomes (9s, all 1s, 1null1), per family to
    MAXBITS, and the rules that sort them.
 3. Copies of 1010... started at every no-echo number, flipped together: one family runs on, two cancel.
 4. On the inner-bits map (inner/): each no-echo number sits over 2 or 3 more, four registers down.
    Parents, children, positions, and the prime rates of children by parent kind.
 5. Prime checks against look-alikes (odd numbers with no small factor), matched on the top 6 bits.

The page works out everything up to 16 bits itself in the browser; this script is the cross-check and
the source of the far-out numbers.  Usage: python tools/noecho_stack.py [MAXBITS]   (about 3 minutes)
"""
import itertools, json, math, os, sys
from collections import Counter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MAXBITS = int(sys.argv[1]) if len(sys.argv) > 1 else 1000

def family(L):
    h = L // 2
    return [n for n in range(1 << (L - 1), 1 << L) if bin(n).count("1") == h and n % 5]

def parity(L, force):
    """Parity of the count of L-bit no-echo numbers whose bits at the places in `force` are as given."""
    h = L // 2
    dp = np.zeros((h + 2, 5), np.uint8); dp[1, pow(2, L - 1, 5)] = 1
    for p in range(L - 2, -1, -1):
        w = pow(2, p, 5); want = force.get(p)
        nd = np.zeros_like(dp)
        if want != 1: nd ^= dp
        if want != 0: nd[1:] ^= np.roll(dp, w, axis=1)[:-1]
        dp = nd
    return int(dp[h, 1:].sum() & 1)

def v2(m): return (m & -m).bit_length() - 1

def stack(starts, hi):
    S = set(starts); col = [0] * (hi + 3)
    for c in range(hi + 3): col[c] = (1 if c in S else 0) ^ (col[c - 2] if c >= 2 else 0)
    return col

out = {}
# ---- 1 and 2: flipping whole families, odd only, even only ----
print("1. Whole families flipped together, and the odd and even halves (small families counted directly)")
small = []
for L in (4, 8, 12, 16, 20, 24):
    n = np.arange(1 << (L - 1), 1 << L, dtype=np.int64); pc = np.zeros(len(n), np.int8); x = n.copy()
    while x.any(): pc += (x & 1).astype(np.int8); x >>= 1
    f = n[(pc == L // 2) & (n % 5 != 0)]
    o, e = f[f % 2 == 1], f[f % 2 == 0]
    xa, xo, xe = (int(np.bitwise_xor.reduce(a)) for a in (f, o, e))
    small.append({"bits": L, "n": int(len(f)), "odd": int(len(o)), "even": int(len(e)), "all": xa, "xodd": xo, "xeven": xe})
    print("   %2d bits: %7d numbers, all %s, odd only %s, even only %s" % (L, len(f), bin(xa)[2:], bin(xo)[2:].zfill(L), bin(xe)[2:].zfill(L)))
    assert xa == (2 ** L - 1) // 3 and xa == xo ^ xe
out["small"] = small

print("\n2. Every family to %d bits, counted mod 2" % MAXBITS)
whole_ok, outcome = True, []
for m in range(1, MAXBITS // 4 + 1):
    L = 4 * m
    # places four apart can swap (16 = 1 by 5), so places 1..4 stand for their kinds; place 0 and the top on their own
    tot = parity(L, {})
    kinds = [parity(L, {p: 1}) for p in (0, 1, 2, 3)] if L > 4 else [1, 0, 1, None]
    if tot != 0 or kinds[:3] != [1, 0, 1] or (L > 4 and kinds[3] != 0): whole_ok = False
    top = parity(L, {0: 1})
    if L == 4: outcome.append(0); continue
    k = [parity(L, {0: 1, p: 1}) for p in (1, 2, 3, 4)]
    if top == 1 and k == [0, 0, 1, 1]: outcome.append(0)      # 1001 1001 ... (9 on repeat)
    elif top == 1 and k == [1, 1, 1, 1]: outcome.append(1)    # all 1s
    elif top == 1 and k == [0, 0, 0, 0]: outcome.append(2)    # 1000...0001 (a 1null1)
    else: outcome.append(-1); print("   new outcome at", L, top, k)
print("   whole family flips to 1010...1 for every length:", whole_ok)
c = Counter(outcome); print("   odd only: 9s %d, all 1s %d, 1null1 %d, other %d" % (c[0], c[1], c[2], c[-1]))
ms = range(1, len(outcome) + 1)
r1 = all((outcome[m - 1] == 1) == (v2(m) % 2 == 1) for m in ms)
r2 = all(m % 2 for m in ms if outcome[m - 1] == 2)
r3 = all(outcome[m - 1] == 0 for m in ms if m % 8 == 3)
r4 = all((outcome[m - 1] == 2) == (v2(m + 1) % 2 == 1) for m in ms if m % 8 == 7)
print("   all 1s exactly when L/4 ends in an odd number of 0s:", r1)
print("   1null1 only when L/4 is odd:", r2, "| L/4 = 3 by 8 always 9s:", r3, "| L/4 = 7 by 8: 1null1 exactly when L/4 + 1 ends in an odd number of 0s:", r4)
# the halving rule (found on lengths to 1,000 bits, then tested on fresh lengths 1,004 to 2,000):
# q = L/4 even: all 1s if q ends in an odd number of 0s, else 9s.
# q odd: take the outcome for quarter (q + 1)/2; keep it if q - 1 ends in an even number of 0s,
#        otherwise swap it (9s -> 1null1, 1null1 -> 9s, all 1s -> 9s).
memo = {1: 0}
def rule(q):
    if q not in memo:
        if q % 2 == 0: memo[q] = 1 if v2(q) % 2 else 0
        else:
            c = rule((q + 1) // 2)
            memo[q] = c if v2(q - 1) % 2 == 0 else {0: 2, 2: 0, 1: 0}[c]
    return memo[q]
r5 = all(rule(m) == outcome[m - 1] for m in ms)
print("   halving rule matches every length to %d bits: %s" % (MAXBITS, r5))
out.update({"maxbits": MAXBITS, "outcome": outcome, "wholeOk": whole_ok, "rules": [r1, r2, r3, r4, r5]})
out["no5"] = {"without": math.comb(10, 4), "with": sum(1 for n in family(12) if n % 2)}

# ---- 3: copies of 1010 ----
print("\n3. Copies of 1010 at every no-echo number")
F = {L: family(L) for L in (4, 8, 12, 16)}
ends = []
for r in range(1, 5):
    for combo in itertools.combinations(sorted(F), r):
        starts = sorted(x for L in combo for x in F[L]); last = starts[-1]; col = stack(starts, last + 2)
        runs = bool(col[last + 1] and col[last + 2])
        end = last if runs else max(c for c in range(last + 1) if col[c])
        ends.append({"fams": list(combo), "runs": runs, "at": end})
        print("   %-12s %s %d" % ("+".join(map(str, combo)), "runs on from" if runs else "last 1 at", end))

# ---- 4 and 5: the inner-bits map, and primes ----
print("\n4. The inner-bits map (register k = odd numbers with k + 2 bits)")
B = 24; N = 1 << B
isp = np.ones(N, bool); isp[:2] = False
for q in range(2, int(N ** .5) + 1):
    if isp[q]: isp[q * q::q] = False
nn = np.arange(N, dtype=np.int64)
pc = np.zeros(N, np.int8); x = nn.copy()
while x.any(): pc += (x & 1).astype(np.int8); x >>= 1
LL = np.zeros(N, np.int64); LL[1:] = np.floor(np.log2(nn[1:])).astype(np.int64) + 1
ne = (LL % 4 == 0) & (2 * pc == LL) & (nn % 5 != 0) & (nn > 0)
regs = {L - 2: np.nonzero(ne & (LL == L) & (nn % 2 == 1))[0] for L in (4, 8, 12, 16, 20, 24)}
def rough(v, lim=47):
    return all(v % q for q in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47) if q <= lim)
inner = []
for k in sorted(regs):
    l = regs[k]; pos = ((l - (1 << (k + 1)) - 1) // 2) / (1 << k)
    row = {"reg": k, "n": int(len(l)), "primes": int(isp[l].sum()), "q1": float(np.quantile(pos, .25)), "q3": float(np.quantile(pos, .75))}
    if k - 4 in regs:
        S = set(regs[k - 4].tolist()); par = ((l - (l & 15)) >> 4) + 1
        has = np.array([p in S for p in par.tolist()])
        row["withParent"] = int(has.sum())
        kids = Counter(par[has].tolist())
        row["kids"] = dict(Counter(kids.get(p, 0) for p in S))
        row["kidsByMod5"] = {str(r): dict(Counter(kids.get(p, 0) for p in S if p % 5 == r)) for r in (1, 2, 3, 4)}
        if k >= 18:
            grp = {"prime": [], "lookalike": [], "small": []}
            for cch, p in zip(l[has].tolist(), par[has].tolist()):
                grp["prime" if isp[p] else ("lookalike" if rough(p) else "small")].append(cch)
            row["kidPrime"] = {g: [len(v), float(63 * np.mean(isp[v])) if v else 0] for g, v in grp.items()}
            row["orphanPrime"] = float(63 * isp[l[~has]].mean())
    row["allPrime"] = float(63 * isp[l].mean())
    inner.append(row)
    print("   reg %2d: %6d odd no-echo, %5d prime, middle half of positions %.3f to %.3f, with a no-echo parent: %s, children per parent %s %s"
          % (k, row["n"], row["primes"], row["q1"], row["q3"], row.get("withParent", "-"), row.get("kids", "-"), row.get("kidPrime", "")))
# a column (left or right lined up) never holds two
from collections import defaultdict
Lc = defaultdict(int); Rc = defaultdict(int)
for k, l in regs.items():
    for v in l.tolist():
        iv = (v - (1 << (k + 1)) - 1) // 2; Lc[iv] += 1; Rc[(1 << k) - 1 - iv] += 1
print("   columns with two no-echo numbers: left %d, right %d" % (sum(c > 1 for c in Lc.values()), sum(c > 1 for c in Rc.values())))
out["inner"] = inner

print("\n5. Stack column at primes vs look-alikes (shares out of 63)")
col = np.cumsum((ne & (nn % 2 == 1)).astype(np.int64)) % 2
look = []
for band, lim in ((20, 100), (24, 1000)):
    rgh = nn % 2 == 1
    for q in range(3, lim, 2):
        if isp[q]: rgh &= (nn % q != 0) | (nn == q)
    m = LL == band; P = np.nonzero(m & isp)[0]; C = np.nonzero(m & rgh & ~isp)[0]
    sP = (P >> (band - 7)) & 63; sC = (C >> (band - 7)) & 63
    d = var = tp = tq = 0.0
    for s in range(64):
        a = col[P[sP == s]]; b = col[C[sC == s]]
        if len(a) < 50 or len(b) < 50: continue
        w = len(a) / len(P); p = a.mean(); q = b.mean(); pool = (a.sum() + b.sum()) / (len(a) + len(b))
        d += w * (p - q); var += w * w * pool * (1 - pool) * (1 / len(a) + 1 / len(b)); tp += w * p; tq += w * q
    z = abs(d) / math.sqrt(var)
    look.append({"bits": band, "p": 63 * tp, "q": 63 * tq, "z": z})
    print("   %d-bit numbers: primes %.2f | look-alikes %.2f | %.1f spreads" % (band, 63 * tp, 63 * tq, z))
out["look"] = look

with open(os.path.join(ROOT, "noecho-stack", "data.js"), "w", encoding="utf-8") as fh:
    fh.write("window.NESTACK=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("\nwrote noecho-stack/data.js")
