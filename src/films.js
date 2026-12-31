// Two short films inside the game: the sea opens before Rama, and his people step onto the shore of Lanka.
import { V, cl, mix, sm } from './core.js'; import * as THREE from 'three'; import { DECK, giant, NM } from './march.js'; import { SEA, groundH } from './land.js'; import * as Snd from './snd.js';
const look = (yaw, pit = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pit, yaw, 0, 'YXZ')), rnd = (a, b) => a + Math.random() * (b - a);
const put = (a, x, y, z, yaw) => { a.show(true); a.g.position.set(x, y, z); a.g.rotation.set(0, yaw, 0); a.ground = 1; if (a.cape) a.cape.on = 0; };
export function rise(g) {
  const r = g.R, l = g.cast.laksh, m = giant(g), D = DECK, y = D.y, W = -Math.PI / 2, X = D.x1 - 26, Z = D.z, MX = X - 30, MZ = Z - 15, foot = SEA - 16.2, jaw = (t, a, b) => t > a && t < b ? .04 + .07 * Math.abs(Math.sin(t * 8.4) * Math.sin(t * 3.1 + .5)) : 0;
  const men = (dt, v, t = 0, a = 0, b = 0, up = 0) => { r.face(dt, .3, 0, 0); r.pose(dt, 'stand', { v, rest: 1, jaw: jaw(t, a, b), look: look(0, -up) }); if (l) { l.face(dt, .3); l.pose(dt, 'stand', { v, rest: 1, look: look(0, -up) }); } };
  const beast = (dt, k, t) => { m.g.scale.setScalar(15); m.show(true); m.g.position.set(MX, mix(foot - 27, foot, k), MZ); m.g.rotation.set(0, Math.atan2(X - MX, Z - MZ), Math.sin(t * 1.3) * .015); m.ground = 0; m.face(dt, .9); m.pose(dt, 'stand', { v: 0, look: look(.05 * Math.sin(t), .22), jaw: k >= 1 ? .06 : 0 }); }, boil = n => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = rnd(1, 7); g.fx.splash(V(MX + Math.cos(a) * q, SEA, MZ + Math.sin(a) * q), rnd(2, 5)); } };
  const off = () => { m.show(false); l?.show(false); }; let st = 0;
  return [
    { d: 4.6, lin: 1, wide: 1, a: [X - 9, y + .5, Z + 3.4, X, y + 1.35, Z, 40], b: [X - 11.5, y + .7, Z + 2.8, X - 3.5, y + 1.4, Z, 40], start() { Snd.music('f2', .5); put(r, X + 1, y, Z, W); if (l) put(l, X + 2.6, y, Z + 1.5, W); m.show(false); }, act(dt, t) { const x = X + 1 - 1.3 * t; r.g.position.x = x; if (l) l.g.position.x = x + 1.7; men(dt, 1.3); if (t > 3 && t - dt <= 3) { g.snd('boom', .6); g.shake(.5); } }, stop: off },
    { d: 4.2, wide: 1, a: [X + 4, y + 2.1, Z + 2.2, MX, y + 2, MZ, 46], b: [X + 3, y + 1.5, Z + 2.4, MX, y + 5.5, MZ, 48], say: [[.5, 4, 'u4']], focus: [X - 4, y + 1.4, Z], start() { Snd.music('f1', .9); put(r, X - 4, y, Z, W); if (l) put(l, X - 2.2, y, Z + 1.6, W); st = 0; g.snd('thunder', .8); }, act(dt, t, u) { men(dt, 0, t, .6, 3.4, .1 + .18 * u); beast(dt, sm(.08, .95, u), t); g.shake(.3); if ((st -= dt) < 0) { st = .16; boil(1); } }, stop: off },
    { d: 2.8, a: [X - 6, y + .8, Z + 2, MX + 1, SEA + 9.5, MZ + 1, 48], b: [X - 12, y + 3.4, Z - 1, MX, SEA + 13, MZ, 40], focus: [MX, SEA + 9, MZ], start() { put(r, X - 4, y, Z, W); g.ui.title(NM.mk, 2.6); g.snd('screech', .6); g.snd('boom', 1.2); g.shake(1.2); }, act(dt, t) { men(dt, 0, 0, 0, 0, .3); beast(dt, 1, t); if ((st -= dt) < 0) { st = .4; boil(1); } }, stop: off }];
}
export function shore(g) {
  const r = g.R, C = g.cast, T = [r, C.laksh, C.van0, C.van1].filter(Boolean), X = -3262, Z = 6, off = [[0, 0], [-1.5, 1.7], [-2.3, -1.8], [-3.6, .4]], E = Math.PI / 2; const go = (dt, x, v) => T.forEach((a, i) => { const px = x + off[i][0], pz = Z + off[i][1]; a.g.position.set(px, g.world.ground(px, groundH(px, pz) + 1.4, pz, 3), pz); a.face(dt, .2); a.pose(dt, 'stand', { v, rest: 1, look: look(i ? .12 * Math.sin(g.now * .8 + i) : 0, .02) }); }), hy = x => groundH(x, Z);
  const st = () => T.forEach((a, i) => put(a, X, hy(X), Z, E));
  return [
    { d: 4.6, lin: 1, wide: 1, a: [X + 10, hy(X + 10) + .7, Z - 2.4, X + 1, hy(X) + 1.4, Z, 40], b: [X + 12, hy(X + 12) + .9, Z - 2.0, X + 6, hy(X + 6) + 1.4, Z, 40], start() { st(); Snd.music('n-beat', .8); }, act(dt, t) { go(dt, X + 1.45 * t, 1.45); } },
    { d: 5, wide: 1, a: [X + .5, hy(X) + 1.5, Z + 1.2, X + 12, hy(X + 12) + 1.7, Z, 46], b: [X - 1, hy(X) + 3.0, Z + .8, X + 14, hy(X + 14) + 2.4, Z, 50], say: [[.6, 4.6, 'u7']], focus: [X + 8, hy(X + 8) + 1.4, Z], start() { st(); }, act(dt, t) { go(dt, X + 7 + .5 * Math.min(t, 1.2), t < 1.2 ? .8 : 0); }, stop() { for (const a of T) if (a !== r) a.show(false); } }];
}
