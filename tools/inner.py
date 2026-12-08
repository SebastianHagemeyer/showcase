"""The Inner Bits: checks for inner/.

An odd number with k + 2 bits is 1, then k inner bits, then 1. Its inner value v gives
n = 2^(k+1) + 2v + 1. Register k is the odd numbers with k + 2 bits.

  python inner.py
Prints the prime count per register (to 20), the registers where the first left and right
columns are prime, and the squares and first prime of the column 2^n - 7.
"""
import math

N = 1 << 22
sv = bytearray([1]) * N
sv[0] = sv[1] = 0
for i in range(2, math.isqrt(N) + 1):
    if sv[i]:
        sv[i * i::i] = bytearray(len(range(i * i, N, i)))


def is_prime(n):
    if n < N:
        return bool(sv[n])
    if n % 2 == 0:
        return False
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for a in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41):
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True


def num(k, v):
    return (1 << (k + 1)) + 2 * v + 1


print("register  odd numbers  prime  share")
for k in range(21):
    c = sum(is_prime(num(k, v)) for v in range(1 << k))
    t = 1 << k
    print(f"{k:8d} {t:12d} {c:6d}  {63 * c / t:.1f} of 63 ({100 * c / t:.1f}%)")

print("\nleft columns (2^n + c), registers where prime, to 20")
for v in range(8):
    ks = [k for k in range(21) if v < (1 << k) and is_prime(num(k, v))]
    print(f"  inner {v}  2^n + {2 * v + 1:2d}: {ks}")
print("right columns (2^n - c), registers where prime, to 20")
for w in range(8):
    ks = [k for k in range(21) if w < (1 << k) and is_prime((1 << (k + 2)) - 1 - 2 * w)]
    print(f"  ones - {w}  2^n - {2 * w + 1:2d}: {ks}")

sq = [(n, math.isqrt((1 << n) - 7)) for n in range(3, 200) if math.isqrt((1 << n) - 7) ** 2 == (1 << n) - 7]
print("\n2^n - 7 squares (n to 199):", sq)
print("2^n - 7 first prime: n =", next(n for n in range(3, 200) if is_prime((1 << n) - 7)))
