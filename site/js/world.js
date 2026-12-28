import { mend as rebuilt } from './mended.js';
import { KING } from './kingrelief.js';
import { unpack, letters } from './unpack.js';
import { plainDecks } from './plaindecks.js';
import { lanes } from './lanes.js'; import { stand } from './stand.js'; import { beds, grade, plan } from './roadline.js'; export { halfAt } from './roadline.js';
// The city's data: height of the land, streets, buildings, trees. Metres; x east, z south; (0,0) is Freedom Square.
export const W = {};
const read = async (url, on) => {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const parts = []; let n = 0; const rd = r.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; on(value.length); }
  const b = new Uint8Array(n); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; } return b;
};
const inflate = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());

const rest = () => new Promise(r => setTimeout(r)); // lets the cover move between two heavy steps
export async function load(progress) {
  let got = 0; const all = 12.9e6, on = n => { got += n; progress(Math.min(1, got / all)); };
  const bin = async n => unpack((await inflate(letters(JSON.parse(new TextDecoder().decode(await read('data/' + n + '.json', on)))))).buffer);
  const js = async n => JSON.parse(new TextDecoder().decode(await inflate(letters(JSON.parse(new TextDecoder().decode(await read('data/' + n + '.z.json', on))))))); // city.json, deflated on its way out by tools/dist.mjs and tools/lib.mjs
  const [te, ro, bu, gr, tr, water, city] = await Promise.all([bin('terrain.bin'), bin('roads.bin'), bin('buildings.bin'), bin('ground.bin'), bin('trees.bin'), js('water.json'), js('city.json')]); const lots = import('./plotdata.js').then(m => m.plots);
  for (const [f, d] of [[terrain, te], [roads, ro], [buildings, bu], [ground, gr], [trees, tr]]) { f(d); await rest(); }
  for (const w of water) for (const r of w.p) for (const p of r) if (p.length > 2) p[2] = flatten(p[2]);

  await (await lots)(); await real(); W.water = water; W.city = city; W.names = city.names; tidyNames();
  W.streetName = (i, lang) => i ? W.names[i - 1][lang === 'en' ? 1 : 0] : '';
}

// What the open map says about the generated houses (tools/hunt/gen.mjs): which are none, other uses, other heights, colours, no shopfronts; `let`: a mapped shop is in or at the house. Photographs, read after it, win.
async function hunted() {
  let J; try { const r = await fetch('data/hunt.json'); if (!r.ok) return; J = await r.json(); } catch { return; } const B = W.b; if (J.n !== B.n) return console.warn('hunt.json belongs to other houses');
  const each = (L, f) => { let b = 0; for (const d of L) f(b += d); }, two = (L, f) => { let b = 0; for (let i = 0; i < L.length; i += 2) f(b += L[i], L[i + 1]); };
  each(J.drop, b => { B.kind[b] = 8; }); for (const k in J.k) each(J.k[k], b => { B.kind[b] = +k; }); two(J.h, (b, h) => { B.h[b] = h / 10; }); two(J.col, (b, c) => { B.col[b] = c | 1 << 24; }); each(J.quiet, b => W.real.set(b, { shop: 0 })); W.let = new Set(); each(J.let, b => W.let.add(b)); W.hunt = J;
}

// What street photographs say about single houses (real/*.json, put together by tools/real.mjs). One entry:
// { at:[lon,lat] inside or by the house, k: kind 0…7, col:'#rrggbb' wall, h: metres, shop:0 no shopfront anywhere | 1 a front on every street side, fronts:[[lon,lat],…] shopfronts only on the walls nearest these points, drop:1 not there, why:'photo' }
async function real() {
  W.real = new Map(); W.realMiss = []; await hunted(); let L; try { const r = await fetch('data/real.json'); if (!r.ok) return; L = await r.json(); } catch { return; }
  const B = W.b, ll = (o, a) => [(o - 41.6360) * 111320 * Math.cos(41.6509 * Math.PI / 180), (41.6509 - a) * 111060];
  for (const q of L) { const [x, z] = ll(...q.at); let best = -1, bd = 25; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = tileOf(x + i * 60, z + j * 60); if (!(t >= 0 && t < W.TX * W.TZ)) continue; for (let b = W.bFirst[t]; b < W.bFirst[t + 1]; b++) { if (Math.hypot(B.x[b] - x, B.z[b] - z) > (B.w[b] + B.d[b]) / 2 + 25) continue; const O = W.outline(b); let c = false, d = 1e9; for (let i = 0, j = O.length - 1; i < O.length; j = i++) { const [ax, az] = O[i], [bx, bz] = O[j], ex = bx - ax, ez = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(ax + ex * u - x, az + ez * u - z)); if (az > z !== bz > z && x < ex * (z - az) / ez + ax) c = !c; } if (c) d = 0; if (d < bd || d === bd && best >= 0 && B.h[b] > B.h[best]) { bd = d; best = b; } } }
    if (best < 0) { W.realMiss.push(q.at); continue; } if (q.drop) { B.kind[best] = 8; continue; } if (q.k !== undefined) B.kind[best] = q.k; if (q.col) B.col[best] = parseInt(q.col.slice(1), 16) | 1 << 24; if (q.h) B.h[best] = q.h; W.real.set(best, { shop: q.shop, fronts: q.fronts?.map(f => ll(...f)) }); }
}

// A few signs in the open map carry only a foreign name; give them the local one
const LOCAL = { 'Rustaweli-Allee': ['შოთა რუსთაველის გამზირი', 'Shota Rustaveli Avenue'], 'Sviad-Gamsachurdia-Ufer': ['ზვიად გამსახურდიას სანაპირო', 'Zviad Gamsakhurdia Embankment'], 'Rue Chavtéli': ['იოანე შავთელის ქუჩა', 'Ioan Shavteli Street'], 'Metekhi Bridge': ['მეტეხის ხიდი', 'Metekhi Bridge'], 'Crimea Street': ['ყირიმის ქუჩა', 'Crimea Street'], 'Iebi street': ['იების ქუჩა', 'Iebi Street'], 'Akhali Kojori Street': ['ახალი კოჯორის ქუჩა', 'Akhali Kojori Street'], 'Dzmebi Siemens Street': ['ძმები სიმენსების ქუჩა', 'Siemens Brothers Street'], 'Albert Kartvelishvili Street': ['ალბერტ ქართველიშვილის ქუჩა', 'Albert Kartvelishvili Street'], 'Aleksi Gobronidze Street': ['ალექსი გობრონიძის ქუჩა', 'Aleksi Gobronidze Street'], 'giorgi odishvili street': ['გიორგი ოდიშვილის ქუჩა', 'Giorgi Odishvili Street'], 'Teimuraz I Street': ['თეიმურაზ I-ის ქუჩა', 'Teimuraz I Street'] };
function tidyNames() { W.names.forEach((n, i) => { if (LOCAL[n[0]]) W.names[i] = LOCAL[n[0]]; }); const first = new Map(); W.names.forEach((n, i) => { if (!first.has(n[0])) first.set(n[0], i + 1); }); for (const e of W.edges) if (e.n) e.n = first.get(W.names[e.n - 1][0]); }

// The height grid falls into the sea 20-30 m before the mapped water's edge. Here the land is brought out to that edge: a beach that rises
// gently from the water, an even quay in the harbour.
function strand(water) {
  const w = water.find(w => Math.abs(w.p[0].reduce((a, p, i, r) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) > 2e7); if (!w) return; const { H, X0, Z0, C, NX, NZ } = W, D = new Map(), R = 46;
  for (const [n, r] of w.p.entries()) { let ar = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; ar += a[0] * b[1] - b[0] * a[1]; } const f = (ar > 0) !== (n > 0) ? 1 : -1;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .3 || l > 3000) continue; const i0 = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - R - X0) / C)), i1 = Math.min(NX - 1, Math.floor((Math.max(a[0], b[0]) + R - X0) / C)), j0 = Math.max(0, Math.ceil((Math.min(a[1], b[1]) - R - Z0) / C)), j1 = Math.min(NZ - 1, Math.floor((Math.max(a[1], b[1]) + R - Z0) / C));
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const x = X0 + k * C - a[0], z = Z0 + j * C - a[1], t = Math.max(0, Math.min(1, (x * dx + z * dz) / l / l)), ex = x - dx * t, ez = z - dz * t, d = Math.hypot(ex, ez); if (d > R) continue; const id = j * NX + k, o = D.get(id), sd = (ex * dz - ez * dx) * f / l; if (!o || d < o[0] - .01 || d < o[0] + .01 && Math.abs(sd) > Math.abs(o[1])) D.set(id, [d, sd]); } } }
  for (const [id, [d, sd]] of D) { const x = X0 + id % NX * C, z = Z0 + (id / NX | 0) * C, port = x > 505 && z > -700 && x < 2700 && z < 640; if (sd <= 0) { H[id] = port ? d < 14.5 ? 1.9 : H[id] : Math.max(H[id], .12 - d * .12); continue; } H[id] = port ? H[id] > 3.4 ? H[id] : 1.9 + (Math.max(H[id], 1.9) - 1.9) * Math.max(0, d - 14) / 32 : Math.max(H[id], .25 + Math.min(d, 24) * .062); }
}
// The satellite's surface counts roofs and trees in, which lifts the flat town to 6-9 m above the sea. Batumi's streets lie 2-5 m above it: the low land is pressed down, hills above 30 m stay.
const flatten = h => h <= 1 ? h : h < 12 ? 1 + (h - 1) * .33 : h < 30 ? 4.63 + (h - 12) * 1.4094 : h;
function terrain(buf) {
  // Each height (dm) is stored as its difference from left + up - corner, zigzag, low bytes first, then high bytes.
  const [X0, Z0, C, NX, NZ] = new Int32Array(buf, 0, 5), n = NX * NZ, d = new Uint8Array(buf, 20), H = new Float32Array(n), up = new Int32Array(NX);
  for (let z = 0, i = 0; z < NZ; z++) { let v = 0; for (let x = 0; x < NX; x++, i++) { const q = d[i] | d[i + n] << 8; v += q >> 1 ^ -(q & 1); up[x] += v; H[i] = up[x] / 10; } }
  for (let i = 0; i < n; i++) H[i] = flatten(H[i]);
  mend(H, X0, Z0, C, NX);
  Object.assign(W, { X0, Z0, C, NX, NZ, H, X1: X0 + (NX - 1) * C, Z1: Z0 + (NZ - 1) * C });
  // Same split of each cell into two triangles as the drawn ground, so wheels touch what is seen.
  W.h = W.hg = (x, z) => { // hg: the coarse grid alone; W.h gets the beds of the streets laid over it in index()
    let u = (x - X0) / C, v = (z - Z0) / C; u = Math.min(Math.max(u, 0), NX - 1.001); v = Math.min(Math.max(v, 0), NZ - 1.001);
    const i = u | 0, j = v | 0, k = j * NX + i; u -= i; v -= j;
    const a = H[k], b = H[k + 1], c = H[k + NX], e = H[k + NX + 1];
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
  };
}

/* Where the radar survey is wrong (it saw a tower, a roof, a cut too narrow for it). Small and smooth, before anybody reads a height:
   ring: the land inside is laid anew, from its border inwards, like a skin; pads: areas on a plane [corners, height | three points [x, z, height]]; lines: [x, z, height] along which the land has that height. */
const RELIEF = [
];
const isIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
export function mend(H, X0, Z0, C, NX, L = RELIEF) {
  for (const { ring = [], pads = [], lines = [], rows = [] } of L) {
    for (const [z, x, ...h] of rows) h.forEach((y, i) => { H[Math.round((z - Z0) / C) * NX + Math.round((x - X0) / C) + i] = y; });
    const X = ring.map(p => p[0]), Z = ring.map(p => p[1]), i0 = Math.ceil((Math.min(...X) - X0) / C), i1 = Math.floor((Math.max(...X) - X0) / C), j0 = Math.ceil((Math.min(...Z) - Z0) / C), j1 = Math.floor((Math.max(...Z) - Z0) / C), free = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = X0 + i * C, z = Z0 + j * C, k = j * NX + i; if (!isIn(ring, x, z)) continue; let y = null, bd = C * .55;
      for (const [P, a] of pads) if (isIn(P, x, z)) { if (typeof a === 'number') y = a; else { const [p, q, r] = a, d = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]); if (Math.abs(d) < 1) { const t = ((x - p[0]) * (r[0] - p[0]) + (z - p[1]) * (r[1] - p[1])) / ((r[0] - p[0]) ** 2 + (r[1] - p[1]) ** 2), m = Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.hypot(r[0] - p[0], r[1] - p[1]); y = t < m ? p[2] + (q[2] - p[2]) * t / m : q[2] + (r[2] - q[2]) * (t - m) / (1 - m); } else { const u = ((x - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (z - p[1])) / d, v = ((q[0] - p[0]) * (z - p[1]) - (x - p[0]) * (q[1] - p[1])) / d; y = p[2] + (q[2] - p[2]) * u + (r[2] - p[2]) * v; } } }
      if (y === null) for (const l of lines) for (let n = 1; n < l.length; n++) { const [ax, az, ah] = l[n - 1], [bx, bz, bh] = l[n], ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - ax - ex * t, z - az - ez * t); if (d < bd) { bd = d; y = ah + (bh - ah) * t; } }
      if (y === null) free.push(k); else H[k] = y;
    }
    for (let n = 0; n < 220; n++) for (const k of free) H[k] += ((H[k - 1] + H[k + 1] + H[k - NX] + H[k + NX]) / 4 - H[k]) * 1.6; // settles long before that
  }
}

export const TS = 200;
export const tileOf = (x, z) => Math.floor((z - W.Z0) / TS) * W.TX + Math.floor((x - W.X0) / TS);

function roads(buf) {
  const v = new DataView(buf), n = v.getInt32(0, true), nn = v.getInt32(4, true); let o = 8, p = 8 + n * 26;
  const E = W.edges = new Array(n), decks = []; W.nodeEdges = Array.from({ length: nn }, () => []);
  for (let i = 0; i < n; i++, o += 26) {
    const a = v.getInt32(o, true), b = v.getInt32(o + 4, true), k = v.getUint8(o + 21), f = v.getUint8(o + 20), P = new Float32Array(k * 2), S = new Float32Array(k);
    let x = v.getInt32(o + 8, true), z = v.getInt32(o + 12, true); P[0] = x / 10; P[1] = z / 10;
    for (let j = 1; j < k; j++, p += 4) { x += v.getInt16(p, true); z += v.getInt16(p + 2, true); P[2 * j] = x / 10; P[2 * j + 1] = z / 10; S[j] = S[j - 1] + Math.hypot(P[2 * j] - P[2 * j - 2], P[2 * j + 1] - P[2 * j - 1]); }
    const e = E[i] = { i, a, b, n: v.getUint16(o + 16, true), c: v.getUint8(o + 18), w: v.getUint8(o + 19) / 10, br: f & 1, tu: f & 2, ow: f & 4, un: f & 8, ramp: f & 16, Y: null, open: null, P, S, k, L: S[k - 1], h0: v.getInt16(o + 22, true) / 10, h1: v.getInt16(o + 24, true) / 10 };
    if (e.br) decks.push(e); if (!e.tu && e.c < 15) { W.nodeEdges[a].push(e); W.nodeEdges[b].push(e); }
  }
  // Heights along bridges, ramps and underpasses, at even steps. br: stands on its own; un: below the land; ramp: way up to a bridge or down to a tunnel
  W.decks = decks; for (const e of decks) { const m = v.getUint8(p++), Y = e.Y = new Float32Array(m), h = v.getInt16(8 + e.i * 26 + 22, true) / 10; for (let j = 0; j < m; j++, p += 2) Y[j] = h + v.getInt16(p, true) / 100; e.h0 = Y[0]; e.h1 = Y[m - 1]; }
  rebuilt(W); lanes(W); plainDecks(W); plan(W);
}
// Land between two steps that would stand in the wheel's way
const dip = [0, 0, 0, 0]; function dips(e, j, m, H) { if (e.c > 8) return false; const d = e.L / (m - 1); for (const k of [-.45, -.25, .25, .45]) { const s = (j + k) * d; if (s < 0 || s > e.L) continue; along(e, s, dip); for (const q of [0, -.33, .33]) if (H(dip[0] - dip[3] * e.w * q, dip[1] + dip[2] * e.w * q) > deckY(e, s) + .1) return true; } return false; }
// Deep bores are vaults, shallow passages have a flat roof. head(e): the crown above the road; soffit(e, u): the roof at u metres from the middle
const FLAT = e => e.P[0] > -745 && e.P[0] < -600 && e.P[1] > -1185 && e.P[1] < -1100; // the garage road under Rose Square: a flat concrete ceiling, however deep
function vaults() {
  const o = [0, 0, 0, 0], H = W.hg, go = []; for (const e of W.decks) { e.vault = false; if (!e.un || e.ramp || e.c > 13 || FLAT(e)) continue; let d = 0; for (let j = 0; j < e.Y.length; j++) { along(e, e.L * j / (e.Y.length - 1), o); d = Math.max(d, H(o[0], o[1]) - e.Y[j]); } e.deep = d; if (d > 10.5) { e.vault = true; go.push(e); } }
  while (go.length) { const e = go.pop(); for (const n of [e.a, e.b]) for (const q of W.nodeEdges[n]) if (q.un && !q.vault && !FLAT(q) && (q.ramp || q.deep > 8.3)) { q.vault = true; if (!q.ramp) go.push(q); } } W.vaulted = true;
}
const spring = e => e.w > 9 ? 2.2 : 2.6;
export const head = e => { if (!W.vaulted) vaults(); return e.vault ? spring(e) + Math.min(5, deckHalf(e) * .95) : e.high || 5.05; };
export const soffit = (e, u) => { const h = head(e); return e.vault ? spring(e) + (h - spring(e)) * Math.sqrt(Math.max(0, 1 - (u / deckHalf(e)) ** 2)) : h; };
// Where the ground is taken away over a passage, or over a ramp that dips under the land: one flag for each step of e.Y, four a step below the ground, so that a mouth stands where the hill is just high enough for it
export function openCut(e) {
  if (e.open) return e.open; const F = e.un ? 4 : 1, m = (e.Y.length - 1) * F, o = [0, 0, 0, 0], H = W.hg, d = e.L / m; e.open = new Uint8Array(m + 1); e.cuts = false; if (e.c === 15 || e.c === 14) return e.open;
  if (!e.un) { for (let j = 0; j <= m; j++) { along(e, d * j, o); if (e.open[j] = H(o[0], o[1]) > e.Y[j] + .04 && j && j < m || dips(e, j, m + 1, H) ? 1 : 0) e.cuts = true; } return e.open; }
  // earth above the road at each step: the least of middle and sides
  const D = new Float32Array(m + 1), need = head(e) + (e.vault ? 1.3 : .25), hw = deckHalf(e) * .8, O = e.open; for (let j = 0; j <= m; j++) { along(e, d * j, o); let a = 1e9; for (const u of [-hw, 0, hw]) a = Math.min(a, H(o[0] - o[3] * u, o[1] + o[2] * u)); D[j] = a - deckY(e, d * j); O[j] = D[j] < need ? 1 : 0; }
  const run = (v, f) => { for (let j = 0; j <= m; j++) if (O[j] === v) { let k = j; while (k < m && O[k + 1] === v) k++; f(j, k); j = k; } };
  if (e.ramp) { const keep = Uint8Array.from(O); O.fill(1); /* a way down is open to the sky, but the hill may close over its last metres */ for (const [n, a, t] of [[e.a, 0, 1], [e.b, m, -1]]) if (W.nodeEdges[n].some(q => q !== e && q.un && !q.ramp && !openCut(q)[q.a === n ? 0 : openCut(q).length - 1])) for (let j = a; j >= 0 && j <= m && Math.abs(j - a) * d < 16 && !keep[j]; j += t) O[j] = 0; }
  else { run(1, (j, k) => { let a = 1e9; for (let i = j; i <= k; i++) a = Math.min(a, D[i]); if (j && k < m && (k - j) * d < 9 && a > need - .8) O.fill(0, j, k + 1); }); run(0, (j, k) => { if (j && k < m && (k - j) * d < 5) O.fill(1, j, k + 1); }); }
  e.cuts = O.includes(1); return O;
}
// The same as a list of straight boxes for the ground shader: [x0, z0, x1, z1, half width]
export function cutBoxes() {
  const out = [], a = [0, 0, 0, 0], b = [0, 0, 0, 0], c = [0, 0, 0, 0];
  for (const e of W.decks) { const O = openCut(e), m = O.length - 1; if (!e.cuts) continue; const hw = deckHalf(e) + (e.un ? .15 : .1), at = j => Math.min(e.L, Math.max(0, j * e.L / m));
    for (let j = 0; j <= m; j++) { if (!O[j]) continue; let k = j; while (k < m && O[k + 1]) k++; let s = at(j - (j ? .5 : 0)), end = at(k + (k < m ? .5 : 0)); while (s < end - .1) { let t = end; for (; t - s > 5; t = Math.max(s + 4, t - Math.max(4, (t - s) * .3))) { along(e, s, a); along(e, t, b); let bad = 0; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let q = 1; q < 6; q++) { along(e, s + (t - s) * q / 6, c); bad = Math.max(bad, Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l); } if (bad < .4) break; } along(e, s, a); along(e, t, b); out.push([a[0], a[1], b[0], b[1], hw]); s = t; } j = k; } }
  // On the outside of a bend two straight boxes leave a sliver of land hanging between them: both reach on to where their edges meet
  const O2 = out.map(q => [...q]); O2.forEach((q, i) => { const l = Math.hypot(q[2] - q[0], q[3] - q[1]) || 1, dx = (q[2] - q[0]) / l, dz = (q[3] - q[1]) / l; for (const g of [1, -1]) { const x = g > 0 ? q[2] : q[0], z = g > 0 ? q[3] : q[1]; let ext = 0; for (let j = 0; j < O2.length; j++) { if (j === i) continue; const p = O2[j]; for (const k of [0, 2]) { if (Math.abs(p[k] - x) > .06 || Math.abs(p[k + 1] - z) > .06) continue; const m = Math.hypot(p[2] - p[0], p[3] - p[1]) || 1, c = ((p[2 - k] - p[k]) * dx + (p[3 - k] - p[k + 1]) * dz) / m * g; if (c > .6 && c < .99999) ext = Math.max(ext, q[4] * Math.sqrt((1 - c) / (1 + c)) + .03); } } if (ext) { const o = out[i]; o[g > 0 ? 2 : 0] += dx * g * ext; o[g > 0 ? 3 : 1] += dz * g * ext; } } });
  for (const q of wells()) out.push(q.box); return out;
}
// Where nothing may be set down on the land: open cuts, and decks so low that a lamp would come up through them. By tile, [x0, z0, x1, z1, half width, height of the deck above the land]
let low = null;
export function lowDecks(id) {
  if (!low) { low = new Map(); const a = [0, 0, 0, 0], b = [0, 0, 0, 0]; for (const e of W.decks) { if (e.c > 13) continue; const O = openCut(e), m = e.Y.length - 1, F = (O.length - 1) / m, hw = e.held ? e.w / 2 : deckHalf(e) + .3; for (let j = 0; j < m; j++) { along(e, e.L * j / m, a); along(e, e.L * (j + 1) / m, b); const h = Math.min(e.Y[j] - W.h(a[0], a[1]), e.Y[j + 1] - W.h(b[0], b[1])); if (e.un ? !O.subarray(j * F, (j + 1) * F + 1).includes(1) : h > 2.6) continue; const q = [a[0], a[1], b[0], b[1], hw, h], T = new Set(); for (const [x, z] of [[a[0] - hw, a[1] - hw], [a[0] + hw, a[1] - hw], [a[0] - hw, a[1] + hw], [a[0] + hw, a[1] + hw], [b[0] - hw, b[1] - hw], [b[0] + hw, b[1] - hw], [b[0] - hw, b[1] + hw], [b[0] + hw, b[1] + hw]]) T.add(tileOf(x, z)); for (const t of T) (low.get(t) || low.set(t, []).get(t)).push(q); } }
    for (const w of wells()) { const q = [...w.box.slice(0, 4), w.box[4] + .5, -3], T = new Set([tileOf(q[0], q[1]), tileOf(q[2], q[3])]); for (const t of T) (low.get(t) || low.set(t, []).get(t)).push(q); } }
  return low.get(id) || [];
}
// Stairs down to the passages for walkers under wide streets: { x, z (first step), dx, dz (way down), y, n steps, box }. Passages through houses have none
let well = null; const FLIGHT = 5.4, WELL = 6.9, WELLW = 1.35;
export function wells() {
  if (well) return well; well = []; const N = new Map(), seen = new Set(), o = [0, 0, 0, 0], tu = W.edges.filter(e => e.tu && (e.c === 9 || e.c === 10 || e.c === 11 || e.c === 14)); for (const e of tu) for (const n of [e.a, e.b]) (N.get(n) || N.set(n, []).get(n)).push(e);
  const road = (x, z, m) => nearest(x, z, 24, e => !e.tu && !e.un && e.c < 9 && m > -9), clear = (x, z, m) => { const r = road(x, z, 0); return !r || r.d > r.e.w / 2 + m; }, house = (x, z) => { const t = tileOf(x, z), B = W.b; for (let i = W.bFirst[t]; i < W.bFirst[t + 1]; i++) { if (B.kind[i] === 8 || B.mh[i] > 3) continue; const c = Math.cos(B.a[i]), s = Math.sin(B.a[i]), u = x - B.x[i], v = z - B.z[i]; if (Math.abs(u * c + v * s) < B.w[i] / 2 + 1.7 && Math.abs(v * c - u * s) < B.d[i] / 2 + 1.7) return true; } return false; };
  const deck = (x, z) => { for (const e of W.tileEdges[tileOf(x, z)] || []) { if (!e.br || e.c > 13) continue; for (let j = 1; j < e.k; j++) { const ax = e.P[2 * j - 2], az = e.P[2 * j - 1], dx = e.P[2 * j] - ax, dz = e.P[2 * j + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < deckHalf(e) + .7) return true; } } return false; };
  const fits = (x, z, dx, dz) => { for (let s = -.6; s <= WELL + .3; s += 1.1) for (const u of [-WELLW - .2, 0, WELLW + .2]) { const a = x + dx * s - dz * u, b = z + dz * s + dx * u; if (!clear(a, b, .45) || house(a, b) || deck(a, b)) return false; } if (Math.abs(W.h(x, z) - W.h(x + dx * WELL, z + dz * WELL)) > 1.3) return false; return !well.some(q => Math.hypot(q.x + q.dx * 3.4 - x - dx * 3.4, q.z + q.dz * 3.4 - z - dz * 3.4) < 8.5); };
  for (const e0 of tu) { if (seen.has(e0)) continue; const C = [], go = [e0]; seen.add(e0); while (go.length) { const e = go.pop(); C.push(e); for (const n of [e.a, e.b]) for (const q of N.get(n)) if (!seen.has(q)) { seen.add(q); go.push(q); } }
    let under = false; if (C.some(e => e.L > 140) || W.city.points.subway_station.some(p => C.some(e => Math.hypot(p[0] - e.P[0], p[1] - e.P[1]) < 80))) continue; /* a real tunnel, on the level; the metro builds its own (metro.js) */ for (const e of C) { for (let s = 0; s <= e.L && !under; s += 2) { along(e, s, o); const r = nearest(o[0], o[1], 14, q => !q.tu && !q.br && q.c < 7); if (r && r.d < r.e.w * .3 && !house(o[0], o[1])) under = true; } } if (!under) continue; let made = 0;
    for (const e of C) for (const [n, end] of [[e.a, 0], [e.b, 1]]) { if (!W.nodeEdges[n].length || made > 7 || !W.nodeEdges[n].some(q => q.c > 8)) continue; along(e, end ? e.L : 0, o); const x = o[0], z = o[1], g = end ? -1 : 1, vx = o[2] * g, vz = o[3] * g; let w = null;
      if (fits(x, z, vx, vz)) w = [x, z, vx, vz]; else { const r = nearest(x, z, 30, q => !q.tu && !q.un && q.c < 9); /* no room before the kerb: the stairs lie along the street */ if (r) for (const off of [0, .8, 1.6, 2.6]) for (const k of [1, -1]) { if (w) break; const l = Math.max(r.d, r.e.w / 2 + WELLW + .7) + off, px = -r.dz * r.side, pz = r.dx * r.side, X = r.x + px * l - r.dx * k * WELL, Z = r.z + pz * l - r.dz * k * WELL; if (fits(X, Z, r.dx * k, r.dz * k)) w = [X, Z, r.dx * k, r.dz * k]; } }
      if (!w) continue; const y = W.h(w[0], w[1]); made++; well.push({ x: w[0], z: w[1], dx: w[2], dz: w[3], y, n: 18, flight: FLIGHT, len: WELL, hw: WELLW, box: [w[0], w[1], w[0] + w[2] * WELL, w[1] + w[3] * WELL, WELLW + .08] }); } }
  return well;
}
// Is this point of the land under such a deck or in a cut? walk: someone on foot, whom a deck just above the ground does not hinder
export function taken(x, z, m = 0, walk = false) { for (const q of lowDecks(tileOf(x, z))) { if (walk && q[5] > -.35 && q[5] < .3) continue; const dx = q[2] - q[0], dz = q[3] - q[1], t = Math.min(1, Math.max(0, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) < q[4] + m) return true; } return false; }
const isOpen = (e, s) => { const o = openCut(e), m = o.length - 1; return o[Math.min(m, Math.max(0, Math.round(s / (e.L || 1) * m)))]; };
// Point at distance s along an edge: [x, z, dx, dz]
export function along(e, s, out) {
  const { S, P, k } = e; let j = 1; while (j < k - 1 && S[j] < s) j++;
  const l = S[j] - S[j - 1] || 1, t = Math.min(1, Math.max(0, (s - S[j - 1]) / l)), x = P[2 * j - 2], z = P[2 * j - 1], dx = P[2 * j] - x, dz = P[2 * j + 1] - z;
  out[0] = x + dx * t; out[1] = z + dz * t; out[2] = dx / l; out[3] = dz / l; return out;
}
export const edgeY = (e, s, x, z) => e.br ? deckY(e, s) : W.h(x, z);
export const deckY = (e, s) => { const Y = e.Y; if (!Y) return (e.h0 || 0) + ((e.h1 || 0) - (e.h0 || 0)) * Math.min(1, Math.max(0, s / (e.L || 1))); /* a deck some landmark laid by itself, flat from end to end */ const m = Y.length - 1, t = e.L ? Math.min(m, Math.max(0, s / e.L * m)) : 0, j = Math.min(m - 1, t | 0); return Y[j] + (Y[j + 1] - Y[j]) * (t - j); };
export const deckCap = () => true; // bridges.js rounds the ends of every deck
export const deckHalf = e => e.w / 2 + (e.sd ?? (e.un ? .9 : e.c < 6 ? 2 : .3)); // half of what can be ridden on

function buildings(buf) {
  const v = new DataView(buf), n = v.getInt32(0, true); W.TX = v.getInt32(4, true); W.TZ = v.getInt32(8, true); const nt = W.TX * W.TZ;
  const cnt = new Uint16Array(buf.slice(16, 16 + nt * 2)), first = W.bFirst = new Uint32Array(nt + 1); for (let i = 0; i < nt; i++) first[i + 1] = first[i] + cnt[i];
  const B = W.b = { n, x: new Float32Array(n), z: new Float32Array(n), w: new Float32Array(n), d: new Float32Array(n), a: new Float32Array(n), h: new Float32Array(n), mh: new Float32Array(n), kind: new Uint8Array(n), nv: new Uint8Array(n), seed: new Uint16Array(n), fill: new Float32Array(n), col: new Int32Array(n), roof: new Int32Array(n), vo: new Uint32Array(n), y: new Float32Array(n) };
  let o = 16 + nt * 2, vo = 0;
  for (let i = 0; i < n; i++, o += 34) {
    B.x[i] = v.getInt32(o, true) / 10; B.z[i] = v.getInt32(o + 4, true) / 10; B.w[i] = v.getUint16(o + 8, true) / 10; B.d[i] = v.getUint16(o + 10, true) / 10; B.a[i] = v.getInt16(o + 12, true) / 10000;
    B.h[i] = v.getUint16(o + 14, true) / 10; B.mh[i] = v.getUint16(o + 16, true) / 10; B.kind[i] = v.getUint8(o + 18); B.nv[i] = v.getUint8(o + 19); B.seed[i] = v.getUint16(o + 20, true); B.fill[i] = v.getUint8(o + 22) / 200;
    B.col[i] = v.getInt32(o + 24, true); B.roof[i] = v.getInt32(o + 28, true); B.vo[i] = vo; vo += B.nv[i] * 2; B.y[i] = W.h(B.x[i], B.z[i]);
  }
  // West of the Heroes' Square nothing is old town: Vake's bigger houses are Stalin-era fronts or blocks, the small ones private houses; big flats taken for private houses are blocks
  for (let i = 0; i < n; i++) if (B.x[i] < -2450 && B.mh[i] < .5) { const h = B.h[i], k = B.kind[i]; if (k === 1) B.kind[i] = h < 9 ? 0 : h < 22 && B.seed[i] % 5 < 3 ? 2 : 3; else if (k === 0 && (h > 9 && B.w[i] * B.d[i] > 90 || h > 10.4)) B.kind[i] = 3; }
  W.bv = new Int16Array(buf.slice(o, o + vo * 2));
  // outline in world metres
  W.outline = i => { const m = B.nv[i], P = new Array(m), q = B.vo[i]; for (let j = 0; j < m; j++) P[j] = [B.x[i] + W.bv[q + 2 * j] / 20, B.z[i] + W.bv[q + 2 * j + 1] / 20]; return P; };
}

function ground(buf) {
  const v = new DataView(buf), n = v.getInt32(0, true); let o = 4; const G = W.ground = [];
  for (let i = 0; i < n; i++) { const g = { k: v.getUint8(o), r: [] }, m = v.getUint8(o + 1); o += 2; for (let j = 0; j < m; j++, o += 2) g.r.push(v.getUint16(o, true)); G.push(g); }
  for (const g of G) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; g.r = g.r.map(m => { const P = new Float32Array(m * 2); for (let j = 0; j < m; j++, o += 8) { const x = P[2 * j] = v.getInt32(o, true) / 5, z = P[2 * j + 1] = v.getInt32(o + 4, true) / 5; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); } return P; }); g.box = [a, b, c, d]; }
}

function trees(buf) {
  const n = new Int32Array(buf, 0, 1)[0], nt = W.TX * W.TZ, b = new Uint8Array(buf); let o = 4; const cnt = new Uint16Array(buf.slice(o, o + nt * 2)); o += nt * 2;
  const F = W.tFirst = new Uint32Array(nt + 1); for (let i = 0; i < nt; i++) F[i + 1] = F[i] + cnt[i];
  const x = new Uint16Array(buf.slice(o, o + n * 2)); o += n * 2; const z = new Uint16Array(buf.slice(o, o + n * 2)); o += n * 2;
  const X = new Float32Array(n), Z = new Float32Array(n), { X0, Z0 } = W; for (let i = 0; i < n; i++) { X[i] = x[i] / 2 + X0; Z[i] = z[i] / 2 + Z0; } W.t = { n, x: X, z: Z, k: b.slice(o, o + n) };
}

// Which edges and ground shapes touch each tile
export function index() {
  const nt = W.TX * W.TZ, E = W.tileEdges = Array.from({ length: nt }, () => []), G = W.tileGround = Array.from({ length: nt }, () => []);
  const put = (L, v, a, b, c, d) => { const i0 = Math.max(0, Math.floor((a - W.X0) / TS)), i1 = Math.min(W.TX - 1, Math.floor((c - W.X0) / TS)), j0 = Math.max(0, Math.floor((b - W.Z0) / TS)), j1 = Math.min(W.TZ - 1, Math.floor((d - W.Z0) / TS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) L[j * W.TX + i].push(v); };
  for (const e of W.edges) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let j = 0; j < e.k; j++) { const x = e.P[2 * j], z = e.P[2 * j + 1]; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); } const m = e.w / 2 + 5; put(E, e, a - m, b - m, c + m, d + m); }
  for (const g of W.ground) put(G, g, ...g.box);
  W.sig = new Map(); for (const [x, z] of W.city.points.traffic_signals) { const t = tileOf(x, z); (W.sig.get(t) || W.sig.set(t, []).get(t)).push([x, z]); }
  lakes(); sink(); fill(); strand(W.water); grade(W); { const B = W.b; for (let i = 0; i < B.n; i++) B.y[i] = W.h(B.x[i], B.z[i]); } clearing(); gardens(); docks(); stand(W); beds(W, TS, deckY, deckHalf);
}
// Nearest street to a point: { e, s, d, side }
export function nearest(x, z, max = 60, ok = e => !e.tu && e.c < 14) { // asked some hundred thousand times while the city starts: squares, no roots, until the end
  let be = null, bj = 0, bt = 0, bd = max * max; const i0 = Math.floor((x - max - W.X0) / TS), i1 = Math.floor((x + max - W.X0) / TS), j0 = Math.floor((z - max - W.Z0) / TS), j1 = Math.floor((z + max - W.Z0) / TS);
  for (let tj = j0; tj <= j1; tj++) for (let ti = i0; ti <= i1; ti++) {
    if (ti < 0 || tj < 0 || ti >= W.TX || tj >= W.TZ) continue;
    for (const e of W.tileEdges[tj * W.TX + ti]) {
      if (!ok(e) || e.un && !W.deep) continue; const { P, k } = e;
      for (let j = 1; j < k; j++) {
        const ax = P[2 * j - 2], az = P[2 * j - 1], dx = P[2 * j] - ax, dz = P[2 * j + 1] - az, l = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / l; t = t > 0 ? t < 1 ? t : 1 : 0; const qx = x - ax - dx * t, qz = z - az - dz * t, d = qx * qx + qz * qz;
        if (d < bd) { bd = d; be = e; bj = j; bt = t; }
      }
    }
  }
  if (!be) return null; const { P, S } = be, ax = P[2 * bj - 2], az = P[2 * bj - 1], dx = P[2 * bj] - ax, dz = P[2 * bj + 1] - az, L = Math.sqrt(dx * dx + dz * dz || 1), qx = x - ax - dx * bt, qz = z - az - dz * bt; return { e: be, s: S[bj - 1] + bt * L, d: Math.hypot(qx, qz), x: ax + dx * bt, z: az + dz * bt, dx: dx / L, dz: dz / L, side: Math.sign(-dz * qx + dx * qz) || 1 };
}
// The heights know nothing of the lakes: a shore could lie a metre under the water or stand out of it. Bring the bed below the surface and the land beside it a hand above
function lakes() {
  const { H, NX, NZ, X0, Z0, C } = W, R = 26, near = new Map(); W.shored = 0;
  for (const w of W.water || []) {
    if (w.r) continue; const y = w.p[0][0][2]; let ar = 0, lo = 1e9, hi = -1e9; const r0 = w.p[0]; for (let i = 0; i < r0.length; i++) { const a = r0[i], b = r0[(i + 1) % r0.length]; ar += a[0] * b[1] - b[0] * a[1]; lo = Math.min(lo, a[1]); hi = Math.max(hi, a[1]); } if (Math.abs(ar) < 7000) continue; near.clear();
    for (const r of w.p) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1; for (let j = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R - Z0) / C)); j <= Math.min(NZ - 1, (Math.max(a[1], b[1]) + R - Z0) / C); j++) for (let q = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R - X0) / C)); q <= Math.min(NX - 1, (Math.max(a[0], b[0]) + R - X0) / C); q++) { const x = X0 + q * C, z = Z0 + j * C, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), k = j * NX + q; if (d < R && d < (near.get(k) ?? 1e9)) near.set(k, d); } }
    const wet = new Set(); for (let j = Math.max(0, Math.ceil((lo - Z0) / C)); j <= Math.min(NZ - 1, (hi - Z0) / C); j++) { const z = Z0 + j * C, X = []; for (const r of w.p) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z) X.push(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let q = Math.max(0, Math.ceil((X[i] - X0) / C)); q <= Math.min(NX - 1, (X[i + 1] - X0) / C); q++) { const k = j * NX + q, d = near.get(k) ?? R; wet.add(k); H[k] = d < 14 ? y + .04 - .12 * d : Math.min(H[k], y - 1.6); } }
    for (const [k, d] of near) { if (wet.has(k)) continue; const f = Math.max(0, d / R * 2 - 1), s = f * f * (3 - 2 * f), low = y + .04 + d * .08, top = y + .04 + d * .24, h = H[k]; H[k] = h < low ? low + (h - low) * s : h > top ? top + (h - top) * s : h; W.shored++; }
  }
}
// Land that still sticks out through a deck goes down below it, but not where an ordinary street lies on that land
function sink() {
  const o = [0, 0, 0, 0], { H, NX, X0, Z0, C } = W, held = new Map(), plain = k => { let v = held.get(k); if (v !== undefined) return v; const x = X0 + k % NX * C, z = Z0 + (k / NX | 0) * C, L = W.tileEdges[tileOf(x, z)]; v = false; if (L) for (const e of L) { if (e.br || e.tu || e.c > 13) continue; for (let j = 1; j < e.k && !v; j++) { const ax = e.P[2 * j - 2], az = e.P[2 * j - 1], dx = e.P[2 * j] - ax, dz = e.P[2 * j + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < e.w / 2 + 8) v = true; } if (v) break; } held.set(k, v); return v; };
  let n = 0; for (let turn = 0; turn < 2; turn++) for (const e of W.decks) { if (e.un || e.c > 8) continue; const m = Math.ceil(e.L / 2), hw = e.w / 2 + (e.c < 6 ? 2 : .3); for (let i = 0; i <= m; i++) { const s = e.L * i / m, y = deckY(e, s) - .14; along(e, s, o); for (let q = -3; q <= 3; q++) { const x = o[0] - o[3] * hw * q / 3, z = o[1] + o[2] * hw * q / 3, d = W.h(x, z) - y; if (d <= 0 || d > 6) continue; const u = (x - X0) / C, v = (z - Z0) / C, a = u | 0, b = v | 0, k = b * NX + a, tri = u - a + v - b < 1 ? [k, k + 1, k + NX] : [k + NX + 1, k + 1, k + NX]; for (const c of tri) if (H[c] > y && !plain(c)) { H[c] = Math.max(y - .05, H[c] - d * 1.6); n++; } } } }
  W.sunk = n;
}
// Beside the approaches of an underpass the land comes up to the edge of the road where it lay up to two metres lower: no road on stilts before a tunnel
function fill() {
  const o = [0, 0, 0, 0], { H, NX, NZ, X0, Z0, C } = W, up = new Map();
  for (const e of W.decks) { if (!e.un || e.c > 13) continue; const m = Math.ceil(e.L / 4) || 1, hw = deckHalf(e), R = hw + 20; for (let i = 0; i <= m; i++) { along(e, e.L * i / m, o); const y = deckY(e, e.L * i / m) - .06, gap = y - W.h(o[0], o[1]); if (gap < .1 || gap > 2.2) continue; for (let b = Math.max(0, Math.ceil((o[1] - R - Z0) / C)); b <= Math.min(NZ - 1, (o[1] + R - Z0) / C); b++) for (let a = Math.max(0, Math.ceil((o[0] - R - X0) / C)); a <= Math.min(NX - 1, (o[0] + R - X0) / C); a++) { const k = b * NX + a, d = Math.hypot(X0 + a * C - o[0], Z0 + b * C - o[1]) - hw, g = y - H[k]; if (g <= 0 || g > 2.6 || d > 20) continue; const t = d < 10 ? 1 : 1 - (d - 10) / 10, v = g * t * t * (3 - 2 * t); if (v > (up.get(k) || 0)) up.set(k, v); } } }
  for (const [k, v] of up) { if (W.riverSD?.(X0 + k % NX * C, Z0 + (k / NX | 0) * C) < 3) continue; H[k] += v; } W.filled = up.size;
}
// Ramps and open cuts push away the trees and the few houses the map has in their way
function clearing() {
  const t = W.t, B = W.b, o = [0, 0, 0, 0], gone = new Uint8Array(t.n), nt = W.TX * W.TZ; let houses = 0;
  for (const e of W.decks) {
    if (e.c === 15 || !e.ramp && !e.un && e.c > 8) continue; const hw = deckHalf(e) + 1.2, n = Math.ceil(e.L / 4) || 1;
    for (let i = 0; i <= n; i++) {
      const s = e.L * i / n; along(e, s, o); const y = deckY(e, s), T = tileOf(o[0], o[1]); if (!(T >= 0 && T < nt)) continue; if (e.un && !isOpen(e, s)) continue;
      for (const q of [T, tileOf(o[0] - hw - 5, o[1]), tileOf(o[0] + hw + 5, o[1]), tileOf(o[0], o[1] - hw - 5), tileOf(o[0], o[1] + hw + 5)]) { if (!(q >= 0 && q < nt)) continue;
        for (let k = W.tFirst[q], r = (hw + 1.6) ** 2; k < W.tFirst[q + 1]; k++) { const a = t.x[k] - o[0], b = t.z[k] - o[1]; if (a * a + b * b < r) gone[k] = 1; }
        for (let k = W.bFirst[q]; k < W.bFirst[q + 1]; k++) { if (B.kind[k] === 8) continue; const ux = o[0] - B.x[k], uz = o[1] - B.z[k]; if (Math.abs(ux) + Math.abs(uz) > B.w[k] + B.d[k] + e.w) continue; const a = B.a[k], c = Math.cos(a), d = Math.sin(a); if (Math.abs(ux * c + uz * d) < B.w[k] / 2 + e.w * .3 && Math.abs(uz * c - ux * d) < B.d[k] / 2 + e.w * .3 && B.fill[k] > .5 && y < B.y[k] + B.h[k] && B.w[k] * B.d[k] < 900) { B.kind[k] = 8; houses++; } } }
    }
  }
  const F = new Uint32Array(nt + 1), x = new Float32Array(t.n), z = new Float32Array(t.n), K = new Uint8Array(t.n), { x: tx, z: tz, k: tk } = t; let n = 0; for (let i = 0; i < nt; i++) { for (let k = W.tFirst[i], e = W.tFirst[i + 1]; k < e; k++) if (!gone[k]) { x[n] = tx[k]; z[n] = tz[k]; K[n++] = tk[k]; } F[i + 1] = n; }
  W.cleared = { trees: t.n - n, houses }; W.tFirst = F; W.t = { n, x: x.slice(0, n), z: z.slice(0, n), k: K.slice(0, n) };
}
// What is under a wheel at height y: the land, a bridge deck, or the floor of an underpass
// (decks that landmarks lay themselves have no nodes: they end where they end)
const goes = (e, end) => { const c = e.goes ||= [0, 1].map(k => (W.nodeEdges[k ? e.b : e.a] || []).some(q => q !== e && q.br && q.c < 14 && !q.un === !e.un)); return c[end]; };
const cq = new Float64Array(24), ci = new Float64Array(24), ce = new Array(24), cc = new Uint8Array(24);
export function floor(x, z, y) {
  const land = W.h(x, z), t = W.tileEdges[tileOf(x, z)]; let solid = true, n = 0; if (!t) return { h: land, on: null };
  for (const e of t) {
    if (!e.br || e.c >= 14 && !e.ramp) continue; const { P, S, k } = e, hw = deckHalf(e); let nd = hw, s = -1, cap = 0;
    for (let j = 1; j < k; j++) {
      const ax = P[2 * j - 2], az = P[2 * j - 1], dx = P[2 * j] - ax, dz = P[2 * j + 1] - az, l = Math.hypot(dx, dz) || 1, t = ((x - ax) * dx + (z - az) * dz) / l;
      const past = t < 0 ? -t : t > l ? t - l : 0; const end = past > .6 && (t < 0 ? j < 2 : j === k - 1); if (past > hw || end && !goes(e, t < 0 ? 0 : 1)) continue; // round the outside of a bend
      const c = Math.hypot((x - ax) * dz - (z - az) * dx, past > .6 ? past * l : 0) / l; if (c < nd) { nd = c; cap = end ? 1 : 0; s = S[j - 1] + Math.min(l, Math.max(0, t)); } // in a tight bend: the nearest piece of it
    }
    if (s < 0) continue; const q = deckY(e, s); if (q < land) { if (isOpen(e, s) || e.un && y < land - 2.4) solid = false; else if (e.un) continue; } // the ground is open here, or the rider is already below it
    if (n < 24) { let i = n++; for (; i && cq[i - 1] > q; i--) { cq[i] = cq[i - 1]; ci[i] = ci[i - 1]; ce[i] = ce[i - 1]; cc[i] = cc[i - 1]; } cc[i] = cap; cq[i] = q; ci[i] = e.top ? 1e3 : hw - nd; /* a ramp built on a floor always counts */ ce[i] = e; } // sorted, lowest first
  }
  // the highest thing below the wheel, or else the lowest above it. Onto a deck a little higher than what is beside it the wheel climbs over the first metres from its edge; where two overlap, the one whose middle is nearer wins
  let h = solid && land < y ? land : -1e9, on = null, over = 1e9, eo = null, cb = 0;
  for (let i = 0; i < n; i++) { const q = cq[i]; if (cc[i]) { let held = 0; for (let j = 0; j < n; j++) if (!cc[j] && Math.abs(cq[j] - q) < 1.5) held = 1; if (held) continue; } const g = q - h, v = g > 0 && g < .9 ? q - Math.max(0, g - .02 - Math.max(0, ci[i] - cb) * .3) * (y - .4 < h + g / 2 ? 1 : Math.min(1, 1.8 - 2 * g)) : q; if (v < y) { if (v > h - .02) { h = v; on = ce[i]; cb = ci[i]; } } else if (q < over) { over = q; eo = ce[i]; } }
  if (eo && over < y + .55 && h < y - 1.6) return { h: over, on: eo }; // rather a bump than a fall
  if (on && on.c < 6 && !on.un && cb < 2) { let i = 0; while (i < n && (ce[i] === on || Math.abs(cq[i] - h) > .5)) i++; if (i === n) h += Math.min(.15, (2 - cb) * .6); } // its pavement
  if (h > -1e8) return { h, on }; if (eo && (!solid || over < land && over < y + 1.3)) return { h: over, on: eo }; return { h: land, on: null };
}
export const rand = s => { let a = s >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// The map has no fruit trees in people's gardens: one or two beside the private houses of Vake, Saburtalo, Nutsubidze, Lisi and Bagebi. Kind 4
function gardens() {
  const t = W.t, B = W.b, nt = W.TX * W.TZ, F = new Uint32Array(nt + 1), x = new Float32Array(t.n + 2 * B.n), z = new Float32Array(t.n + 2 * B.n), K = new Uint8Array(t.n + 2 * B.n), ok = e => !e.tu && e.c < 15, x1 = Math.ceil((-2450 - W.X0) / TS), { x: bx, z: bz, w: bw, d: bd, a: ba, kind: bk } = B;
  let n = 0; for (let q = 0; q < nt; q++) {
    { const a = W.tFirst[q], b = W.tFirst[q + 1]; if (b > a) { x.set(t.x.subarray(a, b), n); z.set(t.z.subarray(a, b), n); K.set(t.k.subarray(a, b), n); n += b - a; } }
    { const west = q % W.TX < x1, r = rand(q * 13 + 5), a0 = W.bFirst[q], a1 = W.bFirst[q + 1], f0 = F[q];
      for (let b = a0; b < a1; b++) { if (B.kind[b] !== 0 || B.mh[b] > .5) continue; const c = Math.cos(B.a[b]), s = Math.sin(B.a[b]);
        for (let m = west ? 0 : 1; m < 2; m++) { if (r() < (west ? .35 : .5)) continue; const sd = r() * 4 | 0, o = 3 + r() * 4, k = r() - .5, u = sd < 2 ? (sd ? 1 : -1) * (B.w[b] / 2 + o) : k * B.w[b], v = sd < 2 ? k * B.d[b] : (sd > 2 ? 1 : -1) * (B.d[b] / 2 + o), X = B.x[b] + c * u - s * v, Z = B.z[b] + s * u + c * v; if (tileOf(X, Z) !== q) continue; let free = true;
          for (let j = a0; j < a1 && free; j++) { const dx = X - bx[j], dz = Z - bz[j]; if (bk[j] === 8) { if (dx * dx + dz * dz < 625) free = false; continue; } if (Math.abs(dx) + Math.abs(dz) > bw[j] + bd[j] + 6) continue; const g = Math.cos(ba[j]), h = Math.sin(ba[j]); if (Math.abs(dx * g + dz * h) < bw[j] / 2 + 2 && Math.abs(dz * g - dx * h) < bd[j] / 2 + 2) free = false; }
          for (let j = f0; j < n && free; j++) if (Math.abs(x[j] - X) < 4 && Math.abs(z[j] - Z) < 4) free = false; if (!free) continue; const m = nearest(X, Z, 12, ok); if (m && m.d < m.e.w / 2 + 2.6) continue; x[n] = X; z[n] = Z; K[n++] = 4; } } }
    F[q + 1] = n;
  }
  W.tFirst = F; W.t = { ...t, n, x: x.slice(0, n), z: z.slice(0, n), k: K.slice(0, n) };
}
// Where shared bikes wait: real cycle stands and metro exits, moved to the nearest kerb. { x, z, y, a (along the street), n (street name), real }
function docks() {
  const D = W.docks = [], src = [...W.city.points.bicycle_parking.map(p => [p[0], p[1], 1]), ...W.city.points.subway_station.map(p => [p[0], p[1], 0])];
  for (const [x, z, real] of src) {
    const n = nearest(x, z, 90, e => !e.tu && !e.br && e.c > 1 && e.c < 8 && e.L > 15); if (!n || D.some(d => Math.hypot(d.x - n.x, d.z - n.z) < 45)) continue;
    const u = n.e.w / 2 + 1.35, dx = -n.dz * n.side * u, dz = n.dx * n.side * u, px = n.x + dx, pz = n.z + dz; D.push({ x: px, z: pz, y: W.h(px, pz), a: Math.atan2(n.dx, n.dz), side: n.side, e: n.e, s: n.s, n: n.e.n, real });
  }
  // More of them where the map has shops: before flowers, books and cafes first, never nearer than a block to the next, on a free kerb with room behind
  const S = W.city.shops, near = new Map(), key = (x, z) => Math.floor(x / 30) * 4096 + Math.floor(z / 30); for (const s of S) near.set(key(s[0], s[1]), (near.get(key(s[0], s[1])) || 0) + 1);
  const L = S.map(s => { let n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) n += near.get(key(s[0] + i * 30, s[1] + j * 30)) || 0; return [s, Math.min(n, 12) + (s[2] === 10 ? 9 : s[2] === 3 ? 6 : s[2] === 14 ? 3 : 0)]; }).filter(q => q[1] > 8).sort((a, b) => b[1] - a[1]), grid = new Map(), gk = (x, z) => Math.floor(x / 130) * 4096 + Math.floor(z / 130);
  const mark = d => { const k = gk(d.x, d.z); (grid.get(k) || grid.set(k, []).get(k)).push(d); }, close = (x, z) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const d of grid.get(gk(x + i * 130, z + j * 130)) || []) if (Math.hypot(d.x - x, d.z - z) < 130) return true; return false; }; D.forEach(mark);
  const house = (x, z) => { const t = tileOf(x, z), B = W.b; for (let i = W.bFirst[t]; i < W.bFirst[t + 1]; i++) { if (B.kind[i] === 8 || B.mh[i] > 3) continue; const a = B.a[i], c = Math.cos(a), s = Math.sin(a), ux = x - B.x[i], uz = z - B.z[i]; if (Math.abs(ux * c + uz * s) < B.w[i] / 2 && Math.abs(uz * c - ux * s) < B.d[i] / 2) return true; } return false; };
  const tree = (x, z) => { const t = tileOf(x, z); for (let i = W.tFirst[t]; i < W.tFirst[t + 1]; i++) if (Math.hypot(W.t.x[i] - x, W.t.z[i] - z) < 1.5) return true; return false; }, o = [0, 0, 0, 0];
  for (const [s] of L) {
    if (close(s[0], s[1])) continue; const n0 = nearest(s[0], s[1], 24, e => !e.tu && !e.br && e.c > 1 && e.c < 8 && e.L > 34); if (!n0) continue;
    for (const go of [0, 5, -5, 10, -10]) {
      const S1 = n0.s + go, e = n0.e; if (S1 < 13 || S1 > e.L - 13) continue; along(e, S1, o); const n = { e, s: S1, x: o[0], z: o[1], dx: o[2], dz: o[3], side: n0.side };
      const at = (u, k = 0) => [n.x - n.dz * n.side * u + n.dx * k, n.z + n.dx * n.side * u + n.dz * k], u = e.w / 2 + 1.35, [px, pz] = at(u); if (close(px, pz) || W.quayAt?.(px, pz) || [-2.2, 0, 2.2].some(k => house(...at(u + 1.5, k)) || tree(...at(u, k)))) continue; if (Math.abs(W.h(px + n.dx * 3, pz + n.dz * 3) - W.h(px - n.dx * 3, pz - n.dz * 3)) > .55) continue;
      const d = { x: px, z: pz, y: W.h(px, pz), a: Math.atan2(n.dx, n.dz), side: n.side, e, s: n.s, n: e.n, real: 0 }; D.push(d); mark(d); break;
    }
  }
}
