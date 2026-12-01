"""Base 1 and base 8.

1. A tally of n strokes read in base b is (b^n - 1)/(b - 1). Which lengths give primes?
2. The first 100,000 numbers of each family written in base 8: how often each digit turns up.
3. Which base-8 digits each family ever uses past its first two digits.
Results go to tools/base8_study.json.
"""
import json, sys, time
from collections import Counter
import gmpy2
from gmpy2 import mpz

LIMIT = 2000          # longest tally tried
ROWS = 100000         # numbers per family for the tally

def tally_primes(b, limit=LIMIT):
    out = []
    for n in range(2, limit + 1):
        if not gmpy2.is_prime(n) and b not in (4, 8, 16, 32, 64):
            continue      # a composite length always splits (checked separately for the power-of-two bases)
        v = (mpz(b) ** n - 1) // (b - 1)
        if gmpy2.is_prime(v, 10):
            out.append(n)
    return out

def bits_family(bit, rows):
    """Right-growing family: one bit added per row. Yields every row."""
    x = mpz(0)
    for i in range(1, rows + 1):
        x = 2 * x + bit(i)
        yield x

def chain(pre, seeds, m, c, rows):
    out = 0
    for v in pre:
        out += 1; yield mpz(v)
    th = [mpz(s) for s in seeds]
    for s in th:
        out += 1; yield s
    t = 0
    while out < rows:
        th[t] = m * th[t] + c
        out += 1; yield th[t]; t = (t + 1) % len(th)

def families(rows):
    fib = set(); a, b = 1, 2
    while a <= rows: fib.add(a); a, b = b, a + b
    sv = bytearray([1]) * (rows + 1); sv[0] = sv[1] = 0
    for i in range(2, int(rows ** .5) + 1):
        if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
    return {
        "0101": lambda: chain([], [1], 4, 1, rows),
        "1010": lambda: chain([], [2], 4, 2, rows),
        "97s": lambda: chain([1, 3], [7], 2, -1, rows),
        "67s": lambda: chain([1, 3], [7], 2, -3, rows),
        "1null1s": lambda: chain([1], [3], 2, -1, rows),
        "null1nulls": lambda: chain([0], [0], 2, 2, rows),
        "000111s": lambda: chain([], [1, 3, 7], 64, 7, rows),
        "111000s": lambda: chain([], [8, 24, 56], 64, 56, rows),
        "666s": lambda: bits_family(lambda i: int("1010011010"[(i - 1) % 10]), rows),
        "357s": lambda: bits_family(lambda i: int("0101100101"[(i - 1) % 10]), rows),
        "Fibonacci": lambda: bits_family(lambda i: 1 if i in fib else 0, rows),
        "Prime": lambda: bits_family(lambda i: sv[i], rows),
    }

def study(name, gen):
    tally = Counter(); deep = set()
    for x in gen():
        if x == 0:
            tally["0"] += 1; continue
        s = x.digits(8).encode()
        for d in b"01234567":
            c = s.count(bytes([d]))
            if c: tally[chr(d)] += c
        if len(s) > 6:
            deep.update(chr(c) for c in set(s[4:]))    # digits past the first four
    tot = sum(tally.values())
    return {"digits": tot, "share": {d: tally[d] / tot for d in "01234567"}, "deep": "".join(sorted(deep))}

if __name__ == "__main__":
    rows = int(sys.argv[1]) if len(sys.argv) > 1 else ROWS
    res = {"limit": LIMIT, "rows": rows, "tally": {}, "families": {}}
    for b in (2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 32, 64):
        t = time.time(); res["tally"][str(b)] = tally_primes(b)
        print("base %2d tally primes at lengths %s  (%.0fs)" % (b, res["tally"][str(b)], time.time() - t), flush=True)
    for name, gen in families(rows).items():
        t = time.time(); r = study(name, gen); res["families"][name] = r
        print("%-10s deep digits %-8s %s  (%.0fs)" % (name, r["deep"], " ".join("%s:%.3f%%" % (d, 100 * r["share"][d]) for d in "01234567"), time.time() - t), flush=True)
    json.dump(res, open(__file__.replace(".py", ".json"), "w"), indent=1)
