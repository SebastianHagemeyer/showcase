"""Stacking the no-echos (echo/ page, section "Stacking the no-echos").

A no-echo number has a bit length that is a multiple of 4, half its bits ones, and is not a multiple of 5
(the list in echo/b-file.txt). A family is all of them with the same length.

1. Copies of 1010... started at each no-echo number, overlapped by flipping (XOR): column c is column c - 2,
   flipped if a copy starts at c. Prints how each choice of families ends.
2. The numbers of a family flipped together (XOR of all of them): prints 101, 1010101, ... = (2^L - 1) / 3.
3. Checks that pattern for every family up to MAXBITS (default 1000) by counting, mod 2, the members with a 1
   in each of the four kinds of place (place mod 4) and the whole family. Not a proof.
4. With --primes: is the stack on in a prime's column more often than in a look-alike's (odd, no small
   factor)? Matched on the top 6 bits, inside the 20- and 24-bit bands. Needs numpy, about a minute.

The page works out parts 1 and 2 itself in the browser (echo/stack.js); this script is the cross-check.
Usage: python tools/echo_stack.py [MAXBITS] [--primes]
"""
import sys, math, itertools

def family(L):
    h = L // 2
    return [n for n in range(1 << (L - 1), 1 << L) if bin(n).count("1") == h and n % 5]

def stack(starts, hi):
    S = set(starts); col = [0] * (hi + 3)
    for c in range(hi + 3):
        col[c] = (1 if c in S else 0) ^ (col[c - 2] if c >= 2 else 0)
    return col

def part1(F):
    print("1. Copies of 1010 at every no-echo number")
    for r in range(1, 5):
        for combo in itertools.combinations(sorted(F), r):
            starts = sorted(x for L in combo for x in F[L]); last = starts[-1]
            col = stack(starts, last + 2)
            ev = sum(1 for s in starts if s % 2 == 0); od = len(starts) - ev
            if col[last + 1] and col[last + 2]:
                end = "runs on as 1111 for ever from column %d" % last
            else:
                end = "last 1 at column %d, then 0 for ever" % max(c for c in range(last + 1) if col[c])
            print("   %-16s %5d copies (%d even, %d odd): %s" % ("+".join(map(str, combo)) + " bits", len(starts), ev, od, end))
    print("   9 and 12 alone, columns 0 to 30:", "".join(map(str, stack([9, 12], 30)[:31])))

def part2(F):
    print("\n2. Each family flipped together")
    for L, f in sorted(F.items()):
        x = 0
        for v in f: x ^= v
        cnt = [sum((v >> i) & 1 for v in f) for i in range(L)]
        print("   %2d bits: %5d numbers, all flipped = %d = %s, (2^%d - 1)/3 = %d; ones per place (last first) %s"
              % (L, len(f), x, bin(x)[2:], L, (2 ** L - 1) // 3, cnt[:8]))

def parity(L, forced):
    """Parity of the count of L-bit no-echo numbers, with a 1 at place `forced` if given."""
    import numpy as np
    h = L // 2
    dp = np.zeros((h + 2, 5), np.uint8); dp[1, pow(2, L - 1, 5)] = 1
    for p in range(L - 2, -1, -1):
        w = pow(2, p, 5)
        nd = dp.copy() if p != forced else np.zeros_like(dp)
        nd[1:] ^= np.roll(dp, w, axis=1)[:-1]
        dp = nd
    return int(dp[h, 1:].sum() & 1)

def part3(maxbits):
    print("\n3. Every family up to %d bits: whole family even, places 0 1 2 3 give odd even odd even?" % maxbits)
    bad = []
    for L in range(4, maxbits + 1, 4):
        got = (parity(L, None), [parity(L, p) for p in (0, 1, 2, 3)])
        if got != (0, [1, 0, 1, 0]): bad.append((L, got))
    print("   %d families checked, exceptions: %s" % (maxbits // 4, bad or "none"))
    print("   without the rule against multiples of 5, 12 bits ending in 1: %d numbers; with it: %d"
          % (math.comb(10, 4), sum(1 for n in family(12) if n % 2)))

def part4():
    import numpy as np
    B = 24; N = 1 << B; n = np.arange(N, dtype=np.int64)
    pc = np.zeros(N, np.int8); x = n.copy()
    while x.any(): pc += (x & 1).astype(np.int8); x >>= 1
    L = np.zeros(N, np.int64); L[1:] = np.floor(np.log2(n[1:])).astype(np.int64) + 1
    ne = (L % 4 == 0) & (2 * pc == L) & (n % 5 != 0) & (n > 0)
    col = np.cumsum((ne & (n % 2 == 1)).astype(np.int64)) % 2      # stack bit in odd columns
    isp = np.ones(N, bool); isp[:2] = False
    for q in range(2, int(N ** .5) + 1):
        if isp[q]: isp[q * q::q] = False
    print("\n4. Stack column at primes vs look-alikes (shares out of 63)")
    for band, lim in ((20, 100), (24, 1000)):
        rough = n % 2 == 1
        for q in range(3, lim, 2):
            if isp[q]: rough &= (n % q != 0) | (n == q)
        m = L == band; P = np.nonzero(m & isp)[0]; C = np.nonzero(m & rough & ~isp)[0]
        sP = (P >> (band - 7)) & 63; sC = (C >> (band - 7)) & 63
        d = var = tp = tq = 0.0
        for s in range(64):
            a = col[P[sP == s]]; b = col[C[sC == s]]
            if len(a) < 50 or len(b) < 50: continue
            w = len(a) / len(P); p = a.mean(); q = b.mean(); pool = (a.sum() + b.sum()) / (len(a) + len(b))
            d += w * (p - q); var += w * w * pool * (1 - pool) * (1 / len(a) + 1 / len(b)); tp += w * p; tq += w * q
        print("   %d-bit numbers: primes %.2f | look-alikes %.2f | %.1f spreads" % (band, 63 * tp, 63 * tq, abs(d) / math.sqrt(var)))

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    F = {L: family(L) for L in (4, 8, 12, 16)}
    part1(F); part2(F); part3(int(args[0]) if args else 1000)
    if "--primes" in sys.argv: part4()
