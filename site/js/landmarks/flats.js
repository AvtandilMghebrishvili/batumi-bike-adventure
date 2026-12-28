/* The twelve-storey blocks beside Theatre Square, painted as in street photographs of 2022: white with blue balconies, blue with green ones, white with
   turquoise ones, yellow with blue ones. Plans are the map's; the number of bays and the glazed balconies are by eye. */
import { solidMat, stone } from './peace.js';
import { House } from './real.js';
export const ids = ['flatseast', 'flatsmid', 'flatswest', 'flatsyellow'];
const LON = x => 41.6360 + x / 83179, LAT = z => 41.6509 - z / 111060;
const BLUE = [.045, .19, .46], GREEN = [.03, .30, .17], TURQ = [.05, .36, .31], WHITE = [.66, .69, .71], PALE = [.60, .64, .64], WALLBLUE = [.075, .22, .48], YELLOW = [.72, .52, .07];
const PLACES = [['flatseast', [[302.6, -179.2], [287.5, -170.8], [297.4, -152.8], [312.5, -161.2]], WHITE, BLUE, BLUE], ['flatsmid', [[278.3, -184.3], [264.5, -176.8], [273.2, -160.7], [287.1, -168.2]], WALLBLUE, GREEN, GREEN], ['flatswest', [[255.4, -194], [239.7, -185.7], [248.8, -168.6], [264.5, -176.9]], PALE, TURQ, GREEN], ['flatsyellow', [[207, -163.1], [193, -155.5], [202.3, -138.5], [216.3, -146.2]], YELLOW, BLUE, BLUE]];
const mid = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
export const clear = PLACES.map(p => { const [x, z] = mid(p[1]); return [LON(x), LAT(z), 4]; });
const rnd = (i, j = 0, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const PL = stone('plaster', .75), MET = [-1, .45, .2, 0], GLASS = r => [-1, .12, .3, r > .62 ? .9 : .05], FL = 2.9, N = 12, BASE = 1.1;
function block(ctx, [id, P, wall, balc, balc2]) {
  const [cx, cz] = mid(P), b = new House(ctx, id, LON(cx), LAT(cz)), L = P.map(p => [p[0] - b.x, p[1] - b.z]), s = b.s, H = BASE + N * FL, seed = cx | 0, WF = [.74, .75, .74];
  b.prism(L, -.8, H + .2, wall); s.as([.30, .30, .29], stone('concrete')); b.walls(L, w => w.slab(-.05, w.len + .05, -.8, BASE - .1, 0, .1)); s.as(WHITE, PL); b.walls(L, w => w.slab(-.12, w.len + .12, H + .1, H + 1, -.25, .14)); s.as([.17, .17, .17], [-1, .9, 0, 0]); b.roof(L.map(p => [p[0] * .97, p[1] * .97]), H + .3);
  s.as([.50, .51, .50], PL); s.box(...b.at(-1.5, H + 1.5, 1), 4.4, 2.6, 3.4, .5); s.box(...b.at(3.4, H + 1.1, -2.6), 2, 1.7, 2, .5);
  const win = (w, u, h, W, T, r) => { s.as(WF, PL); w.pane(u - W / 2 - .09, u + W / 2 + .09, h - .09, h + T + .09, .03); s.as([.07, .09, .11], GLASS(r)); w.pane(u - W / 2, u + W / 2, h, h + T, .06); s.as(WF, PL); w.slab(u - .035, u + .035, h, h + T, .05, .1); };
  // a balcony: a floor, a painted front, a dark room behind; some are glazed in
  const balcony = (w, u0, u1, h, c, k) => { const r = rnd(k, seed), O = 1.15; s.as([.50, .51, .50], PL); w.slab(u0, u1, h - .16, h, 0, O); s.as(c.map(v => v * (.88 + .24 * rnd(k, 5))), [-1, .7, 0, 0]); w.slab(u0, u1, h - .16, h + .92, O - .06, O); for (const u of [u0, u1]) w.slab(u - .03, u + .03, h, h + .92, 0, O); s.as([.10, .11, .12], PL); w.pane(u0 + .1, u1 - .1, h + .04, h + 2.5, .02);
    const m = Math.max(1, Math.round((u1 - u0) / 2.1)), g = (u1 - u0) / m; for (let i = 0; i < m; i++) win(w, u0 + (i + .5) * g, h + .55, Math.min(1.5, g - .5), 1.55, rnd(k, i, 9));
    if (r > .58) { s.as([.13, .17, .20], GLASS(rnd(k, 3))); w.pane(u0 + .05, u1 - .05, h + .92, h + 2.6, O - .05); s.as(r > .8 ? [.60, .58, .54] : WF, PL); for (let i = 0; i <= m * 2; i++) { const u = u0 + .04 + i * (u1 - u0 - .08) / (m * 2); w.slab(u - .04, u + .04, h + .92, h + 2.6, O - .06, O + .01); } w.slab(u0, u1, h + 2.54, h + 2.64, O - .08, O + .02); } else if (r < .16) { s.as([.72, .70, .66], [-1, .9, 0, 0]); for (let i = 0; i < 4; i++) { const u = lerp(u0 + .4, u1 - .5, (i + rnd(k, i, 2) * .5) / 4); w.pane(u, u + .5, h + .95, h + 1.6 + .5 * rnd(i, k), O + .06); } } };
  const lerp = (a, c, t) => a + (c - a) * t;
  b.walls(L, (w, q) => {
    const S = w.len, k0 = q * 1000 + seed; for (let f = 0; f < N; f++) {
      const h = BASE + f * FL, k = k0 + f * 20;
      if (w.n[1] < -.6) { if (!f) { for (let i = 0; i < 5; i++) win(w, S * (i + .5) / 5, h + .7, 1.4, 1.5, rnd(k, i)); continue; } balcony(w, .5, S * .5 - .1, h, balc2, k); balcony(w, S * .5 + .1, S - .5, h, balc2, k + 1); } // towards the park: balconies from end to end
      else if (w.n[1] > .6) { const c = S / 2; for (const [i, e] of [[0, -1], [1, 1]]) { const u0 = e < 0 ? .5 : c + 1.6, u1 = e < 0 ? c - 1.6 : S - .5; if ((f + i) % 2 || !f) { s.as(balc, [-1, .7, 0, 0]); w.slab(u0, u1, h - .15, h + .62, 0, .07); win(w, lerp(u0, u1, .27), h + .85, 1.7, 1.45, rnd(k, i)); win(w, lerp(u0, u1, .74), h + .85, 1.2, 1.45, rnd(k, i, 1)); } else balcony(w, u0, u1, h, balc, k + i); } } // towards the lane: windows and balconies by turns
      else { const a = S * .31, c = S * .69; balcony(w, a, c, h, balc, k); for (const [i, u] of [[0, S * .09], [1, S * .23], [2, S * .77], [3, S * .91]]) if (i % 3 === 0) win(w, u, h + 1.1, .8, .9, rnd(k, i)); else win(w, u, h + .85, 1.3, 1.4, rnd(k, i)); } // the ends: small windows, one row of balconies in the middle
    }
    if (w.n[1] > .6) { const c = S / 2; s.as([.12, .14, .15], GLASS(.9)); w.pane(c - 1.45, c + 1.45, BASE, H, .03); s.as([.42, .43, .42], MET); for (let u = -1.45; u < 1.5; u += .29) w.slab(c + u - .025, c + u + .025, BASE + 2.4, H, .3, .35); for (let h = BASE + FL; h < H; h += FL / 2) w.slab(c - 1.5, c + 1.5, h - .06, h + .06, .05, .36); s.as([.25, .10, .07], MET); for (const e of [-1.65, 1.65]) w.slab(c + e - .06, c + e + .06, BASE, H, .05, .17); s.as([.10, .08, .07], MET); w.slab(c - .7, c + .7, 0, 2.2, .1, .2); w.slab(c - 1.6, c + 1.6, 2.4, 2.55, 0, 1.5); }
  });
  b.solid(L, 7); b.done();
}
export function build(ctx) { for (const p of PLACES) try { block(ctx, p); } catch (e) { console.error('flats', p[0], e); } }
