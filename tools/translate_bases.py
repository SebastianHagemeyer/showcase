"""Translating a family number's last digit between bases.

For a 67s number (2^n + 3) or a 97s number (3*2^n + 1), the last digit in base p depends only
on the power n, and it repeats with the lap of 2 mod p. So bases whose laps fit inside one
another translate exactly: base 13 (lap 12) fixes base 5 (lap 4) and base 7 (lap 3), and
base 5 and base 7 together fix base 13. One level up, base 61 (lap 60) fixes bases 5, 7, 11
and 13 and names the hour on the 60-hour clock.

  python translate_bases.py     (writes translate_bases.json and ../translate/data.js)
"""
import json, os
from sympy import n_order, factorint

HERE = os.path.dirname(os.path.abspath(__file__))
VAL = {"67s": lambda n: 2 ** n + 3, "97s": lambda n: 3 * 2 ** n + 1}
D = "0123456789ABC"
def wr(v, b):
    s = []
    while v: s.append(v % b); v //= b
    return s[::-1] or [0]
out = {"fams": {}}
for f, val in VAL.items():
    slots = []
    for s in range(12):
        v = val(s + 12)
        slots.append({"s": s, "b13": v % 13, "b5": v % 5, "b7": v % 7, "live": bool(v % 5 and v % 7 and v % 13)})
    # every (base 5, base 7) pair once per lap; and the same on later laps
    pairs = {(x["b5"], x["b7"]): x["b13"] for x in slots}
    assert len(pairs) == 12
    assert all(pairs[(val(n) % 5, val(n) % 7)] == val(n) % 13 for n in range(12, 1200))
    rows = [{"n": n, "v": str(val(n)), "w5": wr(val(n), 5), "w7": wr(val(n), 7), "w13": wr(val(n), 13)} for n in range(0, 48)]
    # one level up: the 60-hour clock. Every prime whose lap goes into 60 and that ever divides the family
    primes60 = sorted(p for p in factorint(2 ** 60 - 1) if p > 3 and any(val(n) % p == 0 for n in range(60, 120)))
    hours = []
    for h in range(60):
        v = val(h + 60)
        dig = {str(p): v % p for p in primes60}
        hours.append({"h": h, "d": dig, "dead": [p for p in primes60 if v % p == 0]})
    full = [p for p in primes60 if n_order(2, p) == 60]
    key = {}
    assert all(key.setdefault(val(n) % 61, tuple(val(n) % p for p in primes60)) == tuple(val(n) % p for p in primes60) for n in range(60, 1260))
    out["fams"][f] = {"slots": slots, "rows": rows, "primes60": primes60, "laps60": {str(p): n_order(2, p) for p in primes60},
                      "hours": hours, "live60": sum(1 for x in hours if not x["dead"]), "full60": full}
    print(f, "slots", [(x["s"], D[x["b13"]], x["b5"], x["b7"], x["live"]) for x in slots][:4], "...")
    print("  60-hour clock: primes", primes60, "laps", out["fams"][f]["laps60"], "live hours", out["fams"][f]["live60"], [x["h"] for x in hours if not x["dead"]])
json.dump(out, open(os.path.join(HERE, "translate_bases.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "translate"), exist_ok=True)
open(os.path.join(HERE, "..", "translate", "data.js"), "w", encoding="utf-8").write("window.TR=" + json.dumps(out, separators=(",", ":")) + ";\n")
