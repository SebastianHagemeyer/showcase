"""A remainder function that works on zero-free digits directly, for any base b and divisor m.

Zero-free base b uses the digits 1 to b (no 0). To find a number's remainder mod m from those
digits, without turning it back into an ordinary number:
  - if b^k leaves 1 on dividing by m, cut the digits into blocks of k from the right and add the
    blocks (casting out nines is b = 10, m = 9, k = 1);
  - if b^k leaves m - 1 (that is, -1), add the blocks with alternating signs (the test for 11 is
    b = 10, m = 11, k = 1);
  - repeat until the number is small, then take the remainder of that.
The shortest k is used. It works the same for zero-free digits as for ordinary ones, because it
only uses b^k, never the digit 0.

  python zf_mod.py     (checks every case below on every number up to 200,000)
"""
from math import gcd
def zf(n, b):
    d = []
    while n: r = n % b or b; d.append(r); n = (n - r) // b
    return d                                  # lowest digit first
def plan(b, m):
    """(k, sign): the block length and whether blocks alternate in sign."""
    if gcd(b, m) != 1: return None
    x = 1
    for k in range(1, m + 1):
        x = x * b % m
        if x == m - 1 and m > 2: return k, -1
        if x == 1: return k, 1
def zf_mod(n, b, m):
    k, s = plan(b, m)
    while n >= m * b ** k:
        d = zf(n, b)
        blocks = [sum(d[i + j] * b ** j for j in range(k) if i + j < len(d)) for i in range(0, len(d), k)]
        t = sum(v * (s ** i) for i, v in enumerate(blocks))
        n = t % (m * b ** k) if t < 0 else t   # adding a multiple of m keeps the remainder
    return n % m
CASES = [(3, 13), (3, 2), (3, 4), (3, 7), (13, 12), (13, 14), (13, 7), (13, 3), (13, 61), (10, 9), (10, 11), (10, 37)]
for b, m in CASES:
    k, s = plan(b, m)
    ok = all(zf_mod(n, b, m) == n % m for n in range(1, 200001))
    how = ("add blocks of " if s == 1 else "alternate blocks of ") + f"{k} digit{'s' if k > 1 else ''}"
    print(f"  zero-free base {b:2}, mod {m:2}: {how:28} correct for every n up to 200,000: {ok}")
print("  mod 13 in zero-free base 13: just the last digit, with 13 read as 0:",
      all((zf(n, 13)[0] % 13) == n % 13 for n in range(1, 200001)))
