"""Rabbit hole 4: how well can the next prime be guessed from the endings of this one?

Uses every prime up to 100 million. "Ending" means the remainder by some number M: 3 is the
last digit in base 3, 8 the last digit in base 8, 10 the ordinary last digit, 30 and 210 pack
several bases together. For each M the best guess is learned on the first half of every size
band and scored on the second half:

  * the ending of the next prime
  * the gap to the next prime (so, the next prime itself)

  python hole4_next.py > hole4_next.json
"""
import json, sys
from collections import Counter, defaultdict
import numpy as np

TOP = 100_000_000
sv = np.ones(TOP + 1, dtype=bool); sv[:2] = False
for i in range(2, int(TOP ** .5) + 1):
    if sv[i]: sv[i * i::i] = False
P = np.nonzero(sv)[0]
del sv
BANDS = [(10 ** 3, 10 ** 4), (10 ** 4, 10 ** 5), (10 ** 5, 10 ** 6), (10 ** 6, 10 ** 7), (10 ** 7, 10 ** 8)]
MODS = [3, 8, 10, 30, 210, 2310]


def score(keys, target):
    """Learn the likeliest target for each key on the first half, score on the second half."""
    half = len(keys) // 2
    tab = defaultdict(Counter)
    for k, t in zip(keys[:half].tolist(), target[:half].tolist()): tab[k][t] += 1
    best = {k: c.most_common(1)[0][0] for k, c in tab.items()}
    overall = Counter(target[:half].tolist()).most_common(1)[0][0]
    hit = sum(best.get(k, overall) == t for k, t in zip(keys[half:].tolist(), target[half:].tolist()))
    blind = int((target[half:] == overall).sum())
    return hit / (len(keys) - half), blind / (len(keys) - half)

if __name__ == "__main__":
    out = {"top": TOP, "bands": []}
    for lo, hi in BANDS:
        i0, i1 = np.searchsorted(P, lo), np.searchsorted(P, hi)
        i1 = min(i1, len(P) - 1)                     # the very last prime has no next one in the list
        p, nxt = P[i0:i1], P[i0 + 1:i1 + 1]
        gap = nxt - p
        row = dict(lo=lo, hi=hi, primes=int(len(p)), mean_gap=round(float(gap.mean()), 2), ending={}, gap={})
        for M in MODS:
            a, b = score(p % M, nxt % M); row["ending"][str(M)] = [round(a, 4), round(b, 4)]
            a, b = score(p % M, gap); row["gap"][str(M)] = [round(a, 4), round(b, 4)]
        # two primes back as well, for M = 30
        key = (p[1:] % 30) * 1000 + (p[1:] - p[:-1]).clip(max=999)
        a, b = score(key, gap[1:]); row["gap"]["30 and the last gap"] = [round(a, 4), round(b, 4)]
        out["bands"].append(row)
        print(lo, hi, row["mean_gap"], "ending", row["ending"], "gap", row["gap"], file=sys.stderr, flush=True)
    json.dump(out, sys.stdout)
