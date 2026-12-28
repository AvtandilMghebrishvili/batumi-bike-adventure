/* Corner turrets, domes and the astronomical clock of the houses round Europe Square. The houses are the map's own;
   which corner carries which roof, and every size, is judged by eye. */
import * as T from '../../lib/three.module.js';
import { Shape, solidMat, stone } from './peace.js';
export const ids = ['clockhouse'];
export const clear = [];
const TAU = Math.PI * 2, GOLD = [-1, .28, 1, .06], G = [.95, .62, .18], WALL = [.86, .83, .76], SLATE = [.20, .24, .28], COPPER = [.28, .47, .41], TILE = [.50, .20, .14];
const TINT = [[.86, .83, .76], [.83, .74, .58], [.80, .70, .66], [.74, .78, .76]];
let hands = null;
// a round tower on the corner: from the ground, two rings of windows above the eaves, then a roof
function turret(s, x, y, z, h, r, kind, tint) {
  const top = h + 4.6; s.as(tint, stone('plaster', .7)); s.lathe(x, y - .5, z, [[r + .25, 0], [r + .25, 1.4], [r, 1.6], [r, h], [r + .3, h + .15], [r + .3, h + .5], [r, h + .65], [r, top - .5], [r + .4, top - .2], [r + .45, top + .2], [r + .1, top + .3]], 28);
  for (let b = 3; b < top - 2.6; b += 3.4) for (let i = 0; i < 8; i++) { const t = i / 8 * TAU, c = Math.cos(t), q = Math.sin(t); s.as([.93, .91, .86], [-1, .6, 0, 0]); s.box(x + c * r, y + b + 1, z + q * r, .16, 2.1, 1.2, -t); s.as([.05, .07, .09], [-1, .1, .2, .5]); s.box(x + c * (r + .06), y + b + 1, z + q * (r + .06), .1, 1.8, .85, -t); }
  const R = r + .35, Y = y + top - .3; let e;
  if (kind === 'cone') { s.as(SLATE, [-1, .55, .1, 0]); s.lathe(x, Y, z, [[R, 0], [R * .72, 1.2], [R * .4, 3.6], [.12, 7]], 28); e = 7; }
  else if (kind === 'onion') { s.as(TILE, [-1, .5, .1, 0]); s.lathe(x, Y, z, [[R * .8, 0], [R * 1.02, .9], [R * 1.05, 1.8], [R * .8, 3], [R * .38, 4], [.14, 5.4]], 28); e = 5.4; }
  else { s.as(COPPER, [-1, .5, .3, 0]); s.lathe(x, Y, z, Array.from({ length: 9 }, (_, i) => [Math.max(.5, Math.cos(i / 8 * Math.PI / 2) * R), Math.sin(i / 8 * Math.PI / 2) * R * 1.05]), 28); s.as(WALL, stone('plaster', .7)); s.lathe(x, Y + R, z, [[.6, 0], [.6, 1.4], [.8, 1.5], [.1, 2.5]], 12); e = R + 2.5; }
  s.as(G, GOLD); s.lathe(x, Y + e - .15, z, [[.05, 0], [.26, .3], [.05, .6], [.04, 2]], 10);
}
export function build(ctx) {
  const B = ctx.W.b, [ox, oz] = ctx.ll(41.63607, 41.65103), [kx, kz] = ctx.ll(41.63742, 41.65127), C = [], s = new Shape([ox, ctx.W.h(ox, oz), oz]);
  for (let i = 0; i < B.x.length; i++) { const dx = B.x[i] - ox, dz = B.z[i] - oz; if (dx * dx + dz * dz > 25600 || B.h[i] < 7.5 || B.h[i] > 19 || Math.min(B.w[i], B.d[i]) < 9) continue;
    const O = ctx.W.outline(i), m = O.length; let A = 0, best = null; for (let k = 0; k < m; k++) { const p = O[k], n = O[(k + 1) % m]; A += p[0] * n[1] - n[0] * p[1]; }
    for (let k = 0; k < m; k++) { const o = O[(k + m - 1) % m], p = O[k], n = O[(k + 1) % m], ax = p[0] - o[0], az = p[1] - o[1], bx = n[0] - p[0], bz = n[1] - p[1], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz), turn = (ax * bz - az * bx) / (la * lb || 1) * Math.sign(A), d = Math.hypot(p[0] - ox, p[1] - oz); if (turn < .7 || la < 6 || lb < 6 || (best && d > best.d)) continue; // a real outer corner between two long walls
      const ux = bx / lb - ax / la, uz = bz / lb - az / la, l = Math.hypot(ux, uz); best = { i, d, x: p[0] + ux / l * 1.7, z: p[1] + uz / l * 1.7 }; }
    if (best && best.d < 130) C.push(best);
  }
  C.sort((a, b) => a.d - b.d); const on = [], K = ['cone', 'dome', 'onion', 'dome', 'cone']; for (const c of C) if (on.length < 7 && on.every(o => Math.hypot(o.x - c.x, o.z - c.z) > 30)) { on.push(c); const r = 2.3 + (c.i % 3) * .3; turret(s, c.x, B.y[c.i], c.z, B.h[c.i], r, K[on.length % 5], TINT[on.length % 4]); ctx.solids.push([c.x, c.z, r]); }
  clock(ctx, s, C, kx, kz); ctx.group.add(s.mesh(solidMat(ctx.tex)));
}
// the clock on the wall that looks at the square: a blue and gold dial with three rings, hands that tell the real time
function clock(ctx, s, C, kx, kz) {
  const B = ctx.W.b; let n = null; for (const c of C) { const d = Math.hypot(B.x[c.i] - kx, B.z[c.i] - kz); if (!n || d < n.k) n = { ...c, k: d }; } if (!n) return;
  const i = n.i, [ox, oz] = ctx.ll(41.63607, 41.65103), O = ctx.W.outline(i); let W = null; for (let k = 0; k < O.length; k++) { const a = O[k], b = O[(k + 1) % O.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 7) continue; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (nx * (mx - B.x[i]) + nz * (mz - B.z[i]) < 0) { nx = -nx; nz = -nz; } const dx = ox - mx, dz = oz - mz, f = (nx * dx + nz * dz) / Math.hypot(dx, dz) * Math.min(l, 16); if (!W || f > W.f) W = { f, mx, mz, N: [nx, nz] }; } if (!W) return;
  const N = W.N, x = W.mx + N[0] * .12, z = W.mz + N[1] * .12, y = B.y[i] + B.h[i] - 1.2, ry = Math.atan2(N[0], N[1]), at = (a, h, o) => [x + Math.cos(ry) * a + N[0] * o, y + h, z - Math.sin(ry) * a + N[1] * o];
  s.as(WALL, stone('plaster', .7)); const p = at(0, .4, .1); s.box(p[0], p[1], p[2], 6, 6.6, .5, ry); const g = at(0, 4, .1); s.box(g[0], g[1], g[2], 4, .7, .5, ry);
  const ring = (r, w, o) => { s.as(G, GOLD); s.pipe(Array.from({ length: 41 }, (_, k) => at(Math.cos(k / 40 * TAU) * r, Math.sin(k / 40 * TAU) * r + .4, o)), w, 6); }; ring(2.4, .12, .42); ring(1.75, .05, .42); ring(1.05, .05, .42);
  for (let k = 0; k < 24; k++) { const t = k / 24 * TAU, l = k % 6 ? .18 : .4; s.bar(at(Math.sin(t) * 2.2, Math.cos(t) * 2.2 + .4, .42), at(Math.sin(t) * (2.2 - l), Math.cos(t) * (2.2 - l) + .4, .42), .07); }
  const face = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshStandardMaterial({ color: 0x16305e, roughness: .35, emissive: 0x0a1838, emissiveIntensity: .6 })); face.position.set(...at(0, .4, .38)); face.rotation.y = ry; ctx.group.add(face);
  const mat = new T.MeshStandardMaterial({ color: 0xf0b050, metalness: .9, roughness: .3, emissive: 0x6a4210, emissiveIntensity: .5 }), hand = (l, w, o) => { const h = new T.Mesh(new T.BoxGeometry(w, l, .05).translate(0, l / 2 - .2, 0), mat); h.position.set(...at(0, .4, o)); h.rotation.set(0, ry, 0, 'YXZ'); ctx.group.add(h); return h; }; hands = [hand(1.5, .16, .46), hand(2.1, .1, .5)]; ctx.place('clockhouse', x + N[0] * 6, z + N[1] * 6, B.y[i]);
}
export function update() { if (!hands) return; const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; hands[1].rotation.z = -m / 60 * TAU; hands[0].rotation.z = -((d.getHours() % 12) + m / 60) / 12 * TAU; }
