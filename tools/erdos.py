"""Checks for erdos/: Erdos's times table problem.

1. Counting the new squares of the prime projections picture to ring N gives M(N), the number of
   different numbers in the N x N times table (OEIS A027424).
2. A square (ring n, square k) is green exactly when some fraction a/b in lowest terms has
   b | n, a | k and k < (a/b) n. The witness is (n a/b) x (k b/a).
3. How the green squares share their fractions (the overlaps), to ring 400.
4. The share M(N)/N^2 from R. P. Brent's counts (OEIS A027417, N = 2^n - 1), and Ford's yardstick
   share x (log N)^c x (log log N)^1.5, c = 1 - (1 + log log 2)/log 2.
"""
import math

A027424 = [1, 3, 6, 9, 14, 18, 25, 30, 36, 42, 53, 59, 72, 80, 89, 97, 114, 123, 142, 152]
A027417 = [1, 2, 7, 26, 90, 340, 1238, 4647, 17578, 67592, 259768, 1004348, 3902357, 15202050,
           59410557, 232483840, 911689012, 3581049040, 14081089288, 55439171531, 218457593223,
           861617935051, 3400917861268, 13433148229639, 53092686926155, 209962593513292]

def new_table(N):
    seen, new = set(), []
    for n in range(1, N + 1):
        row = [n * k not in seen for k in range(1, n + 1)]
        seen.update(n * k for k in range(1, n + 1))
        new.append(row)
    return new

def divisors(x):
    return [d for d in range(1, x + 1) if x % d == 0]

def fractions(n, k, DV):
    out = []
    for b in DV[n]:
        if b < 2: continue
        for a in DV[k]:
            if a < b and math.gcd(a, b) == 1 and k * b < a * n:
                out.append((a, b))
    return out

def main():
    # 1
    new = new_table(400)
    M = [0]
    for row in new: M.append(M[-1] + sum(row))
    assert M[1:21] == A027424, M[1:21]
    print("1. new squares to ring N match A027424 for N = 1..20; M(100) =", M[100], " M(400) =", M[400])
    # 2 and 3
    DV = [[]] + [divisors(x) for x in range(1, 401)]
    green = once = total = 0
    most = (0, None)
    for n in range(1, 401):
        for k in range(1, n + 1):
            fr = fractions(n, k, DV)
            assert (len(fr) > 0) == (not new[n - 1][k - 1]), (n, k)
            for a, b in fr:
                d, e = n * a // b, k * b // a
                assert d * e == n * k and k < e < n and k < d < n
            if fr:
                # each split d x e (d != e) shows up twice, as d/n and as e/n
                splits = (len(fr) + sum(1 for a, b in fr if n * a // b == k * b // a)) // 2
                green += 1; total += splits; once += splits == 1
                if splits > most[0]: most = (splits, (n, k))
    print(f"2. fraction law holds on all {400*401//2:,} squares to ring 400")
    print(f"3. {green:,} green squares carry {total:,} splits; {once:,} have one split only "
          f"({63*once/green:.1f} of 63); most splits on one square: {most[0]} at ring {most[1][0]}, square {most[1][1]}")
    # 4
    c = 1 - (1 + math.log(math.log(2))) / math.log(2)
    print(f"4. c = {c:.5f}")
    for n, a in enumerate(A027417):
        N = 2 ** n - 1
        if N < 15: continue
        Mn = a - 1                          # A027417 counts 0 as a product
        s = Mn / N ** 2; L = math.log(N)
        print(f"   N = {N:>11,}  M = {Mn:>19,}  {63*s:5.1f} of 63 ({100*s:.1f}%)  yardstick {s * L**c * math.log(L)**1.5:.3f}")

if __name__ == "__main__":
    main()
