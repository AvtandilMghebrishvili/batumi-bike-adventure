# პრომტი Codex-ისთვის

## 1. პირველი პრომტი (დააკოპირე მთლიანად)

```text
You are building "Batumi Bike Adventure" (ბათუმის ველოთავგადასავალი) in this folder: the same browser game as my Tbilisi Bike Adventure, but set in the real Batumi, in full detail. The project is mine; PERMISSION.md says what you may do.

Read first, completely: AGENTS.md, PERMISSION.md, THIRD_PARTY.md, PLAN.md, docs/PLACES.md, docs/BASELINE.md, then reference/tbilisi-CONTRACT.md. After that look through site/js (main.js, world.js, landmarks.js, water.js, buildings.js, green.js) so that you know how the game works before you change it.

THE GOAL
A person who lives in Batumi opens the page and recognises their street. They can ride a bicycle in first person on every street, from Gonio to the Botanical Garden, and fly over the whole city with sea and mountains. Same features as in Tbilisi: garage with several bikes and the 120 km/h electric one, the flying cart, time-of-day slider, day and night, traffic, people, animals, sounds, radio, places to find, delivery missions, Georgian and English, phone and computer.

WHAT YOU START WITH
The starter already runs with Batumi's real streets, houses, hills and sea outline. Do not start again and do not change the engine or framework. Improve it phase by phase as PLAN.md says.

QUALITY
Realistic, not blocky and not low-poly. True proportions and positions, real surfaces, wear, plants of the subtropics, correct tower heights, Batumi's own house fronts instead of Tbilisi's. Compare each place with street photographs, and repeat until it holds beside them. Where no source exists, make a careful guess and write it down as a guess.

LIMITS
- Only sources and licences that AGENTS.md allows. Nothing from Google Maps, Earth or Street View. Mapillary photographs only to look at. No code or files from bikenyc.netlify.app. A credit entry for every foreign file at once.
- My keys are in .env. Use them only through tools/keys.py. Never print, copy, commit or send them. If a key is missing, go on without it.
- Keep the frame budgets in AGENTS.md. The game must start after every step, by day and by night, also on Windows (Direct3D).
- Work only in this folder. No push, no publishing, no spending, no accounts, no messages without my yes.

HOW TO WORK
1. Do Phase 0 now: set up, start the game, run the tests, take the three "before" pictures.
2. Then tell me in Georgian, briefly: does it run, what do you see that is wrong, and what you will do in Phase 1.
3. Go straight on with Phase 1 without waiting. After each phase: tests, day and night pictures, local commit, notes/STATE.md, ticks in PLAN.md, a short report in Georgian with pictures, then the next phase.
4. Ask me only when a choice is truly mine or when PERMISSION.md needs my yes. Put questions together and keep working on what does not depend on them.
5. Never say something is done or tested if it is not.

Begin.
```

## 2. ყოველი ახალი საუბრის დასაწყისში

```text
Read AGENTS.md, notes/STATE.md and PLAN.md. Continue with the next open box. Same rules as before. Report in Georgian after the phase, with day and night pictures.
```

## 3. ერთი ადგილის დახვეწა

```text
Work only on this place: [ადგილის სახელი, კოორდინატი docs/PLACES.md-დან].
Gather references first (map outline, height from a source, street photographs to look at). List what is known and what is a guess. Build it as a landmark module within the budget. Show me near, far, day and night pictures beside what the references show, name the three weakest points, fix them, and run onroad_test. Report in Georgian.
```

## 4. შეცდომის გასწორება

```text
Problem: [რა ხდება]. Where: [ქუჩა ან კოორდინატი]. Browser and computer: [...]. The attached picture shows it.
Reproduce it first, find the cause, then fix the cause and look for the same fault in the whole city. Show before and after. Report in Georgian.
```
