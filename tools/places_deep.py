# Exact gap between the most and least common digit at each place counted from the end,
# for each family, over one whole cycle modulo 10^place. Prints JSON for the pages to embed.
#   python places_deep.py
import json, sys
FAMS = {
    "0101":  dict(seeds=[1], mul=4, add=1, chain=True),
    "1010":  dict(seeds=[2], mul=4, add=2, chain=True),
    "97s":   dict(seeds=[1, 3, 7], mul=2, add=-1, chain=True),
    "67s":   dict(seeds=[1, 3, 7], mul=2, add=-3, chain=True),
    "000111s": dict(seeds=[1, 3, 7], mul=64, add=7, chain=False),
    "111000s": dict(seeds=[8, 24, 56], mul=64, add=56, chain=False),
    "1null1s":  dict(seeds=[1, 3], mul=2, add=-1, chain=True),
    "0110s": dict(seeds=[0, 0], mul=2, add=2, chain=True),
    "666s":  dict(bits="1010011010"),
    "357s":  dict(bits="0101100101"),
}
PLACES = 9

def gaps(f):
    out = []
    for pos in range(1, PLACES + 1):
        M = 10 ** pos
        if "bits" in f:
            # one bit added on the right per number, following a repeating pattern: the last digits
            # repeat after a whole number of pattern lengths and doubling cycles
            bits, n = [int(c) for c in f["bits"]], len(f["bits"])
            cyc = 4 * 5 ** (pos - 1)
            while cyc % n:
                cyc += 4 * 5 ** (pos - 1)
            p, x, i, counts = 10 ** (pos - 1), 0, 0, [0] * 10
            skip = ((60 + 4 * pos) // n + 1) * n
            while i < skip:
                x = (2 * x + bits[i % n]) % M; i += 1
            for _ in range(cyc):
                x = (2 * x + bits[i % n]) % M; i += 1
                counts[(x // p) % 10] += 1
            sh = [c / cyc * 100 for c in counts]
            out.append(round(max(sh) - min(sh), 7))
            continue
        order, base = 1, f["mul"] % 5 ** pos
        v = base
        while v != 1:
            v = (v * base) % 5 ** pos
            order += 1
        k = 1 if f["chain"] else len(f["seeds"])
        cyc = order * k
        skip = ((60 + 4 * pos) // k + 1) * k      # well past the start, where the cycle has settled
        p = 10 ** (pos - 1)
        counts = [0] * 10
        if f["chain"]:
            x, i = f["seeds"][-1] % M, len(f["seeds"])
            while i < skip:
                x = (f["mul"] * x + f["add"]) % M; i += 1
            for _ in range(cyc):
                x = (f["mul"] * x + f["add"]) % M
                counts[(x // p) % 10] += 1
        else:
            th, i, idx = [s % M for s in f["seeds"]], len(f["seeds"]), 0
            while i < skip:
                th[idx] = (f["mul"] * th[idx] + f["add"]) % M; idx = (idx + 1) % k; i += 1
            for _ in range(cyc):
                th[idx] = (f["mul"] * th[idx] + f["add"]) % M
                counts[(th[idx] // p) % 10] += 1
                idx = (idx + 1) % k
        sh = [c / cyc * 100 for c in counts]
        out.append(round(max(sh) - min(sh), 7))
    return out

res = {name: gaps(f) for name, f in FAMS.items()}
json.dump(res, sys.stdout)
