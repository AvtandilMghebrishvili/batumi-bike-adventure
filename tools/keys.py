"""Reads .env in the project folder (KEY=value lines) and the environment. Never print, log or commit what this returns."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def key(name, need=True):
    v = os.environ.get(name, ""); f = R + "/.env"
    if not v and os.path.exists(f):
        for l in open(f, encoding="utf8"):
            k, eq, x = l.strip().partition("=")
            if eq and k.strip() == name and not k.startswith("#"): v = x.strip().strip("'\"")
    if v.startswith("PASTE_"): v = ""
    if not v and need: raise SystemExit(f"{name} is not set: put it in .env (see .env.example)")
    return v
def get(url, head={}, timeout=90):
    """Bytes of an address; a failure is reported without the address, because a token may stand in it."""
    import ssl, certifi, urllib.request, urllib.error
    ctx = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE") or certifi.where())
    try: return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", **head}), timeout=timeout, context=ctx).read()
    except urllib.error.HTTPError as e: raise SystemExit(f"{url.split('/')[2]} answered {e.code}: " + {401: "the key is missing or wrong", 403: "not allowed with this key", 404: "not found", 429: "too many requests, wait"}.get(e.code, e.reason))
