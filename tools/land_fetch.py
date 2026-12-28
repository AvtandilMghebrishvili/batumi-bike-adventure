"""Two clear Sentinel-2 days of Batumi (free Copernicus data, AWS open data, no key) into raw/land. python tools/land_fetch.py"""
import os, sys, json, urllib.request, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import certifi, numpy as np, rasterio
from rasterio.windows import from_bounds
from place import DAYS, UTM_BOX
os.environ.setdefault("CURL_CA_BUNDLE", os.environ.get("SSL_CERT_FILE") or certifi.where()); os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="1")
if os.environ.get("HTTPS_PROXY"): os.environ["GDAL_HTTP_PROXY"] = os.environ["HTTPS_PROXY"].split("//")[-1]
OUT = os.environ.get("LAND_RAW", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../raw/land")) + "/"; os.makedirs(OUT, exist_ok=True)
S2 = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/38/T/"
def town(d, b):
    with rasterio.open(S2 + "KM/" + DAYS[d] % "KM" + f"/{b}.tif") as r: a = r.read(1, window=from_bounds(*UTM_BOX, r.transform))
    np.save(OUT + f"s2_{d}_{b}.npy", a); return d, b, a.shape
def wide(sq, b):
    with rasterio.open(S2 + sq + "/" + DAYS["jun"] % sq + f"/{b}.tif") as r: a = r.read(1, out_shape=(1098, 1098))
    np.save(OUT + f"wide_{sq}_{b}.npy", a); return sq, b, a.shape
with cf.ThreadPoolExecutor(8) as ex:
    J = [ex.submit(town, d, b) for d in DAYS for b in ("B02", "B03", "B04", "B08")] + [ex.submit(wide, q, b) for q in ("KM", "KL", "LM", "LL") for b in ("B02", "B03", "B04")]
    for j in J: print(*j.result())
import ssl; ctx = ssl.create_default_context(cafile=os.environ["CURL_CA_BUNDLE"])
for d in DAYS:
    p = DAYS[d] % "KM"; json.dump(json.loads(urllib.request.urlopen(S2 + "KM/" + p + "/" + p.split("/")[-1] + ".json", context=ctx).read())["properties"], open(OUT + f"s2_{d}.json", "w"))
