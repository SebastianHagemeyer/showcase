"""Stale, leaky or echoing, in every base.

For each base and each repeating family this takes the last J digits of the family's numbers,
follows them round one whole cycle, and counts how often each digit lands in each place from
the end. The counts are exact. A place is "level" when every digit gets exactly the same count.

Also sweeps the cousins of the 67s, 2^k + c, to see how deep their pattern reaches in each base.

  python base_sweep.py > base_sweep.json
"""
import json, sys
import numpy as np

BASES = {3: 11, 4: 9, 5: 8, 6: 11, 7: 7, 8: 6, 9: 6, 10: 8, 12: 6, 14: 6}   # base -> places looked at
BITS = {"666s": "1010011010", "357s": "0101100101"}
AFFINE = {                       # threads: seeds, then x -> mul * x + add
    "0101": ([1], 4, 1), "1010": ([2], 4, 2),
    "97s": ([7], 2, -1), "67s": ([7], 2, -3),
    "1null1s": ([3], 2, -1), "null1nulls": ([0], 2, 2),
    "000111s": ([1, 3, 7], 64, 7), "111000s": ([8, 24, 56], 64, 56),
}
WARM = 600                       # steps thrown away before the cycle is measured


def cycle_affine(seed, mul, add, M):
    x = seed % M
    for _ in range(WARM): x = (mul * x + add) % M
    start, out = x, []
    while True:
        out.append(x); x = (mul * x + add) % M
        if x == start: return out


def cycle_bits(bits, M):
    x, n, L = 0, 0, len(bits)
    for _ in range(WARM): x = (2 * x + int(bits[n % L])) % M; n += 1
    start, out = (x, n % L), []
    while True:
        out.append(x); x = (2 * x + int(bits[n % L])) % M; n += 1
        if (x, n % L) == start: return out


def gaps(cycles, base, J):
    """Gap between the most and least common digit at each place, in percentage points, exact when 0."""
    res = []
    for place in range(J):
        share = np.zeros(base)
        for c in cycles:                                  # threads count equally
            a = (np.array(c, dtype=np.int64) // base ** place) % base
            share += np.bincount(a, minlength=base) / len(c) / len(cycles)
        counts_equal = all(len(set(np.bincount((np.array(c, dtype=np.int64) // base ** place) % base, minlength=base).tolist())) == 1 for c in cycles)
        res.append(0.0 if counts_equal else float((share.max() - share.min()) * 100))
    return res


def depth(g):
    d = 0
    for i, v in enumerate(g):
        if v: d = i + 1
    return d


if __name__ == "__main__":
    out = {"places": BASES, "families": {}, "cousins": {}}
    for base, J in BASES.items():
        M = base ** J
        fam = {}
        for name, (seeds, mul, add) in AFFINE.items():
            fam[name] = gaps([cycle_affine(s, mul, add, M) for s in seeds], base, J)
        for name, bits in BITS.items():
            fam[name] = gaps([cycle_bits(bits, M)], base, J)
        out["families"][str(base)] = fam
        # cousins of the 67s: 2^k + c
        cyc = cycle_affine(1, 2, 0, M)                    # the powers of two themselves
        arr = np.array(cyc, dtype=np.int64)
        deep = {}
        for c in range(1, 128):
            g = []
            for place in range(J):
                a = ((arr + c) % M // base ** place) % base
                cnt = np.bincount(a, minlength=base)
                g.append(0 if cnt.max() == cnt.min() else 1)
            deep[c] = depth(g)
        out["cousins"][str(base)] = deep
        print(base, {k: depth(v) for k, v in fam.items()}, "cousin depths seen:", sorted(set(deep.values())), file=sys.stderr, flush=True)
    # a quick look at bigger even bases: are the powers of two level past the last digit,
    # and how deep do the cousins 2^k + c reach for c = 1, 3, 5, 7, 9, 15?
    out["more"] = {}
    for base, J in ((18, 5), (20, 4), (22, 5), (26, 5), (28, 4), (30, 4), (34, 4), (38, 4), (50, 4)):
        M = base ** J
        arr = np.array(cycle_affine(1, 2, 0, M), dtype=np.int64)

        def reach(c):
            g = []
            for place in range(J):
                cnt = np.bincount(((arr + c) % M // base ** place) % base, minlength=base)
                g.append(0 if cnt.max() == cnt.min() else 1)
            return depth(g)
        out["more"][str(base)] = dict(places=J, powers=reach(0), cousins=[reach(c) for c in (1, 3, 5, 7, 9, 15)],
                                      f97=depth(gaps([cycle_affine(7, 2, -1, M)], base, J)),
                                      f0101=depth(gaps([cycle_affine(1, 4, 1, M)], base, J)))
        print(base, out["more"][str(base)], file=sys.stderr, flush=True)
    json.dump(out, sys.stdout)
