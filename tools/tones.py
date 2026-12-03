"""Figures for An Echo Is One Note (tones/): the echo of a family written as a spectrum.

A family is a number's bits sent on repeat, one more bit per row, each row read as an ordinary
number. In one digit place, count how often each digit 0 to 9 turns up over the family's whole
loop. Those ten counts split into tones the way a sound splits into pure notes: tone j is the
size of the sum of counts[d] * exp(2 pi i j d / 10), divided by the number of rows. Tones j and
10 - j are mirror images and always equally loud, so there are five to look at: 1, 2, 3, 4, 5.

Every test here is done on the whole-number counts, so nothing depends on rounding:
  all tones silent          <=>  the ten counts are equal
  only tone 5 can sound     <=>  the five even digits share equally and so do the five odd ones
  tone 5 itself             =    (even digits - odd digits) / rows

  python tones.py     (writes ../tones/data.js, window.TONES)
"""
import json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
TOP, PLACES = 16383, 4

def block_of(n):
    b = format(n, "b")
    for p in range(1, len(b) + 1):
        if len(b) % p == 0 and b[:p] * (len(b) // p) == b:
            return b[:p]

def counts_for_length(L):
    """Digit counts, place by place, for every number L bits long, over one whole loop."""
    ns = np.arange(1 << (L - 1), 1 << L, dtype=np.int64); k = len(ns)
    bits = np.array([[(int(n) >> (L - 1 - i)) & 1 for i in range(L)] for n in ns], dtype=np.int64)
    cyc = L * (4 * 5 ** PLACES) // math.gcd(L, 4 * 5 ** PLACES); skip = 4 * L + PLACES
    base = np.arange(k, dtype=np.int64) * 10; v = np.zeros(k, dtype=np.int64); M = 10 ** PLACES
    c = np.zeros((PLACES, k * 10), dtype=np.int64)
    for i in range(skip + cyc):
        v = (2 * v + bits[:, i % L]) % M
        if i >= skip:
            x = v.copy()
            for p in range(PLACES):
                c[p] += np.bincount(base + x % 10, minlength=k * 10); x //= 10
    return ns, cyc, c.reshape(PLACES, k, 10).transpose(1, 0, 2)

cat = {"silent": 0, "silent_past_last": 0, "one_note": 0, "other": 0}
first = {k: [] for k in cat}
silent_set, other_five, other_total, plain_total, plain_ok, fifth_ok, fifth_total, carry_ok = set(), 0, 0, 0, 0, 0, 0, True
loudest = (0, None)
for L in range(1, TOP.bit_length() + 1):
    ns, rows, C = counts_for_length(L)
    for n, c in zip(ns.tolist(), C):
        if n > TOP:
            continue
        level = [len(set(row.tolist())) == 1 for row in c]
        stirred = [len(set(row[0::2].tolist())) == 1 and len(set(row[1::2].tolist())) == 1 for row in c]
        D = [int(row[0::2].sum() - row[1::2].sum()) for row in c]          # tone 5, times the rows
        low = [int(row[:5].sum()) for row in c]
        carry_ok &= all(D[p + 1] == 2 * low[p] - rows for p in range(PLACES - 1))
        blk = block_of(n); five = len(blk) % 5 == 0 or int(blk, 2) % 5 == 0
        if all(level):
            k = "silent"; silent_set.add(n)
        elif all(level[1:]):
            k = "silent_past_last"
        elif all(stirred[1:]):
            k = "one_note"
            fifth_total += 1; fifth_ok += all(5 * D[p + 1] == D[p] for p in range(1, PLACES - 1))
            if abs(D[1]) / rows > loudest[0]:
                loudest = (abs(D[1]) / rows, n)
        else:
            k = "other"; other_total += 1; other_five += five
        cat[k] += 1
        if len(first[k]) < 8:
            first[k].append(n)
        if not five:
            plain_total += 1; plain_ok += k != "other"

scan = json.load(open(os.path.join(HERE, "echo_scan.json"), encoding="utf-8"))
site_silent = {f["n"] for f in scan["fams"] if not any(g > 0 for g in f["gaps"])}
assert silent_set == site_silent, "the silent families are not the echo page's no-echo families"
assert sum(cat.values()) == TOP and carry_ok
assert fifth_ok == fifth_total, "tone 5 does not drop to a fifth somewhere"
assert plain_ok == plain_total, "a family not built on 5 has another tone past the last digit"

def tones(block):
    L = len(block); n = int(block, 2); ns, rows, C = counts_for_length(L)
    c = C[n - (1 << (L - 1))]; w = np.exp(2j * np.pi * np.outer(np.arange(1, 6), np.arange(10)) / 10)
    return [[round(float(a), 4) for a in np.abs(row @ w.T) / rows] for row in c]

out = {"top": TOP, "places": PLACES, "cats": cat, "first": first,
       "other_five": other_five, "plain": plain_total, "fifth": fifth_total,
       "loudest": {"n": loudest[1], "tone": round(loudest[0], 4)},
       "eight": tones("1000"), "nine": tones("1001")}
with open(os.path.join(HERE, "..", "tones", "data.js"), "w", encoding="utf-8") as fh:
    fh.write("window.TONES=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(json.dumps(out, indent=1))
