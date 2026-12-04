"""Figures for Three Arms (threearms/).

A made-up balanced system in the plane. Cut a number's binary into pairs. Each pair is a switch
with four settings: 00 off, 01 arm 1, 10 arm 2, 11 arm 3, the arms a third of a turn apart. The
switch nearest the end of the number is the first one; each switch after it is twice as long and
faces the other way. The number lives at the point its switches lead to.

Points are written x + y w, where w is a third of a turn, so arm 1 is (1, 0), arm 2 is (0, 1) and
arm 3 is (-1, -1). The squared distance of x + y w from the pivot is x*x - x*y + y*y, a whole number.

The ending game: take a number, find its point, square the distance, and that is the next number.

  python threearms.py
"""
from collections import Counter
from math import log2

ARM = [(0, 0), (1, 0), (0, 1), (-1, -1)]

def point(n):
    x = y = 0; m = 1
    while n:
        dx, dy = ARM[n & 3]; x += dx * m; y += dy * m; m *= -2; n >>= 2
    return x, y

def dist2(n):
    x, y = point(n); return x * x - x * y + y * y

def name(x, y):
    """The number that lives at a point, found by dividing back. None if it never finishes."""
    n = sh = 0
    while (x, y) != (0, 0):
        for d, (dx, dy) in enumerate(ARM):
            if (x - dx) % 2 == 0 and (y - dy) % 2 == 0:
                n |= d << sh; x, y = (x - dx) // -2, (y - dy) // -2; break
        sh += 2
        if sh > 200: return None
    return n

share = lambda a, b: f"{a / b * 63:.2f} of 63 ({a / b * 100:.2f}%)"

# ---- one name for every point
for k in (3, 5, 7, 9):
    assert len({point(n) for n in range(4 ** k)}) == 4 ** k
R = 60
assert all(point(name(x, y)) == (x, y) for x in range(-R, R + 1) for y in range(-R, R + 1))
print(f"every number below 262,144 has a point of its own, and all {(2 * R + 1) ** 2:,} points nearest the pivot have a number")
print("round the pivot:", {p: name(*p) for p in ((1, 0), (0, 1), (-1, -1), (-1, 0), (0, -1), (1, 1))})

# ---- three exact rules
TOP = 1 << 20
D = [dist2(n) for n in range(TOP)]
assert all((D[n] % 2 == 1) == (n % 4 != 0) for n in range(1, TOP))
assert all(dist2(4 * n) == 4 * D[n] for n in range(1, TOP // 4))
def turn(n):
    out = sh = 0
    while n:
        d = n & 3; out |= ((d % 3 + 1) if d else 0) << sh; n >>= 2; sh += 2
    return out
assert all(dist2(turn(n)) == D[n] for n in range(1, 1 << 16))
print("checked below 1,048,576: the squared distance is odd exactly when the last switch is on; four times the number gives four times the squared distance")
print("checked below 65,536: turning every switch to the next arm keeps the distance")
print("largest squared distance over number:", max(D[n] / n for n in range(1, TOP)), "| a step multiplies an odd-switch number by about", round(2 ** (sum(log2(D[n] / n) for n in range(1, TOP) if n % 4) / (TOP * 3 // 4)), 3), "on average")

# ---- where every number ends
end = {}
def ending(n):
    path = []; x = n
    while x not in end and x not in path: path.append(x); x = D[x] if x < TOP else dist2(x)
    if x in end: e = end[x]
    else:
        lp = path[path.index(x):]; i = lp.index(min(lp)); e = tuple(lp[i:] + lp[:i])
    for p in path: end[p] = e
    return e
for top in (1 << 12, 1 << 16, 1 << 18, 1 << 20):
    odd = [n for n in range(1, top) if n % 4]; c = Counter(ending(n) for n in odd)
    rest = len(odd) - c[(7,)] - c[(27,)] - c[(1,)]
    print(f"\nlast switch on, below {top:,} ({len(odd):,} numbers): 7 {share(c[(7,)], len(odd))} | 27 {share(c[(27,)], len(odd))} | 1 {share(c[(1,)], len(odd))} | elsewhere {share(rest, len(odd))}")
print("other endings below 1,048,576:", [(e if len(e) == 1 else f"loop of {len(e)} from {e[0]}", v) for e, v in c.most_common() if e not in ((7,), (27,), (1,))])
own = [n for n in range(1, TOP) if D[n] == n and n % 4]
print("numbers that are their own squared distance, last switch on:", own)
for m in own:
    q = []; t = m
    while t: q.append(t & 3); t >>= 2
    print(f"  {m}: switches, outermost first, {''.join(map(str, q[::-1]))}; point {point(m)}")
loop = [e for e in set(end.values()) if len(e) > 1]; print("loops:", loop)
cnt = {}
def steps(n):
    path = []; x = n
    while x not in cnt and (D[x] if x < TOP else dist2(x)) != x and x not in path: path.append(x); x = D[x] if x < TOP else dist2(x)
    base = cnt.get(x, 0)
    for i, p in enumerate(reversed(path)): cnt[p] = base + i + 1
    return cnt.get(n, 0)
every = [(steps(n), n) for n in range(1, TOP) if n % 4 and len(ending(n)) == 1]
print("steps to the end, last switch on, below 1,048,576 (loop left out): longest", max(every), "| average", round(sum(s for s, _ in every) / len(every), 2))

# ---- without the turn-around (every switch facing forwards) the point opposite arm 1 has no number
def name_forwards(x, y):
    n = sh = 0
    while (x, y) != (0, 0):
        for d, (dx, dy) in enumerate(ARM):
            if (x - dx) % 2 == 0 and (y - dy) % 2 == 0:
                n |= d << sh; x, y = (x - dx) // 2, (y - dy) // 2; break
        sh += 2
        if sh > 200: return None
    return n
print("all switches facing forwards: the point opposite arm 1 is named", name_forwards(-1, 0), "| points with no number among the 14,641 nearest:", sum(1 for x in range(-R, R + 1) for y in range(-R, R + 1) if name_forwards(x, y) is None))
