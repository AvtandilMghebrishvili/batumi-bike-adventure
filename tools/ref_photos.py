"""Street photographs near a point, to LOOK at only (Mapillary, CC BY-SA): their pixels never go into the game, raw/ is never committed.
python tools/ref_photos.py LON LAT [metres=60] [most=12]   needs MAPILLARY_TOKEN; writes raw/ref/<lon>_<lat>/*.jpg and list.json (date, compass, maker)"""
import json, math, os, sys, urllib.parse
from keys import key, get, R
lon, lat = map(float, sys.argv[1:3]); r = float(sys.argv[3]) if len(sys.argv) > 3 else 60; most = int(sys.argv[4]) if len(sys.argv) > 4 else 12
head = {"Authorization": "OAuth " + key("MAPILLARY_TOKEN")}; dy = r / 111060; dx = dy / math.cos(math.radians(lat)); out = f"{R}/raw/ref/{lon}_{lat}"
q = urllib.parse.urlencode({"fields": "id,captured_at,compass_angle,geometry,creator,is_pano,thumb_2048_url", "bbox": f"{lon - dx:.6f},{lat - dy:.6f},{lon + dx:.6f},{lat + dy:.6f}", "limit": 200})
L = json.loads(get("https://graph.mapillary.com/images?" + q, head)).get("data", [])
L.sort(key=lambda i: -i.get("captured_at", 0)); os.makedirs(out, exist_ok=True); rows = []
for i in L[:most]:
    if not i.get("thumb_2048_url"): continue
    open(f"{out}/{i['id']}.jpg", "wb").write(get(i["thumb_2048_url"])); rows.append({k: i.get(k) for k in ("id", "captured_at", "compass_angle", "geometry", "creator", "is_pano")})
json.dump(rows, open(out + "/list.json", "w"), indent=1); print(len(L), "found,", len(rows), "saved in", out)
