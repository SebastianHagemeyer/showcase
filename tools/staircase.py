"""Figures for the staircase section of The 369 Without a 10 (no10/).

Places in equal steps d, 2d, 3d and so on. Two line-ups: nothing moved (the ordinary reading), and
the 1 at the end. For an odd number the second is the first plus d for every 0 in the number; for an
even number it is the first less d for every 1. So a loop with the 1 at the end is the ordinary
reading with a count added each time round.

It checks that, finds every loop for steps 1 to 60, asks how much the count of 0s says about where
a number ends, and counts the primes by their number of 0s against a row of Pascal's triangle,
with the standing check against look-alikes.

  python staircase.py
"""
from collections import Counter, defaultdict
from math import comb
import numpy as np

def readers(d):
    def usual(x):
        t = k = 0
        while x:
            if x & 1: t += d * (k + 1)
            x >>= 1; k += 1
        return t
    def one(x):
        f = x & 1; x >>= 1; t = k = 0
        while x:
            if x & 1: t += d * (k + 1)
            x >>= 1; k += 1
        return t + (d * (k + 1) if f else 0)
    return usual, one

zeros = lambda x: x.bit_length() - bin(x).count("1")
ones = lambda x: bin(x).count("1")
share = lambda a, b: f"{a / b * 63:.2f} of 63 ({a / b * 100:.1f}%)"

def loops(d, top=1 << 16):
    """Every loop with the 1 at the end. Past 16 bits a reading is smaller than the number for every
    step up to 60, so every loop lies below 65,536."""
    usual, one = readers(d); end = {}; found = set()
    for n in range(1, top):
        path = []; x = n
        while x not in end and x not in path: path.append(x); x = one(x)
        if x in end: e = end[x]
        else:
            lp = path[path.index(x):]; i = lp.index(min(lp)); e = tuple(lp[i:] + lp[:i])
        for p in path: end[p] = e
        found.add(e)
    return found, end

# ---- the step is the ordinary reading plus a count
for d in (1, 3, 7, 12):
    usual, one = readers(d)
    assert all(one(x) - usual(x) == (d * zeros(x) if x & 1 else -d * ones(x)) for x in range(1, 1 << 18))
print("the 1 at the end = the ordinary reading, plus the step for every 0 (odd) or less the step for every 1 (even): checked below 262,144 for steps 1, 3, 7 and 12")

# ---- the staircase
usual, one = readers(3)
for x in (27, 39, 42, 33, 63):
    print(f"  {x} = {x:b}: reads as {usual(x)}, {zeros(x)} zeros, {ones(x)} ones, with the 1 at the end {one(x)}")
assert [usual(x) for x in (27, 39, 42)] == [36, 36, 36] and [zeros(x) for x in (27, 39, 42)] == [1, 2, 3]
assert (one(27), one(39), one(42), one(33), one(63)) == (39, 42, 27, 33, 63)

# ---- which steps have a loop whose numbers all read the same
for d in range(1, 61):
    usual, one = readers(d)
    assert all(d * L * (L + 1) // 2 < 1 << (L - 1) for L in range(17, 80))
    found, _ = loops(d)
    same = [l for l in found if len(l) > 1 and len({usual(m) for m in l}) == 1]
    if same or d == 7: print(f"  step {d}: loops {sorted(found)}; loops of two or more that all read the same: {same}")
    assert (same == [(27, 39, 42)]) if d == 3 else not same
print("steps 1 to 60: the only loop of two or more numbers that all read the same is 27 39 42, in steps of 3")
usual, one = readers(7)
print("  step 7:", [(m, f"{m:b}", usual(m), one(m) - usual(m)) for m in (119, 175, 182, 133)])

# ---- does the count of 0s say where a number ends? odd numbers 16 bits long
usual, one = readers(3); _, end = loops(3)
tab = defaultdict(Counter)
for n in range((1 << 15) + 1, 1 << 16, 2): tab[zeros(n)][end[n]] += 1
tot = sum(sum(c.values()) for c in tab.values()); every = sum(tab.values(), Counter())
top = every.most_common(1)[0]
print(f"\n16-bit odd numbers ({tot}): always guessing {top[0]} is right {share(top[1], tot)}; guessing from the count of 0s is right {share(sum(c.most_common(1)[0][1] for c in tab.values()), tot)}")
for k in (3, 10):
    n = sum(tab[k].values())
    print(f"  with {k} zeros ({n} numbers): the loop {share(tab[k][(27, 39, 42)], n)}, 33 {share(tab[k][(33,)], n)}")

# ---- primes by their number of 0s, against the Pascal row
LB = 27; N = 1 << LB
s = np.ones(N, bool); s[:2] = False
for i in range(2, int(N ** .5) + 1):
    if s[i]: s[i * i::i] = False
odd = np.arange(1, N, 2, dtype=np.int32); isp = s[odd]; del s
on = np.zeros(len(odd), np.int8); t = odd.copy()
while t.any(): on += (t & 1).astype(np.int8); t >>= 1
del t
blen = np.floor(np.log2(odd)).astype(np.int8) + 1; zr = blen - on
passer = np.ones(len(odd), bool)
for q in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47): passer &= odd % q != 0
w = 1 / np.log(odd.astype(float) + 1)
print("\nprimes by number of 0s. raw: against the Pascal row. look-alikes: against numbers with no factor up to 47, weighted by size")
for L in (22, 24, 26, 27):
    m = blen == L; tot = int(m.sum()); pr = int((isp & m).sum())
    mid = (L - 2) // 2
    for k in (mid - 1, mid):
        mk = m & (zr == k); c = int(mk.sum()); assert c == comb(L - 2, k)
        print(f"  {L} bits, {k} zeros: {c} numbers, prime {share(int((isp & mk).sum()), c)}, multiples of 3 {share(int((odd[mk] % 3 == 0).sum()), c)}")
    mp = m & passer; W = w[mp].sum(); prp = int((isp & mp).sum()); chi = 0; rows = 0
    for k in range(L - 1):
        mk = mp & (zr == k); e = w[mk].sum() * prp / W
        if e < 50: continue
        chi += (int((isp & mk).sum()) - e) ** 2 / (e * (1 - prp / mp.sum())); rows += 1
    print(f"  {L} bits: {pr} primes of {tot}. Against look-alikes the gaps squared add to {chi:.0f} over {rows} rows; luck alone gives about {rows - 1}")
