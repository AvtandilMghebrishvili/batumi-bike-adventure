"""Search Freesound for CC0 and CC BY sounds: python tools/freesound.py "seagulls harbour" [most]   needs FREESOUND_KEY.
Then fetch by number, no key needed: python tools/sound_fetch.py raw/sound ID ID ..."""
import json, sys, urllib.parse
from keys import key, get
q = urllib.parse.urlencode({"query": sys.argv[1], "filter": 'license:("Creative Commons 0" OR "Attribution")', "fields": "id,name,username,license,duration,avg_rating", "page_size": int(sys.argv[2]) if len(sys.argv) > 2 else 15})
for s in json.loads(get("https://freesound.org/apiv2/search/text/?" + q, {"Authorization": "Token " + key("FREESOUND_KEY")}))["results"]: print(s["id"], round(s["duration"]), "s |", s["name"], "|", s["username"], "|", s["license"])
