"""Bundles the prime tests for the echo page into ../echo/secret.js.
Sources: echo_vs_primes.json, echo_bits_primes.json, echo_shift_recheck.json, echo_primes.json.

  python echo_secret.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
A, B, R, P = J("echo_vs_primes.json"), J("echo_bits_primes.json"), J("echo_shift_recheck.json"), J("echo_primes.json")
nb = A["neighbours"]; zs = [abs(v[g]["z"]) for v in nb.values() for g in ("S", "N")]
out = {"S": A["S"], "N": A["N"], "primes": A["primes"], "top": A["top"], "prime_rate": A["prime_rate"],
       "neighbours": {"comparisons": len(zs), "largest_z": max(zs), "beyond_2": sum(z > 2 for z in zs)},
       "by_bits": A["by_bits"], "share_link": A["share_link"], "running": A["running"], "residues": A["residues"], "gaps": A["gaps"],
       "family_2m1": A["family_2m1"], "all_ones": A["all_ones"],
       "profile_off": B["profile16_max_off_half"], "profile16": B["profile16"], "balanced": B["balanced"], "nearest": B["nearest"],
       "rotations": B["rotations"], "shifts": B["shifts"], "family_big": B["family_primes_big"], "powers": B["powers_fair"], "primes_in": B["primes_in"],
       "recheck": R, "aligned": {"observed": P["shared_observed"], "expected": P["shared_expected"], "pairs": P["pairs"]}}
open(os.path.join(HERE, "..", "echo", "secret.js"), "w").write("window.SECRET=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("ok", len(json.dumps(out)))
