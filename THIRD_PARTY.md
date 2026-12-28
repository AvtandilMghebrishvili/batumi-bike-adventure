# Third-party material

The MIT licence in `LICENSE` covers this project's own code and text only. Everything below keeps its makers' licence. The owner of the project cannot give rights in it beyond these licences.

| What | Where | Licence | What you must do |
|---|---|---|---|
| Streets, houses, water, trees, land use | `data/`, `site/data/` | © OpenStreetMap contributors, ODbL 1.0, partly through Overture Maps | Name OpenStreetMap; keep databases derived from it under ODbL |
| Places (shops, hotels) | `data/place.parquet`, `site/data/city.json` | CDLA Permissive 2.0 (Overture Maps) | Keep the licence notice with the data |
| Pictures from above | `site/data/above*.webp`, `outer.webp` | Contains modified Copernicus Sentinel data 2026 | Keep this sentence |
| Heights | `site/data/terrain.bin`, `outer.bin` | Terrain Tiles (Mapzen; SRTM, GMTED2010, ETOPO1) | Name the sources |
| Models, textures, sounds, voices | `site/models`, `site/tex`, `site/snd` | CC0, CC BY 3.0, CC BY 4.0 | Name every CC BY maker, with link, licence and what was changed: `site/credits.json`, shown in the game |
| CMU motion capture | part of `site/models` | Free for all uses | The data itself may not be resold |
| three.js | `site/lib` | MIT | Keep the notice |
| Fonts (Noto and others) | `site/fonts` | SIL OFL 1.1 | Do not sell the fonts alone |
| Names of real businesses | signs in the game | Belong to their owners | Plain lettering, no copied logos |

Every single item with maker, link and licence is in `credits/*.json`. `node tools/credits.mjs --check` joins them into `site/credits.json` and stops when an entry is incomplete.

**Not allowed in this project:** NonCommercial (NC), NoDerivatives (ND) or unclear licences; anything from Google Maps, Google Earth or Street View; pixels of Mapillary photographs (CC BY-SA, to look at only); code, models, pictures or sounds taken from bikenyc.netlify.app (no open licence was found for it).

**Modern buildings and sculptures** may be protected by their architects' and artists' own copyright. The licences above do not settle that. Ask a lawyer before you sell the game or merchandise that shows one of them prominently.
