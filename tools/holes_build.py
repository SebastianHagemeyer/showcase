"""Gather the six rabbit-hole result files into ../holes/data.js for the page."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
load = lambda n: json.load(open(os.path.join(here, n)))
K67 = [3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934]
h5 = load(sys.argv[1] if len(sys.argv) > 1 else "hole5_greedy.json")
for m in h5["marks"]:
    m["sixty7"] = 2 + sum(1 for k in K67 if k + 1 <= m["rows"])          # 3 and 7 on rows 2 and 3, then 2^k + 3 on row k + 1
h5.pop("lengths", None)
h2 = load("hole2_cousins.json")
h6 = load("hole6_mirror.json")
clock = load("family_clock.json")["families"]
a, b = clock["67s"]["alive"], clock["97s"]["alive"]
assert sorted((-x) % 60 for x in a) == b, "the clocks are not mirror images"
h6["mirror_clock_hours"] = len(a)
# chance of another row with both prime, past row 2.2 million: about (share of rows live for both) x (odds per row)^2, summed to infinity
import math
EG = math.exp(0.5772156649015329); T = 2205000
h6["later_odds"] = h6["both_alive_share"] * (EG * math.log(100000) / math.log(2)) ** 2 / T
h6.pop("both_expected") if False else None
data = dict(h1=load("hole1_forecast.json"), h2=h2, h3=load("hole3_learn.json"), h4=load("hole4_next.json"), h5=h5, h6=h6)
open(os.path.join(here, "..", "holes", "data.js"), "w", newline="").write("window.HOLES=" + json.dumps(data, separators=(",", ":")) + ";\n")
print("later odds 1 in", round(1 / h6["later_odds"]), "| h5 marks", h5["marks"])
