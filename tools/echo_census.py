"""Census of echoes: reads echo_scan.json (from echo_scan.js) and checks the rules.

  node echo_scan.js 16383 > echo_scan.json
  python echo_census.py          (writes echo_census.json and ../echo/data.js)

Carry law (exact): the share of even digits at a place equals the share of digits 0 to 4 one place to its right.
Rule 1: if neither the block's length nor its value is a multiple of 5, the family is level after the last digit
        exactly when its last digit is 0 to 4 half the time; otherwise every place stays uneven.
Rule 2: level in every place exactly when the block length is a multiple of 4, half its bits are ones,
        and its value is not a multiple of 5.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, "echo_scan.json")))
F = d["fams"]; TOP = d["top"]; PL = d["places"]; LIST_TOP = 4095
for f in F:
    f["deep"] = max([i + 1 for i, g in enumerate(f["gaps"]) if g > 0], default=0)
    f["L"] = len(f["block"]); f["P"] = int(f["block"], 2); f["ones"] = f["block"].count("1")
    f["bal"] = 2 * f["low"][0] == f["len"]
    f["five"] = f["L"] % 5 == 0 or f["P"] % 5 == 0
out = {"top": TOP, "places": PL, "list_top": LIST_TOP}
# the carry law, on every family and every place
out["carry_law"] = all(f["even"][j + 1] == f["low"][j] for f in F for j in range(PL - 1))
out["cats"] = [{"deep": k, "count": sum(1 for f in F if f["deep"] == k), "first": [f["n"] for f in F if f["deep"] == k][:8]} for k in range(PL + 1)]
G = [f for f in F if not f["five"]]
out["rule1"] = {"total": len(G),
                "balanced_level": sum(1 for f in G if f["bal"] and f["deep"] <= 1), "balanced_echo": sum(1 for f in G if f["bal"] and f["deep"] > 1),
                "unbalanced_level": sum(1 for f in G if not f["bal"] and f["deep"] <= 1), "unbalanced_echo": sum(1 for f in G if not f["bal"] and f["deep"] == PL),
                "unbalanced_other": sum(1 for f in G if not f["bal"] and 1 < f["deep"] < PL),
                # the stirring: past the last digit, the even digits share equally and so do the odd ones
                "stirred": all(all(f["evenLevel"][1:]) and all(f["oddLevel"][1:]) for f in G),
                # and so a lean in the even/odd split becomes a 0 to 4 lean exactly one fifth the size (0 to 4 holds 3 evens, 2 odds)
                "fifth": all(5 * (2 * f["low"][j] - f["len"]) == 2 * f["even"][j] - f["len"] for f in G for j in range(1, PL))}
A = {f["n"] for f in F if f["L"] % 4 == 0 and 2 * f["ones"] == f["L"] and f["P"] % 5}
D0 = {f["n"] for f in F if f["deep"] == 0}
out["rule2"] = {"predicted": len(A), "actual": len(D0), "same": A == D0}
# one direction of Rule 2 at 16 bits, from echo_rule2_16.js: every block the rule picks should be level
p16 = os.path.join(HERE, "echo_rule2_16.json")
if os.path.exists(p16) and os.path.getsize(p16): out["rule2_16"] = json.load(open(p16))
H = [f for f in F if f["five"]]
out["awkward"] = {"total": len(H), "deep0": sum(1 for f in H if f["deep"] == 0), "deep1": sum(1 for f in H if f["deep"] == 1), "deep2": sum(1 for f in H if f["deep"] == 2),
                  "deep3": sum(1 for f in H if f["deep"] == 3), "deep45": sum(1 for f in H if f["deep"] in (4, 5)), "echo": sum(1 for f in H if f["deep"] == PL),
                  "balanced_echo": sum(1 for f in H if f["bal"] and f["deep"] > 1)}
# the general rule (echo_general.js) and the wider scans for numbers that are level everywhere (echo_level_scan.js)
gp = os.path.join(HERE, "echo_general.json")
if os.path.exists(gp):
    g = json.load(open(gp))
    out["general"] = {"top": g["top"], "places": g["places"], "fails": sum(v["fails"] for v in g["byW"].values()),
                      "balanced": sum(v["balanced"] for v in g["byW"].values()), "unbalanced": sum(v["unbalanced"] for v in g["byW"].values()),
                      "rows": [dict(w=int(k), **{x: v[x] for x in ("total", "balanced", "balanced_level_past_w", "unbalanced", "unbalanced_echo", "fails")}) for k, v in sorted(g["byW"].items(), key=lambda kv: int(kv[0]))]}
for key, name in (("scan16", "echo_level_scan.json"), ("scan21", "echo_level_scan_21.json")):
    sp = os.path.join(HERE, name)
    if os.path.exists(sp):
        s_ = json.load(open(sp)); out[key] = {"top": s_["top"], "places": s_["places"], "count": s_["count"], "rule_count": s_["rule_count"],
                                              "first_other": (s_["level_not_rule"] or [None])[0], "by_block_length": s_["by_block_length"]}
out["deep0"] = sorted(n for n in D0 if n <= LIST_TOP)
out["deep1"] = sorted(f["n"] for f in F if f["deep"] == 1 and f["n"] <= 1023)
out["list_top1"] = 1023
for k, v in out.items():
    print(k, ":", (v if not isinstance(v, list) or len(v) < 12 else str(v[:12]) + " ... (%d)" % len(v)))
json.dump(out, open(os.path.join(HERE, "echo_census.json"), "w"))
open(os.path.join(HERE, "..", "echo", "data.js"), "w").write("window.ECHO=" + json.dumps(out, separators=(",", ":")) + ";\n")
