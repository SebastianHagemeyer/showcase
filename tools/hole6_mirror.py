"""Rabbit hole 6: what the 67s and the 97s share, and what they don't.

Shared: on every row, the 97s number is the 67s number with its bits read backwards
(67 = 1000011, 97 = 1100001). Both are a power of two with a 3 attached, at opposite ends.

This lines the two clocks up row by row, counts the rows where both can be prime, works out
how many rows should have BOTH prime, and asks a wider question: is a number more likely to
be prime if its backwards twin is?

  python hole6_mirror.py > hole6_mirror.json
"""
import json, math, sys
import numpy as np
import gmpy2
from sympy import n_order, primerange, discrete_log

SIEVE = 100000
TOP = 2205000          # both published lists are complete at least this far
EG = math.exp(0.5772156649015329)
K67 = [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]
M97 = [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353]


def dead_rows(A, C, shift):
    """dead[row] for the family A*2^k + C, where row = k + shift."""
    dead = np.zeros(TOP + 1, dtype=bool)
    for q in primerange(3, SIEVE):
        if A % q == 0: continue
        t = (-C * pow(A, -1, q)) % q
        if t == 0: continue
        try: k0 = discrete_log(q, t, 2)
        except ValueError: continue
        per = n_order(2, q)
        start = k0 + shift
        dead[start::per] = True
    return dead


def rev(n): return int(bin(n)[:1:-1], 2)

if __name__ == "__main__":
    out = {}
    # 1. mirror check
    out["mirror_rows_checked"] = sum(1 for n in range(3, 400) if rev((1 << (n - 1)) + 3) == 3 * (1 << (n - 2)) + 1)
    # 2. the two clocks, lined up by row
    d67, d97 = dead_rows(1, 3, 1), dead_rows(3, 1, 2)
    hours = []
    for h in range(60):
        rows = np.arange(120 + h, 6000, 60)
        a, b = not d67[rows].all(), not d97[rows].all()       # live on the 60-hour clock = not always dead
        hours.append("both" if a and b else "67s" if a else "97s" if b else "neither")
    # use the small clock primes only for the hour labels
    def clock_dead(A, C, shift):
        dd = np.zeros(60, dtype=bool)
        for q in (5, 7, 11, 13, 61):
            t = (-C * pow(A, -1, q)) % q
            try: k0 = discrete_log(q, t, 2)
            except ValueError: continue
            per = n_order(2, q)
            for k in range(k0, 60 + per, per): dd[(k + shift) % 60] = True
        return dd
    c67, c97 = clock_dead(1, 3, 1), clock_dead(3, 1, 2)
    label = ["neither" if c67[h] and c97[h] else "97s" if c67[h] else "67s" if c97[h] else "both" for h in range(60)]
    r67 = [k + 1 for k in K67 if k >= 3]; r97 = [m + 2 for m in M97 if m >= 2]
    out["hours"] = label
    out["count"] = {k: label.count(k) for k in ("both", "67s", "97s", "neither")}
    out["known_by_kind"] = {"67s": {k: sum(1 for r in r67 if label[r % 60] == k) for k in ("both", "67s", "97s", "neither")},
                            "97s": {k: sum(1 for r in r97 if label[r % 60] == k) for k in ("both", "67s", "97s", "neither")}}
    # 3. rows where both are prime
    both_rows = sorted(set(r67) & set(r97))
    n = np.arange(TOP + 1).astype(float); n[:2] = 2
    p67 = np.where(d67, 0, EG * math.log(SIEVE) / ((n - 1) * math.log(2))); p97 = np.where(d97, 0, EG * math.log(SIEVE) / ((n - 2 + math.log2(3)) * math.log(2)))
    prod = p67 * p97
    out["both_prime_rows"] = both_rows
    out["both_expected"] = {"rows 40 to 2.2 million": round(float(prod[40:].sum()), 2), "rows 69 to 2.2 million": round(float(prod[69:].sum()), 3),
                            "past 2.2 million, for ever": round(float(prod[TOP - 200000:].sum() / 200000 * TOP * TOP * (1 / TOP)), 5)}
    out["both_alive_share"] = round(float((~d67[40:] & ~d97[40:]).mean()), 4)
    out["alive_share"] = [round(float((~d67[40:]).mean()), 4), round(float((~d97[40:]).mean()), 4)]
    # 4. the wider question: primes and their backwards twins, all odd numbers of 20 to 24 bits
    res = []
    for bits in (16, 20, 24):
        lo, hi = 1 << (bits - 1), 1 << bits
        odd = [x for x in range(lo + 1, hi, 2)]
        pr = set(x for x in odd if gmpy2.is_prime(x))
        twin_prime = sum(1 for x in pr if rev(x) in pr)
        share_all = len(pr) / len(odd)
        res.append(dict(bits=bits, odd=len(odd), primes=len(pr), share=round(share_all, 4), twin_share=round(twin_prime / len(pr), 4)))
        print(bits, res[-1], file=sys.stderr, flush=True)
    out["backwards"] = res
    json.dump(out, sys.stdout)
    print({k: v for k, v in out.items() if k not in ("hours",)}, file=sys.stderr)
