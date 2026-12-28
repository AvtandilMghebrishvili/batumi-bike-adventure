import * as T from '../lib/three.module.js';
import { W, TS, tileOf, along, nearest, taken, rand } from './world.js';
import { shared } from './sky.js';
import { LAKE, SHER, HILT, PORT } from './landmarks/views.js';
// What makes the open map look like Batumi: stuccoed, painted fronts instead of Tbilisi's carved galleries, rows of palms along the streets
// that have them in street photographs, pines and magnolias in the Boulevard. Runs once at the start, before anything is drawn.
const FRONTS = [0xf0dfc0, 0xe9cfa6, 0xf2e6cf, 0xe8b9a4, 0xdf9f8c, 0xf0d58e, 0xe6c57a, 0xd8dcc6, 0xbfd0c4, 0xc3d3dc, 0xe9e4d8, 0xf4ecdc, 0xd9b7a8, 0xcfc3d0, 0xefc9b0, 0xdedad0], SEEN = 1 << 24;
const TOWERS = [0xeeece6, 0xe4e6e6, 0xd9dfe2, 0xf1ead9, 0xe2d6bf, 0xc9d3d8, 0xf4f3ef, 0xd2cabd], BLOCKS = [0xd8cfbf, 0xe3d3b4, 0xcfd6d2, 0xe0c3a8, 0xd9d4ca, 0xe6d9a8, 0xc6cfd6, 0xdcc0b4]; // new towers by the sea; repainted Soviet blocks
const hash = (a, b = 1) => { let h = Math.imul(a + 7, 2654435761) ^ Math.imul(b + 13, 1597334677); h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
// name, kind (0 slim fan palm, 1 Canary date palm, 2 both in turn), metres between palms, distance from the edge of the carriageway
const ROWS = [['Shota Rustaveli Street', 0, 9, 1.5], ['Iakob Gogebashvili Street', 0, 10, 1.5], ['Memed Abashidze Street', 0, 13, 1], ['Egnate Ninoshvili Street', 0, 12, 1.2], ['Sherif Khimshiashvili Street', 2, 12, 1.6], ['Boulevard', 2, 11, 1.7]];
// round the hand-made places no trees: [lon, lat, metres]
const SITES = [[41.61717, 41.64303, 12], [41.64401, 41.64853, 13], [41.63889, 41.65445, 46], [41.62584, 41.64926, 44], [41.61883, 41.63719, 11], [41.6303, 41.65092, 44], [41.63769, 41.65365, 30], [41.61792, 41.64325, 24], [41.62352, 41.64769, 31], [41.637, 41.65697, 10], [41.63527, 41.65408, 14], [41.61918, 41.63518, 104], [41.61512, 41.64109, 24], [41.64536, 41.64753, 18], [41.63935, 41.65596, 22], [41.64219, 41.65516, 21], [41.64307, 41.65558, 10], [41.64107, 41.6559, 13], [41.6426, 41.6528, 11], [41.63423, 41.65412, 23], [41.63607, 41.65103, 10], [41.63725, 41.65239, 15], [41.63752, 41.65258, 24], [41.6250, 41.64995, 30], [41.62372, 41.6487, 40], [41.6377, 41.65538, 60], [41.64134, 41.65023, 17], [41.64111, 41.64955, 18], [41.64091, 41.64977, 6], [41.63411, 41.65193, 22], [41.63861, 41.6463, 23], [41.63884, 41.65378, 42], [41.63782, 41.65262, 33], [41.6375, 41.65232, 17], [41.62383, 41.64703, 34], [41.63137, 41.65126, 25], [41.62518, 41.6498, 29], [41.63872, 41.65364, 30], [41.63996, 41.65283, 25], [41.63945, 41.65278, 13]];
// single trees after street photographs: place, metres forward and to the right, species, size
const TREES = [[LAKE, 12, -8, 7, .62], [LAKE, 22, -7, 10, 1.3], [LAKE, 31, -7.5, 7, .66], [LAKE, 42, -6, 10, 1.2], [LAKE, 14, -17, 7, .45], [SHER, 14, -9, 9, 1.15], [SHER, 15, 11, 11, 2], [SHER, 40, 6, 5, .95], [SHER, 37, -9, 5, .85], [SHER, 45, 12, 11, 1.4], [SHER, 46, -9, 12, 1.4], [SHER, 33, -12, 13, .9], [HILT, 20, -4.4, 7, .5], [HILT, 27, -4.6, 7, .42], [HILT, 47, 6.5, 6, .5], ...[-4, -7.5, -11, -14, -20, -23].map((o, i) => [HILT, 47 + i % 2 * 2, o, 13, .32 + i % 3 * .05]), [PORT, 6, 1.6, 10, .15]];
const DATES = [[LAKE, 17, -27, 1, 1], [SHER, 8.5, 7.2, 1, .5], [HILT, 25, 6.4, 0, 1.05], [HILT, 30, 8, 0, .95], [HILT, 33, 10.5, 0, .8], [HILT, 37, 9, 0, 1], [HILT, 42, 13, 0, .9], [HILT, 41, 7.6, 0, .55], [HILT, 46, -26, 0, 1], [HILT, 48, -17, 0, .5], [PORT, 24, -13, 1, .75], [PORT, 31, -6, 1, .75]];
const BUSHES = [[LAKE, 7, -7, 1.1], [LAKE, 13, -6, .9], [LAKE, 26, -5.4, .9], [LAKE, 38, -5, 1], [SHER, 18, -7.5, 1.6], [SHER, 23, -8, 1.8], [SHER, 14, 8, 1.7], [SHER, 20, 8, 1.8], [SHER, 26, 8, 1.6], [HILT, 45, -5.5, .8], [HILT, 45, -9, .8], [HILT, 46, 4, 1.4], [HILT, 47, 9, 1.8], [PORT, 4.6, -7.4, 1], [PORT, 5, 4.4, 1.05], [PORT, 4.8, 8, .8], [PORT, 3.6, 9.4, .7], [PORT, 5.4, 12, 1.4], [PORT, 5.6, -12, 1.2], [PORT, 21, -1, .8], [PORT, 21.5, 2, .8], [PORT, 21, 4, .7]];
// walks that are wider than the map draws them: a point on the walk, its width
const WIDE = [[LAKE, 10, 4.7], [LAKE, 55, 4.7], [LAKE, -8, 4.2], [SHER, 5, 4.8], [HILT, 30, 5]];
// clipped box hedges wound into spirals on Theatre Square, as in street photographs: [lon, lat, outer radius]
const SPIRALS = [[41.63755, 41.65243, 5.9], [41.63747, 41.65263, 5.9]];
// round dark bushes on the lawn before the three painted blocks: [x, z, size]
const LAWN = [[318, -200, 1.7], [324, -204, 1.3], [331, -197, 1.8], [312, -207, 1.2], [338, -206, 1.4], [345, -199, 1.6], [306, -201, 1.5], [328, -219, 1.1], [341, -221, 1.3], [317, -218, 1], [351, -211, 1.2], [335, -231, 1.5], [322, -230, 1.2]];
// dark cedars on both sides of the theatre front: [lon, lat]
const CEDARS = [[41.63771, 41.65282], [41.63766, 41.65287], [41.63806, 41.65247], [41.63815, 41.65250]];
export const PALMS = []; // [x, z, kind, size, turn]
export function batumi() { for (const [at, s, w] of WIDE) { const r = nearest(...at(s), 4, e => e.c > 9); if (r) r.e.w = w; } for (const e of W.edges) if (e.c === 5 && !e.tu) { let ok = 1; for (let k = 0; k < e.P.length; k += 2) if (e.P[k] < 657 || e.P[k] > 674 || e.P[k + 1] < 165 || e.P[k + 1] > 279) ok = 0; if (ok) { e.c = 8; e.w = 4.4; } } /* the lane by Orta Jame is too narrow for traffic */ houses(); plain(); rows(); parks(); square(); }
const ll = (lon, lat) => [(lon - 41.6360) * 83179, (41.6509 - lat) * 111060];
const clearOf = (x, z, c = 10) => { const r = nearest(x, z, 14, e => !e.tu && e.c < c); return !r || r.d > r.e.w / 2 + 2.2; };
function square() {
  W.shrubs = BUSHES.map(([at, s, o, k]) => [...at(s, o), k]); for (const [x, z, k] of LAWN) if (clearOf(x, z, 20)) W.shrubs.push([x, z, k]); W.hedges = []; for (let s = 13; s < 33; s += .62) W.hedges.push([...SHER(s, -13.5), -Math.atan2(.405, -.914)]);
  for (const [s, o, a] of [[10.5, -6.2, 1.9], [10.5, -3.4, 1.9], [11, 7.6, -1.9], [25, 3.5, 1.5], [25.6, 7, 1.6], [24.5, 10.5, 1.5], [24.6, 13.6, 1.7], [30, -9, 1.6], [30, -5.5, 1.5], [31, -1.5, 1.6], [31, 1.8, 1.5], [18, -13, .1], [15, -13.2, .1]]) { const [x, z] = PORT(s, o); const r = nearest(x, z, 9, e => !e.tu && e.c < 10); if (clearOf(x, z, 6) && !(r && r.d < r.e.w / 2 + 1)) (W.lots ||= []).push({ x, z, a: a + Math.PI, s: 9300 + (s * 10 | 0) + (o * 100 | 0) }); }
  for (const [lon, lat, R] of SPIRALS) { const [x, z] = ll(lon, lat), put = (r, a) => W.hedges.push([x + Math.cos(a) * r, z + Math.sin(a) * r, -a - Math.PI / 2]);
    for (let a = 0, r = .9; r < R * .56; a += .62 / r, r = .9 + a * .26) put(r, a);
    for (const [r, from, to] of [[R * .78, .5, 5.6], [R, 1.2, 6.2]]) for (let a = from; a < to; a += .62 / r) put(r, a); }
  [0, 5.6, 11, 17.5, 23, 29].forEach((d, i) => (W.lots ||= []).push({ x: 665.55 - .087 * d, z: 254.6 - .996 * d, a: Math.atan2(-.087, -.996), s: 9500 + i * 7 })); // by the wall of Orta Jame
  // cars stand nose to the kerb along the lane before the theatre
  W.lots = W.lots || []; for (const [A, B] of [[[41.637564, 41.652699], [41.637794, 41.652389]]]) {
    const [ax, az] = ll(...A), [bx, bz] = ll(...B), l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l; for (let s = 3, i = W.lots.length * 7; s < l - 2; s += 2.75, i++) if (hash(i, 41) < .88 && clearOf(ax + dx * s, az + dz * s)) W.lots.push({ x: ax + dx * s, z: az + dz * s, a: Math.atan2(-dz, dx) + (hash(i, 9) < .8 ? Math.PI : 0), s: 9100 + i });
  }
}
function houses() {
  const B = W.b; for (let i = 0; i < B.n; i++) {
    const d = Math.hypot(B.x[i], B.z[i]), k = B.kind[i], own = W.real?.has(i) || B.col[i] >= 0 && B.col[i] & SEEN; if (own) continue;
    if (k === 1) B.kind[i] = B.h[i] >= 6.2 ? 2 : 0;
    if (k === 3 && B.h[i] >= 46) B.kind[i] = 4;
    if (B.kind[i] === 4 || B.kind[i] === 7 && B.h[i] > 28) { B.col[i] = TOWERS[hash(i, 5) * TOWERS.length | 0] | SEEN; continue; }
    if (k === 3) { B.col[i] = BLOCKS[hash(i, 5) * BLOCKS.length | 0] | SEEN; continue; }
    if (k === 1 || k === 2 || k === 0 && d < 1900) B.col[i] = FRONTS[hash(i) * FRONTS.length | 0] | SEEN;
  }
}
// houses of prayer that are stucco, not Georgian stone; the pale green house beside the Radisson
function plain() { const B = W.b; for (const [x, z, c] of [[-1411, 750, 0xb4b7ba], [-1348, 1007, 0xb9b6ae], [-1519, 716, 0xaebfce], [-1469, 668, 0xc2c4c6], [-1438, 884, 0xa9adb1], [-1462, 897, 0xa9adb1], [178.7, -272.3, 0xb3c6b2]]) for (let i = 0; i < B.n; i++) if (Math.hypot(B.x[i] - x, B.z[i] - z) < 4) B.col[i] = c | SEEN; /* grey towers round McDonald's */ for (let i = 0; i < B.n; i++) { const at = (x, z) => Math.hypot(B.x[i] - x, B.z[i] - z) < 4; if (at(680.5, 232.9)) B.col[i] = 0xb4babd | SEEN; else if (at(-1595, 797)) { B.kind[i] = 2; B.col[i] = 0xeeece4 | SEEN; } } /* the grey house by Orta Jame; the long white block on the avenue */ for (let i = 0; i < B.n; i++) if (Math.hypot(B.x[i] + 395.3, B.z[i] + 64) < 5) { B.h[i] = 4.2; B.kind[i] = 5; } /* the low cafe by the Sheraton square */ for (const [lon, lat, c] of [[41.63444, 41.64736, 0xe9e2d0], [41.63828, 41.65283, 0xa8836f], [41.62731, 41.64984, 0xa6cbe4]]) { const x = (lon - 41.6360) * 83179, z = (41.6509 - lat) * 111060; for (let i = 0; i < B.n; i++) if (Math.hypot(B.x[i] - x, B.z[i] - z) < (c === 0xa8836f ? 32 : 12) && (c === 0xa8836f || B.w[i] * B.d[i] > 250)) { B.kind[i] = 2; B.col[i] = c | SEEN; } } }
function rows() {
  const cells = new Map(), key = (x, z) => Math.floor(x / 6) * 100003 + Math.floor(z / 6), free = (x, z, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cells.get(key(x + i * 6, z + j * 6)) || []) if (Math.hypot(p[0] - x, p[1] - z) < r) return false; return true; };
  const o = [0, 0, 0, 0], all = e => !e.tu, drive = e => !e.tu && e.c < 10, inHouse = (x, z) => { const t = tileOf(x, z); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = t + j * W.TX + i; for (let b = W.bFirst[q]; b < W.bFirst[q + 1]; b++) { if (W.b.kind[b] === 8 || Math.hypot(W.b.x[b] - x, W.b.z[b] - z) > (W.b.w[b] + W.b.d[b]) / 2 + 2) continue; const O = W.outline(b); let c = false, near = false; for (let a = 0, k = O.length - 1; a < O.length; k = a++) { const [ax, az] = O[a], [bx, bz] = O[k], ex = bx - ax, ez = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(ax + ex * u - x, az + ez * u - z) < 1.3) near = true; if (az > z !== bz > z && x < ex * (z - az) / ez + ax) c = !c; } if (c || near) return true; } } return false; };
  for (const [name, kind, gap, off] of ROWS) {
    const n = W.names.findIndex(q => q[1] === name) + 1; if (!n) continue;
    for (const e of W.edges) { if (e.n !== n || e.tu || e.L < 8) continue;
      for (const sd of [-1, 1]) for (let s = gap / 2, i = 0; s < e.L - 2; s += gap, i++) {
        along(e, s, o); const m = e.w / 2 + off, x = o[0] - o[3] * sd * m, z = o[1] + o[2] * sd * m, r = nearest(x, z, 14, name === 'Boulevard' ? all : drive); if (r && r.d < r.e.w / 2 + .75) continue;
        if (!free(x, z, gap * .62) || taken(x, z, 1) || inHouse(x, z) || wet(x, z)) continue;
        const h = hash(x * 10 | 0, z * 10 | 0), k = kind === 2 ? i % 3 === 1 ? 1 : 0 : kind, p = [x, z, k, k ? .8 + .3 * h : .72 + .42 * h, h * 40]; PALMS.push(p); const c = key(x, z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(p);
      } }
  }
  // the map's own trees give way where a palm stands
  const L = SITES.map(([lon, lat, r]) => [(lon - 41.6360) * 83183, (41.6509 - lat) * 111060, r]); for (let i = PALMS.length - 1; i >= 0; i--) if (L.some(q => Math.hypot(q[0] - PALMS[i][0], q[1] - PALMS[i][1]) < q[2])) PALMS.splice(i, 1);
  // date palms on both sides of the red cycle path along the shore, wide apart
  for (const e of W.edges) if (e.c === 10 && e.L > 6 && !e.br) { const j = (e.k >> 1) * 2, x0 = e.P[j], z0 = e.P[j + 1]; if (x0 < -2600 || x0 > 700 || z0 < -800 || z0 > 1500) continue;
    for (const sd of [-1, 1]) for (let s = 4, i = 0; s < e.L - 1; s += 15, i++) { along(e, s, o); const m = e.w / 2 + 2.6 + (i % 2) * .8, x = o[0] - o[3] * sd * m, z = o[1] + o[2] * sd * m, r = nearest(x, z, 14, all); if (r && r.d < r.e.w / 2 + 1 || !free(x, z, 7.5) || taken(x, z, 1) || inHouse(x, z) || wet(x, z)) continue; const h = hash(x * 10 | 0, z * 10 | 0), p = [x, z, 1, .72 + .3 * h, h * 40]; PALMS.push(p); const c = key(x, z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(p); } }
  // Miracle Park and the lawns before it: the map draws only grass there
  const more = [], [px0, pz0, px1, pz1] = [150, -590, 620, -150]; for (let gx = px0; gx < px1; gx += 13) for (let gz = pz0; gz < pz1; gz += 13) {
    const h = hash(gx, gz), x = gx + 11 * hash(gx, gz + 1), z = gz + 11 * hash(gx + 1, gz); if (h > .3 + .45 * hash(gx / 65 | 0, gz / 65 | 0) || wet(x, z) || W.hg(x + 9, z - 9) < .7) continue; const r = nearest(x, z, 14, all); if (r && r.d < r.e.w / 2 + 1.4 || taken(x, z, 1) || inHouse(x, z) || !free(x, z, 7) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 3)) continue;
    if (h < .1) { const p = [x, z, h < .05 ? 1 : 0, .75 + 3 * h, h * 400]; PALMS.push(p); const c = key(x, z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(p); } else more.push([x, z, 32 + [11, 6, 5, 12, 13, 6][hash(gx, gz + 7) * 6 | 0]]); }
  for (const [at, s, o, k, z] of DATES) { const [x, z0] = at(s, o); PALMS.push([x, z0, k, z, s * 7]); }
  for (const [at, s, o, k, z] of TREES) more.push([...at(s, o), 32 + k, z]);
  more.push([289, -199, 32 + 11, 1.5], [333, -211, 32 + 13, .8]); // the big round tree and the cypress before the three blocks
  for (const [lon, lat] of CEDARS) more.push([...ll(lon, lat), 32 + 11, 1.75]);
  more.push([459.5, 79.9, 32 + 11, 1.35]); // the old conifer in the yard of St Nicholas
  thin(i => !free(W.t.x[i], W.t.z[i], 4.2) || L.some(q => Math.hypot(q[0] - W.t.x[i], q[1] - W.t.z[i]) < q[2]), more);
}
const wet = (x, z) => W.hg(x, z) < .55;
function thin(gone, more = []) { const t = W.t, nt = W.TX * W.TZ, F = new Uint32Array(nt + 1), x = [], z = [], k = [], s = []; for (let q = 0; q < nt; q++) { for (let i = W.tFirst[q]; i < W.tFirst[q + 1]; i++) if (!gone(i)) { x.push(t.x[i]); z.push(t.z[i]); k.push(t.k[i]); s.push(t.s?.[i] || 0); } for (const m of more) if (tileOf(m[0], m[1]) === q) { x.push(m[0]); z.push(m[1]); k.push(m[2]); s.push(m[3] || 0); } F[q + 1] = x.length; } W.tFirst = F; W.t = { n: x.length, x: Float32Array.from(x), z: Float32Array.from(z), k: Uint8Array.from(k), s: Float32Array.from(s) }; }
// The Boulevard: stone pines, cypresses and dark round evergreens between the walks
function parks() { const n = W.names.findIndex(q => q[1] === 'Boulevard') + 1, t = W.t, near = new Uint8Array(W.TX * W.TZ); for (const e of W.edges) if (e.n === n) for (let j = 0; j < e.k; j++) near[tileOf(e.P[2 * j], e.P[2 * j + 1])] = 1; for (let i = 0; i < t.n; i++) if (near[tileOf(t.x[i], t.z[i])]) { const h = hash(i, 3); t.k[i] = 32 + (h < .34 ? 11 : h < .5 ? 12 : h < .62 ? 13 : h < .82 ? 6 : 5); } }

// ---- palms: trunk and leaves in one mesh and one picture; a near and a far shape for every block of 200 m
const FRAG = 512;
function pictures() {
  const col = document.createElement('canvas'), al = document.createElement('canvas'); col.width = al.width = FRAG * 2; col.height = al.height = FRAG; const c = col.getContext('2d'), a = al.getContext('2d'), r = rand(77);
  c.fillStyle = '#4d6a2c'; c.fillRect(0, 0, 1024, 512); a.fillStyle = '#000'; a.fillRect(0, 0, 1024, 512); a.fillStyle = '#fff'; a.lineCap = c.lineCap = 'round';
  const both = (x0, y0, x1, y1, w, hue) => { for (const [g, st] of [[c, hue], [a, '#fff']]) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w; g.fillStyle = st; g.beginPath(); g.moveTo(x0 - nx * .5, y0 - ny * .5); g.lineTo(x0 + dx * .45 - nx, y0 + dy * .45 - ny); g.lineTo(x1, y1); g.lineTo(x0 + dx * .45 + nx, y0 + dy * .45 + ny); g.lineTo(x0 + nx * .5, y0 + ny * .5); g.fill(); } }, green = d => `hsl(${74 + r() * 16},${34 + r() * 14}%,${d + r() * 9}%)`;
  // fan leaf: the stalk enters at the bottom (256,505), forty fingers
  both(256, 508, 256, 318, 6, '#8a9a4c'); for (let i = 0; i < 46; i++) { const t = -2.25 + 4.5 * i / 45, l = 238 * (1 - .16 * Math.abs(t) / 2.25) * (.92 + .1 * r()); both(256, 330, 256 + Math.sin(t) * l, 330 - Math.cos(t) * l * .98, 9.5, green(27)); }
  // feather leaf: rib from (640,508) up to (640,6), leaflets both ways
  both(640, 511, 640, 4, 6, '#93a055'); for (let i = 0; i < 74; i++) { const y = 470 - i * 6.2, l = 118 * Math.sin(Math.min(1, .28 + i / 26) * 1.57) * (1 - Math.max(0, i - 44) / 48); for (const s of [-1, 1]) both(640, y, 640 + s * l * (.94 + .1 * r()), y - l * .42, 4.6, green(24)); }
  // bark: rings of old leaf scars (768..1023, whole height), wraps sideways and upwards
  a.fillStyle = '#fff'; a.fillRect(768, 0, 256, 512); c.fillStyle = '#8a7a68'; c.fillRect(768, 0, 256, 512); for (let y = 0; y < 512; y += 16) { c.fillStyle = `rgba(52,42,33,${.35 + r() * .3})`; c.fillRect(768, y, 256, 3 + r() * 4); for (let x = 768; x < 1024; x += 8) { c.fillStyle = `rgba(${r() < .5 ? '40,32,25' : '190,172,150'},${r() * .22})`; c.fillRect(x, y + 3, 5 + r() * 4, 12); } }
  const tex = (k, s) => { const t = new T.CanvasTexture(k); t.anisotropy = 4; if (s) t.colorSpace = T.SRGBColorSpace; return t; }; return [tex(col, 1), tex(al)];
}
class Leafy {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.I = []; }
  v(p, n, u, v, c) { this.P.push(...p); this.N.push(...n); this.U.push(u, v); this.C.push(...c); return this.P.length / 3 - 1; }
  trunk(h, r0, r1, sides, segs, rep) { const c = [1, 1, 1], rows = []; for (let j = 0; j <= segs; j++) { const t = j / segs, r = (r0 + (r1 - r0) * t) * (1 + .55 * Math.exp(-t * h * 1.6)), bend = Math.sin(t * 1.5) * .02 * h, L = []; for (let i = 0; i <= sides; i++) { const a = i / sides * 6.28319; L.push(this.v([Math.cos(a) * r + bend, t * h, Math.sin(a) * r], [Math.cos(a), 0, Math.sin(a)], .754 + .242 * (i / sides), t * rep, c)); } rows.push(L); } for (let j = 0; j < segs; j++) for (let i = 0; i < sides; i++) this.I.push(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i], rows[j + 1][i + 1], rows[j][i + 1]); this.top = [Math.sin(1.5) * .02 * h, h, 0]; }
  // a leaf as a strip bent along its length, folded a little along the rib: a turn, up its angle at the root, len, half width, how far it droops, picture cell [u0,u1], colour
  leaf(at, a, up, len, hw, droop, cell, col, n = 4, fold = .3, stalk = 0) { let x = 0, y = 0, an = up; const ca = Math.cos(a), sa = Math.sin(a), rows = [], dl = len / n, put = (o, h, side) => [at[0] + ca * o - sa * side, at[1] + h, at[2] + sa * o + ca * side];
    for (let j = 0; j <= n; j++) { const t = j / n, nx = -Math.sin(an), ny = Math.cos(an), f = hw * fold, N = s => { const q = [ca * nx * .5 - sa * s * .5, Math.abs(ny) * .6 + .5, sa * nx * .5 + ca * s * .5], l = Math.hypot(...q); return q.map(k => k / l); }, m = (cell[0] + cell[1]) / 2, sh = col.map(k => k * (.62 + .38 * Math.min(1, t * 1.6 + stalk))); rows.push([this.v(put(x + nx * f, y + ny * f, -hw), N(-1), cell[0], t, sh), this.v(put(x, y, 0), N(0), m, t, sh), this.v(put(x + nx * f, y + ny * f, hw), N(1), cell[1], t, sh)]); x += Math.cos(an) * dl; y += Math.sin(an) * dl; an -= droop / n * (.5 + t); }
    for (let j = 0; j < n; j++) for (let s = 0; s < 2; s++) this.I.push(rows[j][s], rows[j][s + 1], rows[j + 1][s + 1], rows[j][s], rows[j + 1][s + 1], rows[j + 1][s]); }
  geo() { const g = new T.BufferGeometry(); for (const [k, a, n] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n)); g.setIndex(this.I); return g; }
}
function shape(kind, near) {
  const m = new Leafy(), r = rand(5 + kind), GA = 2.39996, FAN = [.004, .496], PIN = [.505, .745];
  if (!kind) { m.trunk(12, .165, .12, near ? 9 : 5, near ? 7 : 2, 9); const n = near ? 40 : 17, w = near ? 1 : 1.35; for (let i = 0; i < n; i++) { const t = i / n; m.leaf([m.top[0], 12 - .5 * t, 0], i * GA, 1.35 - 1.75 * t + r() * .15, 2.1 + r() * .35, .98 * w, .9 + .5 * t, FAN, [1, 1.02, .95], near ? 3 : 2, .35); }
    for (let i = 0; i < (near ? 16 : 6); i++) m.leaf([m.top[0], 11.6 - r() * .7, 0], i * GA + 1, -.75 - r() * .5, 1.35, .6, .5, FAN, [1.75, 1.2, .72], 2, .4); }
  else { m.trunk(5, .4, .36, near ? 10 : 6, near ? 5 : 2, 5); const n = near ? 58 : 22, w = near ? 1 : 1.5; for (let i = 0; i < n; i++) { const t = i / n; m.leaf([m.top[0], 5 + .25 - .5 * t, 0], i * GA, 1.4 - 1.65 * t + r() * .12, 3.9 + r() * .6, .6 * w, 1.15 + .5 * t, PIN, [.92, 1, .92], near ? 5 : 3, .35); }
    for (let i = 0; i < (near ? 9 : 0); i++) m.leaf([m.top[0], 4.7, 0], i * GA, -.6 - r() * .4, 2.2, .4, .8, PIN, [1.6, 1.15, .7], 3, .3); }
  return m.geo();
}
export class Palms {
  constructor(scene) {
    const [map, alphaMap] = pictures(); map.wrapT = alphaMap.wrapT = T.RepeatWrapping; const sway = s => { s.uniforms.uTime = shared.uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float pw = instanceMatrix[3].x * .13 + instanceMatrix[3].z * .17, pk = smoothstep(2., 14., position.y) * .12 + length(position.xz) * .035; transformed.x += sin(uTime * 1.1 + pw) * pk; transformed.z += cos(uTime * .9 + pw * 1.3) * pk; transformed.y += sin(uTime * 2.3 + pw + position.x * 2.) * length(position.xz) * .018;
#endif`); };
    const o = { map, alphaMap, alphaTest: .36, side: T.DoubleSide }, mat = new T.MeshStandardMaterial({ ...o, vertexColors: true, roughness: .72 }), dep = new T.MeshDepthMaterial({ ...o, depthPacking: T.RGBADepthPacking }); mat.onBeforeCompile = dep.onBeforeCompile = sway;
    this.blocks = []; const by = new Map(), g = [[shape(0, 1), shape(0, 0)], [shape(1, 1), shape(1, 0)]]; for (const p of PALMS) { const k = tileOf(p[0], p[1]) * 2 + p[2]; (by.get(k) || by.set(k, []).get(k)).push(p); }
    for (const [k, L] of by) { const b = { L, x: 0, z: 0, laid: 0, m: [] }; for (const p of L) { b.x += p[0] / L.length; b.z += p[1] / L.length; } b.r = Math.max(...L.map(p => Math.hypot(p[0] - b.x, p[1] - b.z)));
      for (const l of [0, 1]) { const m = new T.InstancedMesh(g[k % 2][l], mat, L.length); m.customDepthMaterial = dep; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'palm'; m.visible = false; scene.add(m); b.m.push(m); } this.lay(b, W.hg); this.blocks.push(b); }
  }
  lay(b, h) { const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(); b.L.forEach((p, i) => { q.setFromAxisAngle(up, p[4]); M.compose(v.set(p[0], h(p[0], p[1]) - .05, p[1]), q, s.set(.9 + .1 * p[3], 1, .9 + .1 * p[3]).multiplyScalar(p[3])); for (const m of b.m) m.setMatrixAt(i, M); }); for (const m of b.m) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } }
  lod(eye, q = 1) { for (const b of this.blocks) { const d = Math.max(0, Math.hypot(eye.x - b.x, eye.z - b.z) - b.r), y = Math.abs(eye.y - 8), f = Math.hypot(d, y); if (f < 260 && !b.laid) { b.laid = 1; this.lay(b, W.h); } const near = f < 55 * q + 15; b.m[0].visible = near; b.m[1].visible = !near && f < 1500; b.m[1].castShadow = f < 160; } }
}
