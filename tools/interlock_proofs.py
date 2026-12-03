"""Computer checks for the three interlocking proofs (proofs/ #p7, #p8, #p9).

A family is a string of bits, one more bit per row, each row read as an ordinary number. All
three proofs are about its last digit, which is fixed by the row's last bit and by what the
row leaves on division by 5.

  p7  the Thue-Morse bits 1001 0110 0110 1001 ...: in the first N rows, N a multiple of 16,
      the digits 0 1 2 3 5 6 turn up N/8 times each and 4 7 8 9 turn up N/16 times each
  p8  two blocks of the same length (a multiple of 4) in Thue-Morse order: if their values add
      to a multiple of 5 the last digit repeats the same lopsided counts every 4L rows; if not,
      it tends to (one fifth) x (share of bits of that parity), and after 2L x 2^K rows (K a multiple
      of 4) it is within (1 + 0.8 x 5^(K/4)) / 2^K of it
  p9  the same two blocks in Fibonacci order tend to that same limit, unless both are multiples of 5

Nothing here is the proof. It checks each step and each claim on as many cases as is cheap.

  python interlock_proofs.py
"""
import cmath, math

def t(i): return bin(i).count("1") & 1          # 0 when i has an even number of 1s in binary
def digits(bits):
    v = 0; out = []
    for b in bits:
        v = (2 * v + b) % 10; out.append(v)
    return out
def counts(ds):
    c = [0] * 10
    for d in ds: c[d] += 1
    return c
def bl(n, L): return [(n >> (L - 1 - i)) & 1 for i in range(L)]

# ---------------- p7 ----------------
N = 1 << 16
bits = [1 - t(i) for i in range(N)]
assert all(bits[4 * q:4 * q + 4] == ([1, 0, 0, 1] if t(q) == 0 else [0, 1, 1, 0]) for q in range(N // 4))          # step 1
ds = digits(bits)
eights = {0: set(), 1: set()}
for u in range(N // 8): eights[t(u)].add(tuple(ds[8 * u:8 * u + 8]))
assert eights == {0: {(1, 2, 4, 9, 8, 7, 5, 0)}, 1: {(0, 1, 3, 6, 3, 6, 2, 5)}}                                   # step 4
c = [0] * 10
for n, d in enumerate(ds, 1):
    c[d] += 1
    if n % 16 == 0:
        assert c == [n // 8] * 4 + [n // 16] + [n // 8] * 2 + [n // 16] * 3                                          # the claim
mirror = counts(digits([t(i) for i in range(N)]))
assert mirror == c
v = 0; even = 0
for b in bits:
    v = (2 * v + b) % 100; even += (v // 10) % 2 == 0
print("p7: exact at every multiple of 16 rows up to", format(N, ","), "| mirror string the same | second-last digit even in",
      round(even / N * 100, 3), "% of rows (9/16 is 56.25)")

# ---------------- p8 ----------------
def lay_tm(A, B, blocks):
    out = []
    for j in range(blocks): out.extend(B if t(j) else A)
    return out
total = 0
for L in (4, 8, 12):
    pool = range(1 << L) if L < 12 else range(0, 1 << L, 37)        # every block at 4 and 8 bits, a sample at 12
    n = 0
    for a in pool:
        for b in pool:
            if (a + b) % 5 or a == b == 0: continue
            A, B = bl(a, L), bl(b, L)
            assert ((a << L) + b) % 5 == 0                            # the join is a multiple of 5 too
            D = [x + y for x, y in zip(counts(digits(A + B)), counts(digits(B + A)))]
            got = digits(lay_tm(A, B, 12))
            assert all(counts(got[:4 * L * k]) == [k * x for x in D] for k in (1, 2, 3))
            assert len(set(D)) > 1                                    # never level
            n += 1
    total += n
    print("p8, sum a multiple of 5: %d-bit blocks, %s pairs, the same lopsided counts every %d rows, none level" % (L, format(n, ","), 4 * L))
z = cmath.exp(2j * math.pi / 5)
for K in (4, 8, 12, 16):
    S = sum((1 - 2 * t(q)) * z ** q for q in range(1 << K)); P = 1
    for k in range(K): P *= 1 - z ** (2 ** k)
    assert abs(S - P) < 1e-6 * abs(P) + 1e-6 and abs(abs(P) - 5 ** (K / 4)) < 1e-6 * 5 ** (K / 4)
print("p8, the product: size exactly 5^(K/4) at K = 4, 8, 12, 16")
def off(A, B, K):
    L = len(A); got = digits(lay_tm(A, B, 2 << K)); n = len(got); c = counts(got); p1 = (sum(A) + sum(B)) / (2 * L)
    return max(abs(c[d] / n - (p1 if d % 2 else 1 - p1) / 5) for d in range(10))
ceiling = lambda K: (1 + 0.8 * 5 ** (K / 4)) / 2 ** K           # what the proof allows after 2L x 2^K rows
tested = 0
for L, pool in ((4, range(16)), (8, range(0, 256, 7))):
    for a in pool:
        for b in pool:
            if (a + b) % 5 == 0: continue
            A, B = bl(a, L), bl(b, L)
            assert all(off(A, B, K) <= ceiling(K) + 1e-12 for K in (4, 8, 12)); tested += 1
print("p8, sum not a multiple of 5: %s pairs, each within the proof's ceiling at K = 4, 8, 12" % format(tested, ","))
for a, b, L in ((9, 12, 4), (9, 8, 4), (200, 77, 8), (139, 157, 8)):
    A, B = bl(a, L), bl(b, L); assert (a + b) % 5
    o = [off(A, B, K) for K in (4, 8, 12, 16)]
    assert all(x <= ceiling(K) for x, K in zip(o, (4, 8, 12, 16)))
    print("p8: %d and %d, distance from the limit at K = 4, 8, 12, 16: %s (ceilings %s)" %
          (a, b, ", ".join("%.5f" % x for x in o), ", ".join("%.5f" % ceiling(K) for K in (4, 8, 12, 16))))

# ---------------- p9 ----------------
phi = (1 + 5 ** .5) / 2; al = 2 - phi
w = "0"; nxt = "01"
while len(nxt) < 1 << 17: w, nxt = nxt, nxt + w
fl = [int(ch) for ch in nxt[:1 << 17]]
assert all(fl[m] == math.floor((m + 2) * al) - math.floor((m + 1) * al) for m in range(100000))                      # step 2
assert all(sum(fl[:m]) == math.floor((m + 1) * al) for m in (1, 2, 3, 5, 8, 13, 100, 1000, 54321))
assert all((fl[m] == 1) == ((m + 1) * al % 1 >= 1 - al) for m in range(100000))
def lay_f(A, B, blocks):
    out = []
    for j in range(blocks): out.extend(B if fl[j] else A)
    return out
for a, b, L in ((9, 12, 4), (9, 8, 4), (139, 141, 8), (15, 7, 4), (3, 10, 4), (200, 77, 8)):
    A, B = bl(a, L), bl(b, L); got = digits(lay_f(A, B, 1 << 17)); n = len(got); c = counts(got)
    p1 = (sum(A) / phi + sum(B) / phi ** 2) / L
    o = max(abs(c[d] / n - (p1 if d % 2 else 1 - p1) / 5) for d in range(10))
    assert o < 1e-4
    print("p9: %d and %d in Fibonacci order, share of 1 bits %.4f, distance from the limit after %s rows: %.6f" % (a, b, p1, format(n, ","), o))
for a, b in ((5, 10), (10, 15)):
    A, B = bl(a, 4), bl(b, 4); got = digits(lay_f(A, B, 1 << 15)); n = len(got); c = counts(got)
    p1 = (sum(A) / phi + sum(B) / phi ** 2) / 4
    print("p9, left out on purpose: %d and %d are both multiples of 5, distance from that limit %.3f" % (a, b, max(abs(c[d] / n - (p1 if d % 2 else 1 - p1) / 5) for d in range(10))))
print("all checks passed")
