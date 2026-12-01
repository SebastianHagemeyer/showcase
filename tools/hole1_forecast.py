"""Rabbit hole 1: is the prime forecast for the 67s and 97s reliable far beyond where it was built?

The forecast: sieve the powers k with every prime under SIEVE. A power that survives gives a
prime with chance  e^gamma * ln(SIEVE) / (bits * ln 2).  Add those up over any stretch of powers
and you have the number of primes to expect there. Boiled down it is one line:

    primes expected between power a and power b  =  A * ln(b / a)

where A comes from the share of powers that survive. This checks it band by band against the
published lists, most of which lie far past my own search.

  python hole1_forecast.py > hole1_forecast.json
"""
import json, math, sys
import numpy as np
from sympy import n_order, primerange, discrete_log

SIEVE = 100000
EG = math.exp(0.5772156649015329)
FAMS = {
    "67s": (1, 3, 2205444, [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]),
    "97s": (3, 1, 16408818, [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818]),
}
BANDS = [40, 300, 2000, 20000, 200000, 2000000, 20000000]

if __name__ == "__main__":
    out = {"sieve": SIEVE, "families": {}}
    for name, (A, C, top, known) in FAMS.items():
        dead = np.zeros(top + 1, dtype=bool)
        for q in primerange(3, SIEVE):
            if A % q == 0: continue
            target = (-C * pow(A, -1, q)) % q
            if target == 0: continue
            per = n_order(2, q)
            try: k0 = discrete_log(q, target, 2)
            except ValueError: continue          # 2^k never hits it: this prime never divides the family
            dead[k0::per] = True
        k = np.arange(top + 1)
        chance = np.where(dead, 0.0, EG * math.log(SIEVE) / ((k + math.log2(A) + 1e-9) * math.log(2)))
        chance[:40] = 0
        alive_share = float((~dead[40:]).mean())
        Aconst = alive_share * EG * math.log(SIEVE) / math.log(2)
        rows = []
        for lo, hi in zip(BANDS, BANDS[1:]):
            if lo >= top: break
            hi2 = min(hi, top)
            exp = float(chance[lo:hi2 + 1].sum()); got = sum(1 for x in known if lo <= x <= hi2)
            rows.append(dict(lo=lo, hi=hi2, expected=round(exp, 1), simple=round(Aconst * math.log(hi2 / lo), 1), found=got))
        tot_e = sum(r["expected"] for r in rows); tot_f = sum(r["found"] for r in rows)
        out["families"][name] = dict(A=round(Aconst, 2), alive=round(alive_share, 4), top=top, bands=rows, expected=round(tot_e, 1), found=tot_f,
                                     strays=[x for x in known if x >= 40 and dead[x]])
        print(name, "A = %.2f" % Aconst, "survive %.1f%%" % (100 * alive_share), rows, "total", tot_e, tot_f, "strays", out["families"][name]["strays"], file=sys.stderr)
    json.dump(out, sys.stdout)
