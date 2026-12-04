"""Figures for The Crossings (crossings/): where Three Arms, the Seesaw and the Anchor meet the 369.

Three readings of one number:
  - the 369, nothing moved: places 3, 6, 9, 12 ...; add the places holding a 1; read the answer again.
  - the seesaw: fold the binary at its middle onto places 3, 9, 27 growing out; right adds, left takes.
  - three arms: pairs of bits point along three arms; the number is a point; its squared distance is
    the next number.

  python crossings.py
"""
from collections import Counter
from math import gcd

# ---- 369, nothing moved
def read369(n):
    t = k = 0; m = n
    while m: 
        if m & 1: t += 3 * (k + 1)
        m >>= 1; k += 1
    return t
def end369(n):
    seen = []; x = n
    while x not in seen: seen.append(x); x = read369(x)
    lp = seen[seen.index(x):]; i = lp.index(min(lp)); return tuple(lp[i:] + lp[:i])

# ---- 369, the 1 moved to the end
def read369end(n):
    f = n & 1; m = n >> 1; t = k = 0
    while m:
        if m & 1: t += 3 * (k + 1)
        m >>= 1; k += 1
    if f: t += 3 * (k + 1)
    return t
def end369end(n):
    seen = []; x = n
    while x not in seen: seen.append(x); x = read369end(x)
    lp = seen[seen.index(x):]; i = lp.index(min(lp)); return tuple(lp[i:] + lp[:i])

# ---- seesaw
def tilt(n):
    if n < 0: return -tilt(-n)
    b = bin(n)[2:]; b = "0" * (len(b) % 2) + b; k = len(b) // 2
    return sum((int(b[k + i]) - int(b[k - 1 - i])) * 3 ** (i + 1) for i in range(k))

# ---- three arms
ARM = [(0, 0), (1, 0), (0, 1), (-1, -1)]
def point(n):
    x = y = 0; m = 1
    while n: dx, dy = ARM[n & 3]; x += dx * m; y += dy * m; m *= -2; n >>= 2
    return x, y
def d2(n): x, y = point(n); return x * x - x * y + y * y
mem = {}
def endarm(n):
    path = []; x = n
    while x not in mem and x not in path: path.append(x); x = d2(x)
    e = mem[x] if x in mem else min(path[path.index(x):])
    for p in path: mem[p] = e
    return e

def ispal(n):
    b = bin(n)[2:]; b = "0" * (len(b) % 2) + b
    return b == b[::-1]        # palindrome after padding to even length, as the seesaw folds it
share = lambda a, b: f"{a / b * 63:.1f} of 63 ({a / b * 100:.1f}%)"

# ---- 1. the palindrome thread
print("1. binary palindromes")
print("  a palindrome always balances the seesaw (tilt 0), checked below 65,536:", all(tilt(n) == 0 for n in range(1, 1 << 16) if ispal(n)))
print("  and only palindromes balance it:", all(ispal(n) for n in range(1, 1 << 16) if tilt(n) == 0))
pals = [n for n in range(1, 256) if ispal(n)]
print("  palindromes below 256:", pals)
print("  33 = 100001: seesaw tilt", tilt(33), "| 369 with the 1 at the end ends at", end369end(33), "| three arms ends at", endarm(33))

# ---- 2. the line-up collapses three arms
print("\n2. moving the 1 to the end, in three arms")
def arm_lineup(n, how):
    if how == "right": return n
    if how == "oneend":
        L = n.bit_length(); return ((n - (1 << (L - 1))) << 1) | 1
for how, label in (("right", "pairs from the right (the page)"), ("oneend", "the 1 moved to the end")):
    m2 = {}
    def e2(n):
        path = []; x = n
        while x not in m2 and x not in path: path.append(x); x = d2(arm_lineup(x, how))
        e = m2[x] if x in m2 else tuple(sorted(path[path.index(x):]))
        for p in path: m2[p] = e
        return e
    c = Counter(e2(n) for n in range(1, 1 << 16))
    top = sorted(c.items(), key=lambda kv: -kv[1])[:4]
    print(f"  {label}: {len(c)} endings; " + ", ".join(f"{(e[0] if len(e)==1 else 'loop')} {share(v, 65535)}" for e, v in top))

# ---- 3. echo families are rays
print("\n3. the echo family on arm 1")
J = [(2 ** k - (-1) ** k) // 3 for k in range(1, 13)]           # Jacobsthal
block01 = [(4 ** k - 1) // 3 for k in range(1, 11)]             # 01 repeated
print("  01 repeated:", block01[:8])
print("  Jacobsthal numbers:", J[:10])
print("  all sit on arm 1 (y = 0):", all(point(n)[1] == 0 for n in block01))
print("  odd count of pairs sits at (2^k + 1)/3:", [( k, point((4 ** k - 1) // 3)[0], (2 ** k + 1) // 3) for k in (1, 3, 5, 7, 9)])
def rep(block, L, k):
    n = 0
    for _ in range(k): n = (n << (2 * L)) | block
    return n
for block, L in ((7, 2), (27, 3), (33, 3)):
    px, py = point(block); N = d2(block); facs = []
    for k in range(1, 6):
        n = rep(block, L, k); R = (1 - (-2) ** (L * k)) // (1 - (-2) ** L)
        assert point(n) == (px * R, py * R) and d2(n) == N * R * R; facs.append(R)
    print(f"  block {block} ({L} pairs) repeated sits at its point times {facs}")

# ---- 4. one arm is the lopsided anchor
vals = sorted(point(sum(((b >> i) & 1) << (2 * i) for i in range(6)))[0] for b in range(64))
print("\n4. six arm-1 switches reach", vals[0], "to", vals[-1], "each once:", vals == list(range(-42, 22)))

# ---- 5. casting out threes
print("\n5. casting out threes")
ok = all((d2(n) % 3 == 0) == (sum(1 for c in format(n, "b")[::2][::-1] for _ in [0]) % 3 == 0) for n in [])  # placeholder
onc = lambda n: bin(n).count("1") - sum(1 for i in range(0, n.bit_length(), 2) if (n >> i) & 1 and False)   # count of on switches = count of nonzero pairs
def onswitches(n):
    c = 0
    while n: 
        if n & 3: c += 1
        n >>= 2
    return c
print("  squared distance is a multiple of 3 exactly when the count of on switches is, else leaves 1, never 2:",
      all((d2(n) % 3 == 0) == (onswitches(n) % 3 == 0) and d2(n) % 3 != 2 for n in range(1, 1 << 18)))

# ---- 6. the fixed-point overlap
print("\n6. three arms fixed points, and the numbers our other pages single out")
fixed = [n for n in range(1, 100) if d2(n) == n]
singled = sorted({27, 36, 63, 33, 39, 42, 30, 28, 22, 55, 61, 13, 67, 97, 37, 11, 9, 21, 87, 12, 16})
print("  fixed points below 100:", fixed)
print("  in both:", [n for n in fixed if n in singled], "| chance ~", round(len(fixed) * len([s for s in singled if s < 100]) / 99, 1))
for n in (27, 28):
    print(f"  {n} = {n:b}: a 369 world ending and a three-arms fixed point; point {point(n)}, squared distance {d2(n)}")
