# Batumi Bike Adventure / ბათუმის ველოთამაში

![ბათუმის თეატრი თამაშში](docs/shots/game/c_1_theatre.jpg)

ველოსიპედით სეირნობა ნამდვილ ბათუმში, პირდაპირ ბრაუზერში: ქალაქის ნამდვილი ქუჩები, სახლები, ზღვა და მთები.

**თამაში:** https://claude.ai/artifact/R6Xhkfc9s35kWhucvYZP6U

## გაშვება საკუთარ კომპიუტერში

საჭიროა Node.js 22 ან უფრო ახალი და Python 3. API გასაღები არ სჭირდება.

```
npm ci
npm run dist
python3 -m http.server 8000 -d dist
```

შემდეგ გახსენი http://localhost:8000.

## რა სად დევს

| საქაღალდე | რა არის |
|---|---|
| `site/` | თამაში: კოდი, რუკის დამუშავებული მონაცემები, მოდელები, ხმები |
| `site/js/landmarks/` | ხელით აწყობილი ადგილები |
| `data/` | ბათუმის ღია რუკის საწყისი მონაცემები |
| `tools/` | აწყობისა და შემოწმების სკრიპტები |
| `credits/` | ყველა გარე მასალის ავტორი და ლიცენზია |
| `docs/` | ადგილების სია და სურათები თამაშიდან |
| `reference/` | თბილისის თამაშის ჩანაწერები, ნიმუშად |

`START_HERE.md`, `PROMPT.md`, `PLAN.md`, `PERMISSION.md`, `AGENTS.md` და `docs/BASELINE.md` სასტარტო პაკეტიდანაა, რომელიც Codex-ისთვის მომზადდა. ისინი საწყის ვერსიას აღწერს და არა თამაშის დღევანდელ მდგომარეობას.

## In English

Ride a bicycle through the real Batumi in the browser. Build it with the three commands above; no API key is needed. The files named in the previous paragraph describe the starter version, not the present state of the game. Made from [Tbilisi Bike Adventure](https://github.com/AvtandilMghebrishvili/tbilisi-bike-adventure).

## ლიცენზია / Licence

Code: MIT, see [LICENSE](LICENSE). Map data © OpenStreetMap contributors (ODbL). Contains modified Copernicus Sentinel data 2026. Everything else: [THIRD_PARTY.md](THIRD_PARTY.md).
