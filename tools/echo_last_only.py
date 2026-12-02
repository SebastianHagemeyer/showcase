"""The numbers whose family is level in every decimal place after the last, but not in the last ("last digit only").

Exact, using the depth theorem: tally places 1 to w+1 of the family. If place w+1 is uneven the family echoes for ever.
If it is level, every later place is level, and the family is "last digit only" when place 1 is the only uneven one.

Also checks an infinite family: 2^m + 1 with m = 1 mod 4 and m + 1 not a multiple of 5 (33, 8193, 131073, ...).

  python echo_last_only.py      (writes echo_last_only.json, ../echo/last-digit-only.txt and ../echo/lastonly.js)
"""
import json, math, os
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
TOP = 65535

def v5(x):
    c = 0
    while x % 5 == 0: x //= 5; c += 1
    return c

def prim(b):
    for p in range(1, len(b) + 1):
        if len(b) % p == 0 and b == b[:p] * (len(b) // p): return b[:p]

def info(k):
    """(block length, depth w, deepest uneven place), with 99 meaning it echoes for ever"""
    blk = prim(bin(k)[2:]); L = len(blk); P = int(blk, 2); w = v5(P) + (0 if L % 4 == 0 else 1 + v5(L))
    e5 = (1 + v5(L)) if L % 4 == 0 else 0
    J = w + 1; M = 10 ** J; per = 4 * 5 ** (J - 1 + e5); T = L // math.gcd(L, per) * per
    bits = [int(c) for c in blk]; x = n = 0
    for _ in range(L * (J + 1)): x = (2 * x + bits[n % L]) % M; n += 1
    cnt = [[0] * 10 for _ in range(J)]
    for _ in range(T):
        y = x
        for j in range(J): cnt[j][y % 10] += 1; y //= 10
        x = (2 * x + bits[n % L]) % M; n += 1
    lev = [len(set(c)) == 1 for c in cnt]
    if not lev[J - 1]: return L, w, 99
    return L, w, max([j + 1 for j in range(J) if not lev[j]], default=0)

if __name__ == "__main__":
    terms, byBits, byDepth, fams = [], Counter(), Counter(), set()
    totalBits = Counter()
    for k in range(1, TOP + 1):
        totalBits[k.bit_length()] += 1
        L, w, d = info(k)
        if d == 1:
            terms.append(k); byBits[k.bit_length()] += 1; byDepth[w] += 1; fams.add(prim(bin(k)[2:]))
    # cross-check against the six-place brute-force census (every number to 16,383)
    cen = json.load(open(os.path.join(HERE, "echo_census.json")))
    brute = cen["cats"][1]["count"]; mine = sum(1 for k in terms if k <= cen["top"])
    # the infinite family 2^m + 1
    fam = []
    for m in range(2, 121):
        L, w, d = info(2 ** m + 1)
        fam.append((m, d == 1, m % 4 == 1 and (m + 1) % 5 != 0))
    out = {"top": TOP, "count": len(terms), "families": len(fams), "by_bits": {str(b): [byBits[b], totalBits[b]] for b in sorted(totalBits)},
           "by_depth": {str(k): v for k, v in sorted(byDepth.items())}, "first": terms[:60],
           "check_16383": {"this_method": mine, "brute_force": brute, "same": mine == brute},
           "family_2m1": {"tested_to_m": 120, "rule_matches": all(a == b for _, a, b in fam), "hits": [m for m, a, _ in fam if a][:12],
                          "numbers": [2 ** m + 1 for m, a, _ in fam if a][:6]}}
    json.dump(out, open(os.path.join(HERE, "echo_last_only.json"), "w"))
    open(os.path.join(HERE, "..", "echo", "lastonly.js"), "w").write("window.LASTONLY=" + json.dumps(out, separators=(",", ":")) + ";\n")
    with open(os.path.join(HERE, "..", "echo", "last-digit-only.txt"), "w", newline="\n") as f:
        f.write("# Numbers below 65,536 whose family is level in every decimal place after the last, but not in the last.\n# One per line. Made by tools/echo_last_only.py.\n")
        for k in terms: f.write("%d\n" % k)
    for k, v in out.items(): print(k, ":", v)
