"""Computer check for the proof that doubling places on repeat cast out 2^p - 1 (proofs/ #p11).

Read binary with places 1, 2, 4 ... 2^(p-1) on repeat, nothing moved, and keep reading the answer.
The claim is that every number stops at its remainder by 2^p - 1, with 2^p - 1 standing in for 0.
Checked here for p from 2 to 6 and every number below 2^20, along with each step of the proof:
the reading is the digit sum in base 2^p, it keeps the remainder, and it is smaller than any
number of two or more digits.

  python castout.py
"""
TOP = 1 << 20
for p in range(2, 7):
    B = 1 << p; M = B - 1
    def read(x):
        s = 0; k = 0
        while x:
            if x & 1: s += 1 << (k % p)
            x >>= 1; k += 1
        return s
    def digit_sum(x):
        s = 0
        while x: s += x % B; x //= B
        return s
    tally = {}
    for n in range(1, TOP):
        r = read(n)
        assert r == digit_sum(n) and r % M == n % M and (r < n if n >= B else r == n)
        x = n
        while read(x) != x: x = read(x)
        assert x == (n % M or M)
        if n % 2: tally[x] = tally.get(x, 0) + 1
    print("places", " ".join(str(1 << k) for k in range(p)), "on repeat: every number below", format(TOP, ","),
          "stops at its remainder by", M, "| odd numbers per ending:", min(tally.values()), "to", max(tally.values()))
print("all checks passed")
