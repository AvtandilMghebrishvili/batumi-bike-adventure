"""Builds every file in site/data for Batumi. python tools/build_all.py [step ...]   steps: map world land above (default: all, in this order).
About 6 minutes on 4 CPU cores. No key is needed. It overwrites site/data."""
import os, sys, shutil, subprocess, certifi
T = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(T); env = {**os.environ, "PYTHONUTF8": "1", "LAND_RAW": os.environ.get("LAND_RAW", R + "/raw/land")}; env.setdefault("SSL_CERT_FILE", certifi.where())
def run(*a): print(">", *a, flush=True); subprocess.run([sys.executable] + [str(x) for x in a], cwd=R, env=env, check=True)
TYPES = "buildings/building buildings/building_part transportation/segment base/land base/land_use base/water base/infrastructure places/place".split()
def above():
    run("tools/land_above.py"); raw = env["LAND_RAW"]; shutil.copy(R + "/site/data/above.webp", raw + "/above0.webp"); shutil.copy(R + "/site/data/outer.webp", raw + "/outer0.webp"); run("tools/look_above.py", raw)
STEPS = {"map": lambda: run("tools/fetch_overture.py", *TYPES), "land": lambda: run("tools/land_fetch.py"), "world": lambda: run("tools/build_world.py"), "above": above}
want = sys.argv[1:] or ["map", "land", "world", "above"]
bad = [w for w in want if w not in STEPS]
if bad: sys.exit("unknown step: " + " ".join(bad))
for w in want: STEPS[w]()
