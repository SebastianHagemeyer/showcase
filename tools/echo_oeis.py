"""Terms of the "no echo" sequence, decided exactly, plus the files for an OEIS submission.

For k >= 1 let r(n) be the number whose binary expansion is the first n bits of the binary expansion of k repeated
for ever; equivalently r(n) = floor(k * 2^n / (2^m - 1)), m = number of binary digits of k.
k is a term when every decimal digit position of r(n) is uniformly distributed.

Decision procedure (from the theorem in echo/echo-families.pdf): let L be the least period of the repeated word,
P the value of its first L bits, and  w = v5(P) + (0 if 4 | L else 1 + v5(L)).
Then k is a term exactly when the last w+1 decimal digit positions of r(n) are each uniformly distributed.

  python echo_oeis.py        (checks against the scans, writes echo/b-file.txt)
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

def v5(x):
    c = 0
    while x % 5 == 0: x //= 5; c += 1
    return c

def depth(k):
    b = bin(k)[2:]
    L = next(p for p in range(1, len(b) + 1) if len(b) % p == 0 and b[:p] * (len(b) // p) == b)
    P = int(b[:L], 2)
    return b[:L], L, P, v5(P) + (0 if L % 4 == 0 else 1 + v5(L))

def is_term(k):
    blk, L, P, w = depth(k)
    if blk.count("1") * 2 != L: return False          # the last digit can only be level if half the bits are ones
    bits = [int(c) for c in blk]; M = 10 ** (w + 1)
    x, n = 0, 0
    for _ in range(L * (w + 2)): x = (2 * x + bits[n % L]) % M; n += 1
    start, cnt = (x, n % L), [[0] * 10 for _ in range(w + 1)]
    while True:
        y = x
        for j in range(w + 1): cnt[j][y % 10] += 1; y //= 10
        x = (2 * x + bits[n % L]) % M; n += 1
        if (x, n % L) == start: break
    return all(len(set(c)) == 1 for c in cnt)

if __name__ == "__main__":
    scan = json.load(open(os.path.join(HERE, "echo_level_scan.json")))          # every k <= 65535, six places, brute force
    mine = [k for k in range(1, scan["top"] + 1) if is_term(k)]
    print("k <= %d: procedure finds %d, brute-force scan finds %d, same list: %s" % (scan["top"], len(mine), len(scan["level"]), mine == scan["level"]))
    p21 = os.path.join(HERE, "echo_level_scan_21.json")
    if os.path.exists(p21):
        s21 = json.load(open(p21)); extra = [k for k in s21["level"] if depth(k)[3] > 0]
        print("k < 2^21: scan (three places) finds %d; with depth w > 0: %d, first %s; procedure agrees on those: %s" % (
            len(s21["level"]), len(extra), extra[:5], all(is_term(k) for k in extra)))
        import random; random.seed(1)
        sample = random.sample(range(65536, 2 ** 21), 20000); lv = set(s21["level"])
        print("random 20,000 numbers between 2^16 and 2^21: procedure agrees with the scan on all: %s" % all(is_term(k) == (k in lv) for k in sample))
    with open(os.path.join(HERE, "..", "echo", "b-file.txt"), "w", newline="\n") as f:
        for i, k in enumerate(mine, 1): f.write("%d %d\n" % (i, k))
    data = ", ".join(map(str, mine)); cut = data[:260].rsplit(",", 1)[0]
    print("DATA (%d terms): %s" % (cut.count(",") + 1, cut))
