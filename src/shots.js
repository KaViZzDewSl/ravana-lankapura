// Bolts of sunlight thrown by the king in the air, and what is thrown back at him.
import * as THREE from 'three'; import { V } from './core.js';
export function shots(g) {
  const P = g.sunB ||= Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(i < 12 ? new THREE.SphereGeometry(.5, 14, 10) : new THREE.ConeGeometry(.16, 2.4, 5).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: i < 12 ? new THREE.Color().setRGB(9, 5, 1.4) : new THREE.Color().setRGB(7, 1, .3) })); m.visible = false; g.stage.S.add(m); return { m, t: 0, v: V(), foe: i >= 12 }; }), a = V();
  const O = { P, cd: 0, shoot(foe, p, v, t) { const q = P.find(b => b.foe === foe && b.t <= 0); if (!q) return; q.t = t; q.home = 0; q.m.visible = true; q.m.position.copy(p); q.v.copy(v); return q; },
    bolt(E, s = 0) { const h = g.hero, p = g.R.bone('handR'); if (!Number.isFinite(p.x)) p.copy(h.p).y += 1.4; const d = g.camF.clone().normalize(), t = V().copy(E.p).sub(p).normalize(), lock = d.dot(t) > .78, q = O.shoot(false, p, (lock ? t : d).clone().multiplyScalar(80).addScaledVector(h.v, .6).add(V(s * 14, Math.abs(s) * 8, s * 10)), 2.4); if (q) { q.home = lock; g.snd('parry', .4); } h.yaw = Math.atan2(d.x, d.z); },
    // the attack buttons while he flies
    keys(H, dt, E, near) { O.cd -= dt; if (H.want('atk') || H.want('hv')) { const big = H.want('hv'); if (near?.()) { H.b = {}; return 1; } if (O.cd <= 0) { O.cd = big ? .85 : .28; if (big) for (const s of [-1, 0, 1]) O.bolt(E, s); else O.bolt(E); } } delete H.b.atk; delete H.b.hv; },
    step(dt, E, r, hit, me) { const h = g.hero; for (const q of P) { if (q.t <= 0) continue; q.t -= dt; const m = q.m.position; if (q.foe) { m.addScaledVector(q.v, dt); q.m.lookAt(a.copy(m).add(q.v)); if (m.distanceTo(a.copy(h.p).setY(h.p.y + 1)) < 1.8) { q.t = 0; me(m); } } else { if (q.home && E) { a.copy(E.p).sub(m).normalize().multiplyScalar(105); q.v.lerp(a, 1 - Math.exp(-3.4 * dt)); } m.addScaledVector(q.v, dt); g.fx.put(m, [0, 0, 0], .30, .7, { c: [4, 2, .5], g: 0, gr: -1.4 }); if (E && m.distanceTo(E.p) < r) { q.t = 0; g.fx.sparks(m, 30, 2); g.snd('hit', .8); hit(m); } } if (q.t <= 0) q.m.visible = false; } },
    clear() { for (const q of P) { q.t = 0; q.m.visible = false; } } };
  return O;
}
