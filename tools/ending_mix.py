"""Brute force: which mixes of the mixer's families END like the 67s?

The 67s are 2^n + 3. Their endings run in a fixed loop: the last digit every 4 rows,
the last two digits every 20, and half a loop later the ending is flipped (it becomes
6 minus what it was). This looks for other families, and mixes of two families
(inverted by / minus / plus, the second one allowed to sit a few rows ahead or behind),
whose endings run in the same loop, in base 3 and in base 10. Then it checks the rule
the search points to on plain families a * 2^n + b, looks at the 67 pattern read in
other bases, and asks whether sharing the endings means sharing the primes.

Run: python tools/ending_mix.py
"""
from collections import Counter
from itertools import product
from sympy import isprime

N, T = 1400, 300          # rows worked out, and the row the settled tail starts at

# ---- the ten families and the named sequences, exactly as mix/script.js builds them ----
def alt(n, last): return sum(1 << e for e in range(n) if (e % 2 == 0) == (last == 1))
def blk(n, last): return sum(1 << e for e in range(n) if ((e // 3) % 2 == 0) == (last == 1))
def pat(n, P):
    v = 0
    for i in range(n): v = 2 * v + int(P[i % len(P)])
    return v
FAMS = {
    "0101": lambda n: alt(n, 1), "1010": lambda n: alt(n, 0),
    "97s": lambda n: [1, 3][n - 1] if n < 3 else 3 * (1 << (n - 2)) + 1,
    "67s": lambda n: [1, 3][n - 1] if n < 3 else (1 << (n - 1)) + 3,
    "1null1s": lambda n: 1 if n < 2 else (1 << (n - 1)) + 1,
    "null1nulls": lambda n: 0 if n < 2 else (1 << (n - 1)) - 2,
    "000111s": lambda n: blk(n, 1), "111000s": lambda n: blk(n, 0),
    "666s": lambda n: pat(n, "1010011010"), "357s": lambda n: pat(n, "0101100101"),
    "all ones": lambda n: (1 << n) - 1, "one bit": lambda n: 1 << n,
    "Jacobsthal": lambda n: ((1 << n) - (-1 if n % 2 else 1)) // 3,
    "Thabit": lambda n: 3 * (1 << n) - 1, "2^n - 3": lambda n: (1 << n) - 3,
}
def alt_fast(n, last):                      # closed forms, so 1,400 rows stay quick
    full = ((1 << (n + (n % 2))) - 1) // 3  # 0101...01 over an even width
    v = full & ((1 << n) - 1)
    return v if last == 1 else ((1 << n) - 1) ^ v
ROWS = {}
for name, f in FAMS.items():
    if name in ("0101", "1010"):
        ROWS[name] = [None] + [alt_fast(n, 1 if name == "0101" else 0) for n in range(1, N + 8)]
        assert all(ROWS[name][n] == f(n) for n in range(1, 40))
    elif name in ("000111s", "111000s", "666s", "357s"):
        P = {"000111s": "000111", "111000s": "111000"}.get(name)
        if P:   # built from the right: bit e is on when (e//3)%2==0 matches
            last = 1 if name == "000111s" else 0
            v, out = 0, [None]
            for n in range(1, N + 8):
                e = n - 1
                if ((e // 3) % 2 == 0) == (last == 1): v |= 1 << e
                out.append(v)
        else:
            Pp = "1010011010" if name == "666s" else "0101100101"
            v, out = 0, [None]
            for n in range(1, N + 8):
                v = 2 * v + int(Pp[(n - 1) % 10]); out.append(v)
        ROWS[name] = out
        assert all(out[n] == f(n) for n in range(1, 40))
    else:
        ROWS[name] = [None] + [f(n) for n in range(1, N + 8)]
OPS = {"inverted by": lambda a, b: a ^ b, "minus": lambda a, b: abs(a - b), "plus": lambda a, b: a + b}
SIG = [(3, 1), (3, 2), (3, 3), (10, 1), (10, 2), (10, 3)]

def period(tail):
    for p in range(1, len(tail) // 2):
        if all(tail[i] == tail[i + p] for i in range(len(tail) - p)): return p
    return None
def table(loop, b, k):
    return tuple(tuple(sorted(Counter((v // b ** i) % b for v in loop).items())) for i in range(k))
def step(mix, ref, m):
    """How many rows ahead the mix runs: mix[n] == ref[n+d] for the whole tail, or None."""
    p = period(ref)
    if period(mix) != p: return None
    for d in range(p):
        if all(mix[i] == ref[(i + d) % p] for i in range(2 * p)): return d
    return None

ref67 = ROWS["67s"]
REF = {(b, k): [v % b ** k for v in ref67[T:N]] for b, k in SIG}
LAP = {s: period(REF[s]) for s in SIG}
print("THE 67s THEMSELVES")
for b, k in SIG:
    lp = REF[(b, k)][:LAP[(b, k)]]
    flip = all((REF[(b, k)][i] + REF[(b, k)][i + LAP[(b, k)] // 2]) % b ** k == 6 % b ** k for i in range(LAP[(b, k)]))
    print(f"  base {b:2}, last {k} digit{'s' if k>1 else ' '}: lap {LAP[(b,k)]:3}, {len(set(lp)):3} endings of {b**k:4} possible, half-lap flip adds to 6: {flip}")

# ---- 1. every single family, then every mix ----
def classify(vals):
    out = {}
    for s in SIG:
        b, k = s
        tail = [v % b ** k for v in vals[T:N]]
        d = step(tail, REF[s], b ** k)
        same_table = False
        if d is None:
            p = period(tail)
            same_table = p is not None and table(tail[:p], b, k) == table(REF[s][:LAP[s]], b, k)
        out[s] = (d, same_table)
    return out
def phase(d, lap): return "in step" if d == 0 else "flipped" if d * 2 == lap else f"{d} rows ahead"

print("\nSINGLE FAMILIES: whose endings run in the 67s' loop?")
for name, r in ROWS.items():
    c = classify(r)
    hits = [f"base {b} x{k}: {phase(c[(b,k)][0], LAP[(b,k)])}" for b, k in SIG if c[(b, k)][0] is not None]
    if hits and name != "67s": print(f"  {name:11} {'; '.join(hits)}")

print("\nMIXES (second family 0 to 3 rows ahead or behind): endings in the 67s' loop")
seen, found = {}, []
names = list(ROWS)
for a, bname, op, sh in product(names, names, OPS, range(-3, 4)):
    if a == bname and sh == 0: continue
    A, B = ROWS[a], ROWS[bname]
    vals = [None] * 4 + [OPS[op](A[n], B[n + sh]) for n in range(4, N)]
    key = tuple(vals[20:60])
    if key in seen: continue
    seen[key] = 1
    c = classify(vals)
    # is it plainly c * 2^n + b ?
    bs = {2 * vals[n] - vals[n + 1] for n in range(40, 80)}
    affine = bs.pop() if len(bs) == 1 else None
    found.append((a, op, bname, sh, c, affine, vals))
print(f"  {len(found)} different mixes tried")
for s in SIG:
    b, k = s
    hit = [f for f in found if f[4][s][0] is not None]
    tab = [f for f in found if f[4][s][1]]
    print(f"\n  base {b}, last {k} digit{'s' if k>1 else ''} (lap {LAP[s]}): {len(hit)} mixes run the same loop, {len(tab)} more only share the place-by-place table")
    if k == 2 or (b == 3 and k == 3) or (b == 10 and k == 3):
        for a, op, bn, sh, c, aff, vals in hit[:14]:
            what = "is 2^n + 3 itself" if aff == 3 and (vals[60] - 3) & (vals[60] - 4) == 0 else f"is c*2^n + {aff}" if aff is not None else "NOT a plain c*2^n + b family"
            print(f"    {a} {op} {bn}{'' if sh==0 else f' ({abs(sh)} row' + ('s' if abs(sh)>1 else '') + (' ahead)' if sh>0 else ' back)')}: {phase(c[s][0], LAP[s])}; {what}; starts {vals[5:11]}")
        if len(hit) > 14: print(f"    ... and {len(hit)-14} more")

print("\n  Mixes that keep the loop at ALL six levels but are not plain c*2^n + b:")
odd = [f for f in found if all(f[4][s][0] is not None for s in SIG) and f[5] is None]
for a, op, bn, sh, c, aff, vals in odd[:10]: print(f"    {a} {op} {bn} shift {sh}: starts {vals[5:13]}")
if not odd: print("    none")
full = [f for f in found if all(f[4][s][0] is not None for s in SIG)]
print(f"  Mixes that keep the loop at all six levels: {len(full)}; their back constants b: {sorted(Counter(f[5] for f in full).items(), key=lambda t: str(t[0]))}")

# ---- 2. the rule the search points to, checked on plain families a*2^n + b ----
print("\nTHE RULE, CHECKED ON a * 2^n + b  (a from 1 to 60, b from -60 to 260)")
for b_, k in SIG:
    m = b_ ** k
    ok_pred = ok_seen = wrong = 0
    for a in range(1, 61):
        for b in range(-60, 261):
            vals = [None] + [a * (1 << n) + b for n in range(1, 700)]
            tail = [v % m for v in vals[T:690]]
            got = step(tail, REF[(b_, k)][:390], m) is not None
            if b_ == 10: pred = (a % 5 != 0) and (b - 3) % m == 0
            else: pred = (a % 3 != 0) and (b - 3) % m == 0
            ok_pred += pred; ok_seen += got; wrong += (pred != got)
    rule = ("a not a multiple of 5" if b_ == 10 else "a not a multiple of 3") + f", and b = 3 plus a multiple of {m}"
    print(f"  base {b_}, last {k}: {ok_seen} families match; rule '{rule}' predicts {ok_pred}; disagreements {wrong}")

# ---- 3. the flip, as its own family ----
print("\nTHE FLIPPED FAMILY")
m3 = [None] + [(1 << n) - 3 for n in range(1, 200)]
p67 = [None] + [(1 << n) + 3 for n in range(1, 200)]
print("  67s at power n, plus (2^n - 3) at power n: always a power of two:", all((p67[n] + m3[n]) == 1 << (n + 1) for n in range(1, 199)))
for m in (10, 100, 1000, 9, 27):
    half = {10: 2, 100: 10, 1000: 50, 9: 3, 27: 9}[m]
    print(f"  mod {m:4}: 67s {half:2} rows on  ==  minus (2^n - 3):", all((p67[n + half] + m3[n]) % m == 0 for n in range(5, 140)))

# ---- 4. translations: the pattern 1000...011 read in other bases ----
print("\nTRANSLATIONS: the 67 pattern 100...011 read in base B is B^n + B + 1")
for B in range(2, 10):
    vals = [None] + [B ** n + B + 1 for n in range(1, 900)]
    row = []
    for b_, k in ((3, 2), (10, 1), (10, 2)):
        m = b_ ** k
        tail = [v % m for v in vals[300:880]]
        p = period(tail)
        flip = p % 2 == 0 and len({(tail[i] + tail[i + p // 2]) % m for i in range(p)}) == 1
        row.append(f"base {b_} x{k}: lap {p:3}, {len(set(tail[:p])):3} endings, flip {'yes' if flip else 'no '}")
    print(f"  B={B}: starts {vals[1:5]}  |  " + "  |  ".join(row))

print("\nTHE 67s WRITTEN IN OTHER BASES (last two digits)")
for b_ in (2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 60):
    m = b_ * b_
    tail = [v % m for v in p67[60:190]] if False else [((1 << n) + 3) % m for n in range(300, 1800)]
    p = period(tail)
    print(f"  base {b_:2}: lap {p:4}, {len(set(tail[:p])):4} endings of {m:4}")

# ---- 5. does sharing the endings mean sharing the primes? ----
print("\nSAME ENDINGS, DIFFERENT PRIMES (prime powers n up to 400)")
for a, b in ((1, 3), (3, 3), (7, 3), (9, 3), (11, 3), (13, 3), (1, 103), (1, 203), (1, 1003)):
    pr = [n for n in range(1, 401) if isprime(a * (1 << n) + b)]
    print(f"  {a:2} * 2^n + {b:4}: {len(pr):2} primes: {pr[:16]}{'...' if len(pr)>16 else ''}")
mixp = [n for n in range(1, 65) if isprime(OPS['inverted by'](ROWS['1010'][n], ROWS['1null1s'][n]))]
p67rows = [n for n in range(1, 65) if isprime(ROWS['67s'][n])]
print("  1010 inverted by 1null1s, prime rows to 64:", mixp)
print("  67s, prime rows to 64 (row = power + 1):  ", p67rows)
print("  rows in both:", sorted(set(mixp) & set(p67rows)))
ev = [ROWS['1010'][n] ^ ROWS['1null1s'][n] for n in range(4, 30, 2)]
print("  the mix's even rows are (2^(n-1)+1)/3, the Wagstaff numbers:", all(3 * ev[i] == (1 << (2 * i + 3)) + 1 for i in range(len(ev))), ev[:6])
od = [ROWS['1010'][n] ^ ROWS['1null1s'][n] for n in range(3, 30, 2)]
print("  the mix's odd rows are (5*2^(n-1)+1)/3:", all(3 * od[i] == 5 * (1 << (2 * i + 2)) + 1 for i in range(len(od))), od[:6])
