"""Figures for The Split (split/): why 7 takes about two in three in Three Arms with the 1 moved.

Three Arms, with the 1 moved to the end: take a number, move its leading 1 to the end, find that
number's point on the three arms, and take its squared distance from the pin. Repeat. Every
number ends at 7 or at 1. This checks how often 7 wins, which small "doors" the walks come in
through, the perfect split 3 6 9 13 makes at those doors, and where that split stops.

  python split.py
"""
import sys
from collections import Counter, defaultdict

sys.setrecursionlimit(10000)
ARM = [(0, 0), (1, 0), (0, 1), (-1, -1)]
def point(n):
    x = y = 0; m = 1
    while n: dx, dy = ARM[n & 3]; x += dx * m; y += dy * m; m *= -2; n >>= 2
    return x, y
def d2(n): x, y = point(n); return x * x - x * y + y * y
def mv(n): L = n.bit_length(); return ((n - (1 << (L - 1))) << 1) | 1
step = lambda n: d2(mv(n))

endm = {}
def end(n):
    path = []; x = n
    while x not in endm and x not in path: path.append(x); x = step(x)
    e = endm[x] if x in endm else min(path[path.index(x):])
    for p in path: endm[p] = e
    return e
doorm = {}
def door(n):
    """the first number below 16 the walk lands on"""
    path = []; x = n
    while x >= 16 and x not in doorm: path.append(x); x = step(x)
    d = doorm.get(x, x)
    for p in path: doorm[p] = d
    return d

# the 369 family, with the 1 at the end
def reader(place):
    def r(n):
        f = n & 1; m = n >> 1; t = k = 0
        while m:
            if m & 1: t += place(k)
            m >>= 1; k += 1
        if f: t += place(k)
        return t
    return r
def plain(place):
    def r(n):
        t = k = 0
        while n:
            if n & 1: t += place(k)
            n >>= 1; k += 1
        return t
    return r
def cyc(g, n):
    s = []; x = n
    while x not in s: s.append(x); x = g(x)
    return tuple(sorted(s[s.index(x):]))
P369 = lambda k: 3 * (k + 1)
P13 = lambda k: 3 * (k + 1) + (k == 3)
r13 = reader(P13)
of63 = lambda a, b: a / b * 63

# ---- 1. the walk only stands on odd squared distances; below 16 there are five
norms = sorted({x * x - x * y + y * y for x in range(-10, 11) for y in range(-10, 11)})
odd16 = [v for v in norms if v % 2 and v < 16]
print("1. odd squared distances below 16:", odd16)
assert all(step(n) % 2 == 1 for n in range(1, 1 << 16))
print("   every step lands on an odd number (checked below 65,536)")
print("   the five doors and where they go:", [(d, end(d)) for d in odd16])

# ---- 2. how often 7 wins, exactly, bit length by bit length
print("\n2. share going to 7, every number of each bit length")
bands = []
for L in range(3, 23):
    c = sum(end(n) == 7 for n in range(1 << (L - 1), 1 << L)); N = 1 << (L - 1)
    bands.append((L, c, N)); print(f"   {L:>2} bits: {c:>9,} of {N:>9,} = {of63(c, N):6.2f} of 63, two in three would be {N * 2 / 3:>12,.1f}")
print("   BANDS =", [round(of63(c, N), 2) for L, c, N in bands])
L, c, N = bands[-1]
print(f"   at 22 bits: {c - N * 2 / 3:+,.1f} numbers from exactly two in three ({of63(c, N) - 42:+.3f} of 63)")

# ---- 3. the doors, counted exactly over every 22-bit number
print("\n3. which door every 22-bit number comes in through")
dc = Counter(door(n) for n in range(1 << 21, 1 << 22)); N = 1 << 21
for d, v in sorted(dc.items(), key=lambda kv: -kv[1]):
    print(f"   {d:>2} = {d:b}: {of63(v, N):6.2f} of 63 ({v / N * 100:5.2f}%)  -> ends at {end(d)}")
print("   through 7 or 13:", round(of63(dc[7] + dc[13], N), 2), "of 63")
whole = [round(of63(dc[d], N)) for d in (13, 7, 1, 3, 9)]
print("   without decimals (13, 7, 1, 3, 9):", whole, "sum", sum(whole), "| doors to 7:", whole[0] + whole[1], format(whole[0] + whole[1], "06b"),
      "| doors to 1:", sum(whole[2:]), format(sum(whole[2:]), "06b"))
print(f"   door 1 / door 3 = {dc[1] / dc[3]:.3f}, door 3 / door 9 = {dc[3] / dc[9]:.2f}")
r = {d: sum(1 for x in range(-10, 11) for y in range(-10, 11) if x * x - x * y + y * y == d) for d in odd16}
print("   grid points at each door's distance:", r, "-> counting points alone would give 7",
      round(of63(r[7] + r[13], sum(r.values())), 2), "of 63")

# ---- 4. the perfect split: 3 6 9 13, the 1 at the end, at the doors
print("\n4. 3 6 9 13 with the 1 at the end, at the doors")
for d in odd16: print(f"   {d:>2}: reads {r13(d)}, ends at {cyc(r13, d)}; three arms ends at {end(d)}")
print("   every odd squared distance below 64:")
odd64 = [v for v in norms if v % 2 and v < 64]
first = None
for d in odd64:
    a, e = end(d), cyc(r13, d)[0]
    clash = (e == 22 and a == 7) or (e == 28 and a == 1)
    if clash and first is None: first = d
    print(f"     {d:>2}: three arms {a}, 3 6 9 13 {e}" + ("   <- clash" if clash else ""))
print("   first clash:", first)
def chain13(n):
    s = [n]; x = n
    while r13(x) != x: x = r13(x); s.append(x)
    return s
print("   3 6 9 13 chains from the doors:", {d: chain13(d) for d in odd16})
assert chain13(1) == [1, 3, 9, 22] and chain13(7) == [7, 18, 16, 13, 28]
print("   the doors to 1 are one chain, 1 -> 3 -> 9 -> 22; the doors to 7 are one chain, 7 -> 18 -> 16 -> 13 -> 28")
print("   how far the split holds (odd squared distances; agree = of those ending at 22 or 28):")
for top in (16, 64, 256, 1024, 4096):
    ds = [v for v in sorted({x * x - x * y + y * y for x in range(-80, 81) for y in range(-80, 81)}) if v % 2 and v < top]
    p7 = sum(end(v) == 7 for v in ds) / len(ds); h = c = 0; ex = 0.0
    for v in ds:
        e = chain13(v)[-1]
        if e in (22, 28):
            if (e == 28) == (end(v) == 7): h += 1
            else: c += 1
            ex += p7 if e == 28 else 1 - p7
    print(f"     below {top:>5}: holds {h:>3}, clashes {c:>3}, agree {of63(h, h + c):5.1f} of 63, if unrelated about {of63(ex, h + c):4.1f} of 63")

# ---- 5. the not perfect split: the 369 family knows nothing about the ending
print("\n5. share going to 7, by 369-family ending (every number below 1,048,576)")
for name, g in (("369, nothing moved", plain(P369)), ("369, the 1 at the end", reader(P369)), ("3 6 9 13, the 1 at the end", r13)):
    t = defaultdict(Counter)
    for n in range(1, 1 << 20): t[cyc(g, n)][end(n)] += 1
    print("  ", name + ":", "; ".join(f"{e[0] if len(e) == 1 else e}: {of63(c[7], sum(c.values())):.2f} of 63 ({sum(c.values()):,})"
                                    for e, c in sorted(t.items(), key=lambda kv: -sum(kv[1].values())) if sum(c.values()) > 1000))
print("   3 6 9 13 with nothing moved ends everything at:", Counter(cyc(plain(P13), n) for n in range(1, 1 << 16)).most_common(2))
print("   powers of 3:", [(3 ** k, end(3 ** k)) for k in range(8)])

# ---- 6. the binary
print("\n6. 42 =", format(42, "06b"), "| 21 =", format(21, "06b"), "| 63 =", format(63, "06b"),
      "| 42/63 == 2/3:", 42 * 3 == 63 * 2)
