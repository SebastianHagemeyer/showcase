"""The Carryless Projections (carryless-projections/): the Prime Projections picture with carryless multiplication.

Ring n, square k <= n holds n (x) k, where (x) multiplies digit by digit in base b and adds each column mod b
(no carries). The square is orange (new) when n (x) k is in no smaller ring, green when it is.
Checks every claim on the page:
  python tools/clproj.py [binary rings] [base 3 rings] [base 10 rings]
"""
import sys
R2 = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
R3 = int(sys.argv[2]) if len(sys.argv) > 2 else 729
R10 = int(sys.argv[3]) if len(sys.argv) > 3 else 1000

def clmul2(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        a <<= 1; b >>= 1
    return r
def dig(n, b):
    d = []
    while n: d.append(n % b); n //= b
    return d
def clb(b):
    def m(x, y):
        p, q = dig(x, b), dig(y, b); o = [0] * (len(p) + len(q) - 1)
        for i, u in enumerate(p):
            if u:
                for j, v in enumerate(q): o[i + j] = (o[i + j] + u * v) % b
        return sum(c * b ** i for i, c in enumerate(o))
    return m
def table(mul, R):
    seen, NEW, PROD = set(), [None], [None]
    for n in range(1, R + 1):
        row = [mul(n, k) for k in range(1, n + 1)]
        NEW.append([x not in seen for x in row]); PROD.append(row); seen.update(row)
    return NEW
def share(NEW, R):
    t = sum(sum(r) for r in NEW[1:R + 1]); c = R * (R + 1) // 2
    return f"{t/c*63:.1f} of 63 ({t/c*100:.1f}%)"
def full(NEW, R): return [n for n in range(2, R + 1) if all(NEW[n])]
def factors_small(mul, R, N):   # numbers up to N that are a (x) b with 1 < b <= a < themselves... via the table
    out = set()
    for a in range(2, R + 1):
        for b in range(2, a + 1):
            out.add(mul(a, b))
    return out

ok = lambda c: "yes" if c else "NO"
print("== ordinary, binary carryless, base 3 carryless, base 10 carryless: share of new squares")
NO = table(lambda a, b: a * b, 1024); N2 = table(clmul2, R2); N3 = table(clb(3), R3); N10 = table(clb(10), R10)
print("  ordinary to 1,024:", share(NO, 1024)); print("  binary to 1,024:", share(N2, 1024), "| to", R2, share(N2, R2))
print("  base 3 to", R3, share(N3, R3), "| base 10 to", R10, share(N10, R10))

# carryless primes: binary irreducible = not a (x) b with a, b >= 2
def irr2(n):
    if n < 2: return False
    for a in range(2, n):
        if 2 * (a.bit_length() - 1) > n.bit_length() - 1: break
        x = n
        while x and x.bit_length() >= a.bit_length(): x ^= a << (x.bit_length() - a.bit_length())
        if x == 0: return False
    return True
P2 = [n for n in range(2, R2 + 1) if irr2(n)]
print("\n== a ring is new all the way exactly when it is a carryless prime")
print("  binary to", R2, ":", ok(full(N2, R2) == P2), len(P2), "carryless primes; first", P2[:14])
m3 = clb(3)
comp3 = set(m3(a, b) for a in range(3, R3 + 1) for b in range(3, R3 + 1) if len(dig(a, 3)) + len(dig(b, 3)) - 1 <= len(dig(R3, 3)))
def irr3(n): return n >= 3 and n not in comp3      # not a product of two non-units (units are 1 and 2)
F3 = full(N3, R3); lead = lambda n, b: dig(n, b)[-1]
monic = [n for n in range(3, R3 + 1) if irr3(n) and lead(n, 3) == 1]
print("  base 3 to", R3, ": full rings = carryless primes with first digit 1:", ok(F3 == monic), len(monic), "of", sum(irr3(n) for n in range(3, R3 + 1)), "carryless primes; first", F3[:10])
print("  base 3 rings starting with digit 2 that are new all the way:", sum(1 for n in F3 if lead(n, 3) == 2))
print("  base 10 full rings to", R10, ":", full(N10, R10))
print("  ordinary full rings are the primes to 1,024:", ok(full(NO, 1024) == [n for n in range(2, 1025) if all(n % d for d in range(2, int(n ** .5) + 1))]))

print("\n== the half rule: an even ring is green on every square below half (binary), the third rule in base 3")
bad = sum(1 for n in range(2, R2 + 1, 2) for k in range(1, n) if 2 * k < n and N2[n][k - 1]); print("  binary exceptions:", bad)
bad = sum(1 for n in range(3, R3 + 1, 3) for k in range(1, n) if 3 * k < n and N3[n][k - 1]); print("  base 3, rings ending in 0, squares below a third, exceptions:", bad)
bad = sum(1 for n in range(10, R10 + 1, 10) for k in range(1, n) if 10 * k < n and N10[n][k - 1]); print("  base 10, rings ending in 0, squares below a tenth, exceptions:", bad)
# the 2/3 rule bends: binary rings that are carryless multiples of 3 = an even count of 1 bits
ev = [n for n in range(2, R2 + 1) if bin(n).count("1") % 2 == 0]
def rule3(n, k):   # n = 3 (x) m, k = 2j: n (x) k = (2m) (x) (3 (x) j)
    if k % 2: return False
    x = n; m = 0
    # carryless divide n by 3
    q = 0
    while x and x.bit_length() >= 2:
        s = x.bit_length() - 2; q |= 1 << s; x ^= 3 << s
    if x: return False
    return 2 * q < n and clmul2(3, k // 2) < n
r3 = sum(1 for n in ev for k in range(1, n + 1) if rule3(n, k)); r3new = sum(1 for n in ev for k in range(1, n + 1) if rule3(n, k) and N2[n][k - 1])
def div3ok(n):   # does 3 = x + 1 go into n carrylessly?
    x = n
    while x.bit_length() >= 2: x ^= 3 << (x.bit_length() - 2)
    return x == 0
print("  binary: carryless multiple of 3 = even count of 1 bits:", ok(all(div3ok(n) == (bin(n).count("1") % 2 == 0) for n in range(1, R2 + 1))))
print("  binary x+1 rule squares:", r3, "all green:", ok(r3new == 0))
# where the x+1 rule stops: by k/n
import math
B = 12; hit = [0] * B; tot = [0] * B
for n in ev:
    if n < 256: continue
    for k in range(2, n + 1, 2):
        i = min(B - 1, int(k / n * B)); tot[i] += 1; hit[i] += rule3(n, k)
print("  binary x+1 rule share by k/n (twelfths), rings 256+ with an even count of 1s:", " ".join(f"{h/t*63:.0f}" if t else "-" for h, t in zip(hit, tot)))
hitO = [0] * B; totO = [0] * B
for n in range(258, 1025, 3):
    for k in range(2, n + 1, 2):
        i = min(B - 1, int(k / n * B)); totO[i] += 1; hitO[i] += 3 * k < 2 * n
print("  ordinary 2/3 rule share by k/n, rings divisible by 3:", " ".join(f"{h/t*63:.0f}" for h, t in zip(hitO, totO)))

print("\n== prime squares: ordinary past half-way always new; binary in the ring's own power-of-2 block always new")
badO = sum(1 for n in range(2, 1025) for k in range(2, n + 1) if 2 * k > n and all(k % d for d in range(2, int(k ** .5) + 1)) and not NO[n][k - 1]); print("  ordinary exceptions:", badO)
S2 = set(P2)
badB = sum(1 for n in range(2, R2 + 1) for k in range(2, n + 1) if k in S2 and k.bit_length() == n.bit_length() and not N2[n][k - 1]); print("  binary exceptions:", badB)
lower = [(n, k) for n in range(2, R2 + 1) for k in range(2, n + 1) if k in S2 and k.bit_length() == n.bit_length() - 1]
print("  binary prime squares one block lower: new", sum(N2[n][k - 1] for n, k in lower), "of", len(lower))

print("\n== the staircase: at ring 2^d every square from 2^(d-1) up is new; how the block below the diagonal fills")
for d in range(2, R2.bit_length()):
    n = 1 << d
    if n > R2: break
    print(f"  ring {n}: squares {n//2}..{n} all new: {ok(all(N2[n][n//2 - 1:]))}; squares below {n//2} new: {sum(N2[n][:n//2 - 1])}")
d = R2.bit_length() - 2; lo = 1 << d
print(f"  rings {lo}..{2*lo - 1}, squares {lo//2}..{lo - 1} (one block below): share new by eighths of the way down the block:")
for e in range(8):
    rs = range(lo + e * lo // 8, lo + (e + 1) * lo // 8)
    t = sum(sum(N2[n][lo // 2 - 1:lo - 1]) for n in rs); c = len(rs) * (lo // 2)
    print(f"    {e}/8: {t/c*63:.1f} of 63")
