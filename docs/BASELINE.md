# Numbers of the starter, 27 December 2026

Measured on a server without a graphics card, quality `low`, Chrome for Testing 159 on Linux. Not yet run on Windows, a Mac or a real graphics card.

| What | Value |
|---|---|
| Houses / street pieces / street names | 43,098 / 32,291 / 715 |
| Bridge pieces / trees / bus stops / crossings / shops | 360 / 124,042 / 658 / 1,509 / 2,810 |
| Highest land / sea | 1,183 m / 161 km² |
| Aerial view | 178 draw calls, 1.18 M triangles |
| Riding, day | 261 calls, 1.34 M triangles |
| Riding, night | 324 calls, 1.50 M triangles |
| roads_test | kink 2822, wide 12, bump 2817, tilt 3221, step 1, hole 0 |
| slopes_test | 190 holes in the ground (most near x 2063, z 3830), 1 step above 15 cm on a street, 2 wheel jumps, 15 places steeper than 13 %, 2 crossings too low |
| houses_test | buried 37, sunk 653, high 566, ditch 40, back 459 |
| onroad_test | 0 (there are no landmarks yet) |

The street numbers are to-do items, not a target. In Tbilisi a solver (`reference/tbilisi-tools/slopes_fit.mjs`) smoothed bridges and ramps; for Batumi it stops with "layout" and was left out of the build.
