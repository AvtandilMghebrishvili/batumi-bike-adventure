/* The Radisson Blu beside Theatre Square, shaped after photographs its guests and the press took (only looked at): a slab of glass folded like paper, broad at the
   foot and narrow above, white fins that shine at night in steps round the corners, a glass roof on slanting posts over the entrance, and behind it a low glass
   house with a wooden terrace, a pool, sunshades and planters on top. Plan from the open map: the tower is the 47 m side towards the car park; 73 m published. */
import * as T from '../../lib/three.module.js';
import { Shape, solidMat, glassMat, stone } from './peace.js';
import { shared } from '../sky.js';
import { House } from './real.js';
export const ids = ['radisson'], clear = [[41.63769, 41.65365, 14]];
const lerp = (a, b, t) => a + (b - a) * t, rnd = (i, j, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const at = (E, t) => { let k = 0; while (k < E.length - 2 && t > E[k + 1][0]) k++; return lerp(E[k][1], E[k + 1][1], (t - E[k][0]) / (E[k + 1][0] - E[k][0])); };
// u runs along the front, v from the front to the back; metres. Every corner has its own creases: [height 0-1, metres moved] along u and v
const L = (u, v) => [31 - .795 * u - .607 * v, 7.4 - .607 * u + .795 * v], H = 73, N = 19, DECK = 15.4;
const CORNER = [[0, 0, [[0, 0], [.68, 6.4], [1, 8.3]], [[0, 0], [.30, 3.1], [.62, 4.2], [1, 4.4]]], [47.3, 0, [[0, 0], [.2, -3.6], [.45, -6], [.68, -8], [1, -8]], [[0, 0], [.36, 3], [.7, 4.6], [1, 4.4]]], [54.5, 15.5, [[0, 0], [.37, -3], [.64, -8], [1, -8.5]], [[0, 0], [.36, -.5], [.63, -3.8], [1, -3.7]]], [7.2, 15.5, [[0, 0], [.4, 3], [.7, 7], [1, 8]], [[0, 0], [.39, -.5], [.67, -3.6], [1, -3.7]]]];
const BAYS = [30, 10, 30, 10];
// which fins shine, counted from the corner a side begins at and from the one it ends at: [from, to] of the height
const LEDS = [[[[0, 1], [.21, 1], [.26, 1], [.36, 1], [.42, 1], [.63, 1]], [[0, 1], [0, 1], [0, 1], [0, 1], [0, .9], [0, .64], [0, .62], [0, .58], [0, .32], [0, .27]]], [[[0, 1], [0, 1], [0, .74], [0, .58]], [[0, 1], [.1, .8]]], [[[0, 1], [.3, .84], [.4, .7]], [[0, 1], [.26, 1], [.42, .9]]], [[[0, 1], [.1, .8]], [[0, 1], [0, 1], [.1, 1], [.1, .7]]]];
const shines = (i, k, n, t) => { for (const r of [LEDS[i][0][k], LEDS[i][1][n - k]]) if (r && t >= r[0] - .01 && t < r[1] - .01) return true; return false; };
const YARD = [[54.3, 10.3], [60.3, 23.5], [18.1, 42.9], [2.8, 11.5]], POOL = [[42.4, 23.1], [38.3, 24.2], [33.8, 24.5], [30, 22.6], [26.5, 20.6], [24.9, 21.2], [19.6, 25.2], [19.4, 26.7], [20.4, 30.7], [31.5, 33.4], [41.2, 30], [44.4, 27.8], [44, 25.6]].reverse();
const MET = [-1, .45, .2, 0], WOOD = [-1, .75, 0, 0], FIN = [.78, .79, .78];

function tower(b) {
  const s = b.s, C = (i, t) => { const [u, v, U, V] = CORNER[i % 4]; return [u + at(U, t), v + at(V, t)]; };
  const P = (i, w, j, o = 0) => { const t = j / N, a = C(i, t), c = C(i + 1, t), du = c[0] - a[0], dv = c[1] - a[1], l = Math.hypot(du, dv), [x, z] = L(lerp(a[0], c[0], w) + dv / l * o, lerp(a[1], c[1], w) - du / l * o); return b.at(x, j ? t * H : -.6, z); };
  for (let i = 0; i < 4; i++) {
    const n = BAYS[i], j0 = i === 2 ? 4 : 0;
    for (let j = j0; j < N; j++) for (let k = 0; k < n; k++) {
      const r = rnd(k >> 1, j, i), run = rnd(k / 4 | 0, j, i + 9), q = lerp(.9, 1.1, r), lobby = j < 2, band = j === 4;
      if (lobby) { const l = lerp(.5, 1.25, rnd(k, j, i + 40)) * (j ? .8 : 1.1); s.as([.085 * l, .056 * l, .024 * l], [-1, .08, .4, 2.6]); } else if (j === 3 && i === 0 && k > 8 || j === N - 2 && k < 14 && run > .4) s.as([.22 * q, .165 * q, .085 * q], [-1, .1, .35, 1.5]); else if (run > .74 && r > .3) s.as(r > .55 ? [.225 * q, .185 * q, .125 * q] : [.24 * q, .24 * q, .22 * q], [-1, .12, .35, r > .55 ? 1 : 0]); // curtains, and light behind some of them
      else s.as(band ? [.045, .085, .14] : [(.12 + .05 * r), (.20 + .06 * r), (.26 + .07 * r)], [-1, .07, .45, 0]); s.quad(P(i, k / n, j), P(i, (k + 1) / n, j), P(i, (k + 1) / n, j + 1), P(i, k / n, j + 1));
      if (!lobby) s.piece(.5, () => { s.as([.30, .37, .39], [-1, .2, .3, 0]); const a = P(i, k / n, j + 1, .03), c = P(i, (k + 1) / n, j + 1, .03), a0 = P(i, k / n, j, .03), c0 = P(i, (k + 1) / n, j, .03), m = (p, q) => [lerp(p[0], q[0], .2), lerp(p[1], q[1], .2), lerp(p[2], q[2], .2)]; s.quad(m(a, a0), m(c, c0), c, a); }); // the pale strip before each floor
    }
    for (let k = 0; k <= n; k++) for (let j = j0; j < N; j++) { const e = k === 0 || k === n, on = shines(i, k, n, (j + .5) / N), A = P(i, k / n, j, .16), B = P(i, k / n, j + 1, .16), o = P(i, k / n, j, 1.16), up = [o[0] - A[0], 0, o[2] - A[2]]; s.as(FIN, [-1, .6, .05, 0]); s.bar(A, B, e ? .32 : .14, e ? .28 : .22, up); if (on) { s.as([.86, .93, 1], [-1, .5, 0, 2.6]); s.piece(9, () => s.bar(P(i, k / n, j, .32), P(i, k / n, j + 1, .32), e ? .3 : .19, .06, up)); /* never left out for being thin: at night it is what one sees from afar */ } }
    s.as([.62, .65, .66], MET); for (let j = Math.max(1, j0); j <= N; j++) for (let q = 0; q < 4; q++) s.bar(P(i, q / 4, j, .08), P(i, (q + 1) / 4, j, .08), j === N ? .5 : .12, .14);
  }
  s.as([.20, .21, .22], [-1, .85, .05, 0]); const R = [0, 1, 2, 3].map(i => { const p = P(i, 0, N); return [p[0], p[1] - .7, p[2]]; }); s.quad(R[0], R[1], R[2], R[3]); s.as([.45, .47, .48], MET); { const [x, z] = L(24, 8.2); s.box(...b.at(x, H - .2, z), 8, 1.9, 3.4, -.652); }
  return P;
}
// glass on steel ribs over the entrance, a lamp at every knot
function porch(b, G) {
  const s = b.s, Q = (u, v, h) => { const [x, z] = L(u, v); return b.at(x, h, z); }, y = v => 7.9 - v * .17, V = -7.2, n = 16, u = i => lerp(3, 48.5, i / n);
  s.as([.17, .18, .19], MET); for (let i = 0; i <= n; i++) { s.bar(Q(u(i), .6, y(0)), Q(u(i), V, y(V)), .16, .34); if (i % 2 === 0) s.bar(Q(u(i), V + 2.1, -.3), Q(u(i), V + 1.6, y(V + 1.6)), .3, .3); } for (const v of [V + 1.6, V + 4.2]) s.bar(Q(u(0), v, y(v) - .28), Q(u(n), v, y(v) - .28), .22, .3);
  s.as([1, .78, .42], [-1, .5, 0, 5]); for (let i = 0; i <= n; i++) for (let k = 0; k < 5; k++) { const v = lerp(V + .2, -.6, k / 4); s.box(...Q(u(i), v, y(v) - .22), .13, .1, .13); }
  G.as([.60, .74, .80, .42]); for (let i = 0; i < n; i++) G.quad(Q(u(i), V, y(V) + .22), Q(u(i + 1), V, y(V) + .22), Q(u(i + 1), .2, y(0) + .22), Q(u(i), .2, y(0) + .22));
}
function terrace(b) {
  const s = b.s, X = YARD.map(p => L(...p)), Q = (u, v, h) => { const [x, z] = L(u, v); return b.at(x, h, z); }, own = w => Math.hypot(w.len - 51.5) < 1.5; const ROW = [0, 4.2, 8, 11.7, DECK];
  b.walls(X, (w, i) => { if (own(w)) return; const n = Math.round(w.len / 1.55); for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) { const r = rnd(k >> 1, j, i + 20), g = j === 3 && k % 9 > 5 || j === 2 && k % 14 === 3; s.as(g ? [.27, .24, .21] : r > .8 ? [.22, .18, .12] : r > .6 ? [.24, .30, .33] : [.07 + .05 * r, .12 + .08 * r, .17 + .1 * r], g ? WOOD : [-1, .08, .4, !g && r > .8 ? .9 : 0]); w.pane(k / n * w.len, (k + 1) / n * w.len, j ? ROW[j] : -.8, ROW[j + 1]); if (g) { s.as([.15, .14, .13], WOOD); for (let q = 0; q < 9; q++) w.slab(k / n * w.len + .1, (k + 1) / n * w.len - .1, ROW[j] + .3 + q * .36, ROW[j] + .4 + q * .36, 0, .08); } }
    s.as(FIN, [-1, .6, .05, 0]); for (let k = 0; k <= n; k += 2) w.slab(Math.min(w.len, k / n * w.len) - .15, Math.min(w.len, k / n * w.len) + .15, -.6, DECK + 1, -.05, .34); for (const h of ROW.slice(1)) w.slab(0, w.len, h - .11, h + .11, 0, .2); s.as([.80, .80, .77], stone('plaster', .7)); w.slab(-.1, w.len + .1, DECK, DECK + 1.05, -.22, .1); });
  // planks, one shade beside the other
  const span = v => { let a = 1e9, c = -1e9; YARD.forEach((p, i) => { const q = YARD[(i + 1) % 4]; if (p[1] > v !== q[1] > v) { const u = p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]); a = Math.min(a, u); c = Math.max(c, u); } }); return [a, c]; };
  s.as([.17, .085, .045], WOOD); b.roof(X, DECK - .25); for (let v = 11.6; v < 42.4; v += .8) { const A = span(v), B = span(v + .8), r = rnd(v * 10 | 0, 3); if (A[0] > 1e8 || B[0] > 1e8) continue; s.as([.19 + .08 * r, .088 + .04 * r, .042 + .02 * r], WOOD); s.quad(Q(A[1], v, DECK), Q(B[1], v + .8, DECK), Q(B[0], v + .8, DECK), Q(A[0], v, DECK)); }
  // the pool: dark mosaic, brimming over on the side towards the tower
  const m = POOL.reduce((a, p) => [a[0] + p[0] / POOL.length, a[1] + p[1] / POOL.length], [0, 0]), big = k => POOL.map(p => [lerp(m[0], p[0], k), lerp(m[1], p[1], k)]), O = big(1.045), Y = DECK + .42; POOL.forEach((p, i) => { const j = (i + 1) % POOL.length, q = POOL[j]; s.as([.012, .085, .12], [-1, .05, .35, 2.4]); s.tri(Q(...m, Y), Q(...p, Y), Q(...q, Y)); s.as([.02, .055, .075], [-1, .25, .3, 2]); s.quad(Q(...p, Y), Q(...O[i], Y), Q(...O[j], Y), Q(...q, Y)); s.quad(Q(...O[j], DECK - .1), Q(...O[i], DECK - .1), Q(...O[i], Y), Q(...O[j], Y)); });
  const shade = (u, v) => { s.as([.30, .19, .11], WOOD); s.box(...Q(u, v, DECK + 1.3), .08, 2.6, .08); s.as([.86, .84, .78], [-1, .9, 0, 0]); const c = Q(u, v, DECK + 3), E = [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]].map(e => Q(u + e[0], v + e[1], DECK + 2.35)); E.forEach((p, i) => { const q = E[(i + 1) % 4]; s.tri(p, q, c); s.tri(q, p, c); }); };
  const bed = (u, v, a) => { const ry = -.652 - Math.PI + a; s.as([.21, .10, .06], WOOD); s.box(...Q(u, v, DECK + .34), .68, .08, 1.9, ry); s.as([.78, .79, .80], [-1, .9, 0, 0]); s.box(...Q(u, v, DECK + .43), .6, .09, 1.75, ry); };
  const pot = (u, v, k) => { s.as([.44, .23, .10], WOOD); s.box(...Q(u, v, DECK + .4), 1.1, .8, 1.1, -.652); s.as([.05, .10, .025], [-1, .95, 0, 0]); const c = Q(u, v, DECK + .8); if (k) { s.lathe(c[0], c[1] + .3, c[2], [[.1, 0], [.85, .25], [1, .6], [.7, .95], [.62, 1.05], [.75, 1.25], [.6, 1.6], [.05, 1.85]], 9); } else for (let i = 0; i < 9; i++) { const t = i * 2.4; s.tri([c[0] + Math.cos(t + 1.57) * .07, c[1], c[2] + Math.sin(t + 1.57) * .07], [c[0] - Math.cos(t + 1.57) * .07, c[1], c[2] - Math.sin(t + 1.57) * .07], [c[0] + Math.cos(t) * .55, c[1] + .9 + .3 * (i % 3), c[2] + Math.sin(t) * .55]); } };
  for (const [u, v] of [[14, 18.4], [22, 18], [47, 19], [16.5, 34], [48.5, 26], [37, 33]]) shade(u, v); for (let i = 0; i < 11; i++) { const t = .1 + i / 10 * .74, u = lerp(60.3, 18.1, t), v = lerp(23.5, 42.9, t); bed(u - .75, v - 1.7, .43); } for (const u of [12.6, 15.4, 20.6, 23.4, 45.8, 48.4]) bed(u, 17.9, 0);
  for (const [u, v, k] of [[36, 21, 1], [33, 19.6, 0], [28.5, 19, 1], [17.6, 23, 0], [17, 27, 0], [45.6, 22.6, 1], [18, 32.6, 1], [50, 18, 1], [54, 23.6, 1]]) pot(u, v, k); for (let i = 0; i < 12; i++) { const t = .2 + i / 11 * .74, c = Q(lerp(2.8, 18.1, t) + 1.1, lerp(11.5, 42.9, t) - .4, DECK); s.as([.035, .075, .022], [-1, .95, 0, 0]); s.lathe(...c, [[.3, 0], [.42, .5], [.34, 1.5], [.03, 2.5]], 7); }
}
// Names in plain lettering, on one small picture
let SIGN = null; function signs(b, P, group) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 512, 256); g.textBaseline = 'middle'; g.fillStyle = '#eef3f8'; g.textAlign = 'center'; g.font = 'italic 700 96px "Borbali Sans",Helvetica,sans-serif'; g.lineWidth = 5; g.strokeStyle = '#eef3f8'; g.lineJoin = 'round'; g.strokeText('Radisson', 184, 66, 348); g.fillText('Radisson', 184, 66, 348); g.fillStyle = '#1f55b5'; g.fillRect(376, 8, 128, 112); g.fillStyle = '#fff'; g.font = '700 56px Helvetica,"Borbali Sans",sans-serif'; g.fillText('BLU', 440, 68); g.fillStyle = '#eef3f8'; g.font = '700 46px "Borbali Sans",sans-serif'; g.fillText('სასტუმრო რედისონ ბლუ', 256, 192, 500); t.needsUpdate = true; }; draw(); globalThis.document.fonts?.load('700 46px "Borbali Sans"', 'ა').then(draw, () => { });
  const X = [], U = [], I = [], add = (a, d, w, h, k) => { const i = X.length / 3, l = Math.hypot(d[0], d[2]), e = [d[0] / l * w, d[2] / l * w], v0 = k ? 0 : .5; X.push(a[0], a[1], a[2], a[0] + e[0], a[1], a[2] + e[1], a[0] + e[0], a[1] + h, a[2] + e[1], a[0], a[1] + h, a[2]); U.push(0, v0, 1, v0, 1, v0 + .5, 0, v0 + .5); I.push(i, i + 1, i + 2, i, i + 2, i + 3); }, dir = (p, q) => [q[0] - p[0], 0, q[2] - p[2]];
  { const p = P(2, .66, N - 1.1, .75), q = P(2, .96, N - 1.1, .75); add(p, dir(p, q), 9.5, 2.4, 0); } { const p = P(3, .1, N - 1.1, .75), q = P(3, .9, N - 1.1, .75); add(p, dir(p, q), 6.2, 1.55, 0); } { const f = (u, v, h) => { const [x, z] = L(u, v); return b.at(x, h, z); }; const p = f(27, -7.5, 9.5); add(p, dir(p, f(37, -7.5, 9.5)), 7.2, 1.8, 0); add(f(27.2, -7.5, 7.7), dir(p, f(37, -7.5, 9.5)), 6.8, 1.7, 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); SIGN = new T.MeshStandardMaterial({ map: t, alphaTest: .3, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); group.add(new T.Mesh(g, SIGN));
}
export function build(ctx) {
  const b = new House(ctx, 'radisson', 41.63769, 41.65365), G = new Shape([b.x, b.y, b.z], 4), P = tower(b); porch(b, G); terrace(b); const g = G.mesh(glassMat(), false); g.renderOrder = 3; ctx.group.add(g); signs(b, P, ctx.group);
  b.solid([[0, 0], [47.3, 0], [54.3, 10.3], [60.3, 23.5], [18.1, 42.9], [2.8, 11.5]].map(p => L(...p))); for (let i = 0; i <= 16; i += 2) { const [x, z] = L(lerp(3, 48.5, i / 16), -5.1); ctx.solids.push([b.x + x, b.z + z, .25]); } b.done();
}
export function update() { if (SIGN) SIGN.emissiveIntensity = 1.5 * Math.min(1, shared.uNight.value * 2); }
