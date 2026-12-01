"""Is the spread of primes across the block-family threads more uneven than chance?

Reads block_search.json. For every thread the sieve leaves alive, compares the primes found
(past a trillion) with the number expected, adds up (found - expected)^2 / expected, and asks
how often 200,000 random runs with the same expectations come out at least that uneven.
Writes ../111000/blocks.js for the page.
"""
import json, os
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, "block_search.json")))
# block 1 is the 0101 family, which always splits in two: the sieve can't see that, so leave it out
live = [t for t in d["threads"] if t["tested"] > 0 and t["block"] != 1]
E = np.array([t["expected"] for t in live]); O = np.array([len(t["primes"]) for t in live])
stat = float(((O - E) ** 2 / E).sum())
sim = np.random.default_rng(1).poisson(E, size=(200000, len(E)))
share = float(((((sim - E) ** 2) / E).sum(axis=1) >= stat).mean())
d["spread"] = dict(live=len(live), expected=round(float(E.sum()), 1), found=int(O.sum()), share=round(share, 3))
print(d["spread"])
open(os.path.join(here, "..", "111000", "blocks.js"), "w", newline="").write("window.BLOCKS=" + json.dumps(d, separators=(",", ":")) + ";\n")
