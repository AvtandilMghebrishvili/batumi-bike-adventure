// Carriageway widths where the map's class width is wrong: links and one-way arms with a counted number of lanes. Called before the streets are joined and bent (world.js, index).
// [edge, x, z of one of its ends, width]; an edge that does not end there is left alone.
const L = [];
// Varaziskhevi's line in the map lies nearer its right kerb: [z, metres] to the left footway's side, so that the setts lie midway between the two footways
const SHIFT = [31919, [[-2039, 0], [-2030, .9], [-2016, 1.8], [-1995, 2.1], [-1980, 3.2], [-1962, 3.5], [-1946, 3.5], [-1926, 2.9], [-1904, 2.8], [-1883, 2], [-1831, .75], [-1800, 0]]];
// Streets the map file lifts on a deck although they lie on the ground: the two halves of Saakadze Descent
const DOWN = [];
export const lanes = W => { W.lanesMissed = []; for (const [i, x, z, w] of L) { const e = W.edges[i], m = e && e.k * 2 - 2; if (e && (Math.hypot(e.P[0] - x, e.P[1] - z) < 4 || Math.hypot(e.P[m] - x, e.P[m + 1] - z) < 4)) e.w = w; else W.lanesMissed.push(i); }
  { const [i, T] = SHIFT, e = W.edges[i]; if (e && Math.abs(e.P[1] + 2039) < 4 && e.k > 3) { for (let j = 1; j < e.k - 1; j++) { const z = e.P[2 * j + 1]; let q = 1; while (q < T.length - 1 && T[q][0] < z) q++; const a = T[q - 1], b = T[q], d = a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))); e.P[2 * j] -= .91 * d; e.P[2 * j + 1] -= .41 * d; } } else W.lanesMissed.push(i); }
  for (const [i, x, z] of DOWN) { const e = W.edges[i]; if (e?.br && Math.hypot(e.P[0] - x, e.P[1] - z) < 4) { e.br = e.un = e.ramp = 0; e.Y = null; e.h0 = e.h1 = 0; W.decks = W.decks.filter(q => q !== e); } else W.lanesMissed.push(i); } };
