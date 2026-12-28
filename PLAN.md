# Plan: from the starter to the whole of Batumi

One phase at a time. A phase is done when its checks pass and the owner has seen pictures. Tick the boxes, keep `notes/STATE.md` current.

**Already done in the starter:** real streets, names, houses, trees, hills, sea outline, satellite picture from above; riding, flying, garage, day and night, traffic, people, sound, radio; twelve places to find.

**What still looks like Tbilisi or is missing:** house fronts and balconies; the shore (a dark river quay instead of pebble beach and surf); sea drawn as a muddy river; no palms; towers are plain boxes, many too low; no landmarks, missions, port, cable car, airport, railway life; no fences and yards.

## Phase 0. Set up
- [ ] `git init`, first commit. `npm ci`, Python environment, `node tools/dist.mjs`, game opens in the owner's Chrome.
- [ ] Run the tests, compare with `docs/BASELINE.md`. Take the same three pictures (air, street, night) as the "before" set in `docs/shots/00/`.

## Phase 1. Skyline
- [ ] Heights of the 60 tallest and all seafront buildings from sources, in `real/towers.json` with `why`.
- [ ] Old centre: floors of every house between the port, Boulevard, Chavchavadze Street and the lake.
- Check: aerial picture from the sea beside a photograph, the order of the towers is right.

## Phase 2. Sea and shore
- [ ] Own sea shader: blue-green Black Sea, swell, surf line, foam, clear shallows, night reflections; rivers keep theirs; brown plume of the Chorokhi.
- [ ] Pebble beach with slope, breakwaters, piers; quay walls only where they exist (port, yacht harbour).
- Check: riding along the shore and flying low; no jagged edge, no hole; no long shader loops.

## Phase 3. Boulevard and green
- [ ] Palms (at least two kinds), magnolia, bamboo, cypress, oleander, eucalyptus, in three levels of detail, planted where they stand. Subtropical hills: tea, citrus gardens, dense forest. Winter-green: no autumn leaves on palms.
- [ ] Old and New Boulevard: paving, two-way cycle path that can be ridden, benches, lamps, sculptures, cafes, playgrounds.
- Check: 450 calls at `mid` while riding the whole Boulevard.

## Phase 4. Streets
- [ ] Work through `roads_test` (`LIST=20`), `slopes_test`, the 190 holes by the Makhvilauri and Khelvachauri bridges, the coast road and its tunnels.
- [ ] Surfaces: cobbled streets of the old town, the asphalt of the avenues, kerbs, crossings, cycle lanes, drainage for the rain.
- Check: `node tools/ride.mjs 10` finishes without a fall or a jam; numbers better than the baseline.

## Phase 5. How Batumi's houses look
- [ ] Own kinds in `buildings.js`, `grid.js`, `detail/`: Belle Epoque and eclectic fronts of the old centre with stucco and wrought-iron balconies, brick merchants' houses, Soviet blocks with built-out balconies, new glass and white apartment towers, hotels, private houses with gardens in the hills. Remove the carved Tbilisi balconies where Batumi has none.
- [ ] Real shop names from the map, awnings, casinos, currency exchange, bakeries.
- Check: ten street pictures beside photographs of the same spot.

## Phase 6. Landmarks, in this order (coordinates in `docs/PLACES.md`)
- [ ] A: Alphabetic Tower, Ali and Nino (moving), Batumi Tower, Porta Batumi, Lighthouse, Ferris wheel
- [ ] B: Europe Square with Medea and the clock, Piazza, Theatre Square with Neptune, Chacha Tower
- [ ] C: Sheraton, Hilton, Radisson, Colonnades, Summer Theatre, Orbi towers, Alliance Palace
- [ ] D: Cathedral, St Nicholas, Orta Jame, Armenian and Catholic churches, synagogue, museums, court
- [ ] E: 6 May Park with lake, Dolphinarium, Zoo; Ardagani with fountains; Public Service Hall; Adjarabet Arena; Black Sea Gate
- [ ] F: Argo cable car (moving), port with cranes and ships, sea terminal, station, oil terminal, markets
- [ ] G: airport, Gonio fortress, Queen Tamar fortress, Botanical Garden and Green Cape, Makhinjauri
- Check for each: budget, `onroad_test`, near, far, day, night, beside a photograph.

## Phase 7. Life
- [ ] Traffic: local buses, minibuses, taxis, trucks to the port, trains, ferries, planes. Sea sounds, gulls, rain. Dogs on the Boulevard. Summer visitors and beach.
- [ ] Weather of Batumi: rain, wet streets, low cloud on the hills, sunset over the sea.
- [ ] Own recordings or CC0, CC BY ones; replace the music tied to Tbilisi.

## Phase 8. Play
- [ ] At least 12 delivery missions with Batumi stories (khachapuri to the port, a part for the cable car, medicine to Green Cape ...), shape as in `reference/tbilisi-jobs.js`; the last opens after the others.
- [ ] Finds for every landmark. Names in Georgian and English checked by the owner.

## Phase 9. Every device
- [ ] Loading: only what is needed first. Quality chosen by itself. `load_profile`, `late_programs`, `no3d_test`, `lost_files_test`, `webkit_test`.
- [ ] Real Chrome, Edge and Firefox on Windows, Safari on a Mac and an iPhone, Chrome on Android, by day **and by night**.

## Phase 10. Release
- [ ] New `cover.jpg` (1600x900) and `cover-tall.jpg` (900x1600) from the game.
- [ ] `credits.mjs --check` passes, every file in `site/models`, `tex`, `snd` has an entry. No key in any file or commit.
- [ ] `node tools/dist.mjs`; the owner plays `dist/` and says yes. Publishing is the owner's step.
