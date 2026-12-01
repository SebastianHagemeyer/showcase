"""Do the last digits of a binary pattern always settle to fixed shares?

1. Every repeating block of bits up to 10 long (added one bit per row on the right):
   find the exact cycle of the last digit and of the last two digits, and the shares over one cycle.
2. The left-growing families: the same.
3. The two patterns that never repeat (Fibonacci rows, prime rows): tally the last digit at
   bigger and bigger counts and watch whether the shares settle.

  python converge.py > converge.json
"""
import json, sys
from collections import Counter
from fractions import Fraction
import numpy as np


def cycle(step, state):
    """Run a finite-state rule until it loops. Returns (rows before the loop starts, the loop)."""
    seen, seq = {}, []
    while state not in seen:
        seen[state] = len(seq); seq.append(state); state = step(state)
    return seen[state], seq[seen[state]:]


def right(bits, M=100):
    L = len(bits)
    pre, loop = cycle(lambda s: ((2 * s[0] + int(bits[s[1]])) % M, (s[1] + 1) % L), (int(bits[0]) % M, 1 % L))
    return pre, [s[0] for s in loop]


def affine(seeds, mul, add, M=100):
    out = []
    for s in seeds:
        pre, loop = cycle(lambda x: (mul * x + add) % M, s % M)
        out.append((pre, loop))
    return out


def shares(vals, place):
    c = Counter((v // 10 ** place) % 10 for v in vals)
    return {d: Fraction(c.get(d, 0), len(vals)) for d in range(10)}


def canon(bits):
    return min(bits[i:] + bits[:i] for i in range(len(bits)))


if __name__ == "__main__":
    out = {}
    # 1. every repeating block
    seen, rows = set(), []
    for L in range(1, 11):
        for v in range(1, 2 ** L):
            bits = format(v, "0%db" % L)
            if any(L % p == 0 and bits == bits[:p] * (L // p) for p in range(1, L)): continue   # a shorter block repeated
            if canon(bits) in seen: continue
            seen.add(canon(bits))
            pre, loop = right(bits)
            last, second = shares(loop, 0), shares(loop, 1)
            rows.append(dict(bits=bits, pre=pre, cycle=len(loop),
                             last_used=sum(1 for x in last.values() if x), last_level=len(set(x for x in last.values() if x)) == 1,
                             second_level=len(set(second.values())) == 1,
                             last={str(d): float(x) for d, x in last.items()}, second={str(d): float(x) for d, x in second.items()}))
    out["blocks"] = dict(count=len(rows), cycles=sorted(Counter(r["cycle"] for r in rows).items()),
                         last_used=sorted(Counter(r["last_used"] for r in rows).items()),
                         second_level=sum(r["second_level"] for r in rows), longest_wait=max(r["pre"] for r in rows),
                         examples=[r for r in rows if r["bits"] in ("1", "10", "110", "1100", "111000", "1010011010", "11110000")])
    print("blocks", out["blocks"]["count"], "cycle lengths", out["blocks"]["cycles"], "digits used in last place", out["blocks"]["last_used"],
          "second-last exactly level in", out["blocks"]["second_level"], "longest wait", out["blocks"]["longest_wait"], file=sys.stderr)
    # 2. the left-growing families
    fams = {"0101": ([1], 4, 1), "1010": ([2], 4, 2), "97s": ([7], 2, -1), "67s": ([7], 2, -3), "1null1s": ([3], 2, -1),
            "null1nulls": ([0], 2, 2), "000111s": ([1, 3, 7], 64, 7), "111000s": ([8, 24, 56], 64, 56)}
    out["families"] = {}
    for name, (seeds, mul, add) in fams.items():
        one = affine(seeds, mul, add, 10); two = affine(seeds, mul, add, 100)
        out["families"][name] = dict(last_cycle=[len(l) for _, l in one], two_cycle=[len(l) for _, l in two],
                                     last=[[v % 10 for v in l] for _, l in one])
        print(name, out["families"][name], file=sys.stderr)
    # 3. the patterns that never repeat
    N = 10 ** 7
    sv = np.ones(N + 1, dtype=bool); sv[:2] = False
    for i in range(2, int(N ** .5) + 1):
        if sv[i]: sv[i * i::i] = False
    fib = np.zeros(N + 1, dtype=bool); a, b = 1, 2
    while a <= N: fib[a] = True; a, b = b, a + b
    marks = [10 ** k for k in range(2, 8)] + [int(x) for x in (1.5e3, 2.5e3, 4e3, 6.5e3, 1.6e4, 2.6e4, 4.2e4, 6.8e4, 1.1e5, 1.8e5, 2.9e5, 4.6e5, 7.5e5, 1.2e6, 2e6, 3.2e6, 5.2e6, 8.4e6)]
    marks = sorted(set(marks))
    for name, flag in (("Prime family", sv), ("Fibonacci family", fib)):
        x, cnt, snaps, mi = 0, [0] * 10, [], 0
        fl = flag.tolist()
        for n in range(1, N + 1):
            x = (2 * x + fl[n]) % 10; cnt[x] += 1
            if n == marks[mi]:
                snaps.append(dict(rows=n, share=[round(c / n, 4) for c in cnt])); mi += 1
                if mi == len(marks): break
        out[name] = snaps
        for s in snaps: print(name, s["rows"], s["share"], file=sys.stderr)
    json.dump(out, sys.stdout)
