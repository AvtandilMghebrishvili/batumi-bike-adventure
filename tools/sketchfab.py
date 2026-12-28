"""Free models from Sketchfab. Only CC0 and CC BY pass.
python tools/sketchfab.py find "palm tree" [most]   no key needed
python tools/sketchfab.py get UID                   needs SKETCHFAB_TOKEN; writes raw/sketchfab/UID.zip (glTF) and UID.json, the entry for credits/<topic>.json"""
import json, os, sys, urllib.parse
from keys import key, get, R
API = "https://api.sketchfab.com/v3"; OK = {"by": "CC BY 4.0", "cc0": "CC0 1.0"}
if sys.argv[1] == "find":
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 12
    for lic in OK:
        q = urllib.parse.urlencode({"type": "models", "q": sys.argv[2], "downloadable": "true", "license": lic, "count": min(n, 24)})
        for m in json.loads(get(f"{API}/search?{q}"))["results"][:n]: print(m["uid"], OK[lic], m["faceCount"], "faces |", m["name"], "|", m["user"]["displayName"], "|", m["viewerUrl"])
else:
    u = sys.argv[2]; m = json.loads(get(f"{API}/models/{u}")); lic = m.get("license") or {}; name = {"CC Attribution": "CC BY 4.0", "CC0 Public Domain": "CC0 1.0"}.get(lic.get("label"))
    if not name: raise SystemExit("refused, licence: " + str(lic.get("label")))
    d = json.loads(get(f"{API}/models/{u}/download", {"Authorization": "Token " + key("SKETCHFAB_TOKEN")})); o = R + "/raw/sketchfab"; os.makedirs(o, exist_ok=True)
    open(f"{o}/{u}.zip", "wb").write(get(d["gltf"]["url"], timeout=300)); json.dump(dict(name=m["name"], by=m["user"]["displayName"], url=m["viewerUrl"], license=name, changed="WRITE WHAT YOU CHANGED"), open(f"{o}/{u}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1); print(o + f"/{u}.zip", name, m["name"])
