// The body under force: a loose jointed body for falls and throws, springs for taking a hit, and feet that stay where they are planted.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), a = V(), b = V(), c = V(), d = V(), e = V(), q1 = Qn(), q2 = Qn(), M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ');
const frame = (x, y, o) => { a.copy(y).normalize(); b.copy(x).addScaledVector(a, -x.dot(a)).normalize(); c.crossVectors(b, a); M.makeBasis(b, a, c); return o.setFromRotationMatrix(M); };
const N = ['hips', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const W8 = { hips: .35, chest: .4, neck: .7, head: 1, arm: .8, fore: 1.2, hand: 1.5, leg: .5, shin: .8, foot: 1.1 }, RAD = { hips: .115, chest: .13, neck: .08, head: .11, arm: .08, fore: .05, hand: .045, leg: .11, shin: .07, foot: .065 }, base = n => n.replace(/[LR]$/, '');
const S = [['hips', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['chest', 'head', .5], ['chest', 'armL'], ['chest', 'armR'], ['armL', 'armR'], ['neck', 'armL'], ['neck', 'armR'], ['armL', 'foreL'], ['foreL', 'handL'], ['armR', 'foreR'], ['foreR', 'handR'], ['hips', 'legL'], ['hips', 'legR'], ['legL', 'legR'], ['chest', 'legL'], ['chest', 'legR'], ['neck', 'hips', .35], ['armL', 'legL', .12], ['armR', 'legR', .12], ['legL', 'shinL'], ['shinL', 'footL'], ['legR', 'shinR'], ['shinR', 'footR']];
export class Ragdoll {
  constructor(rig) {
    this.r = rig; const J = rig.P.J; this.on = 0; this.p = {}; this.v = {}; this.o = {}; for (const n of N) { this.p[n] = V(); this.v[n] = V(); this.o[n] = V(); }
    const D = (x, y) => Math.hypot(J[x][0] - J[y][0], J[x][1] - J[y][1], J[x][2] - J[y][2]); this.S = S.map(([x, y, k = 1]) => ({ a: x, b: y, l: D(x, y), k, wa: W8[base(x)], wb: W8[base(y)] })); this.min = [['legL', 'footL', .5], ['legR', 'footR', .5], ['armL', 'handL', .42], ['armR', 'handR', .42]].map(([x, y, k]) => [x, y, k * (D(x, x.replace(/arm|leg/, m => m === 'arm' ? 'fore' : 'shin')) + D(x.replace(/arm|leg/, m => m === 'arm' ? 'fore' : 'shin'), y))]); this.gap = [['footL', 'footR', .16], ['shinL', 'shinR', .15], ['handL', 'chest', .2], ['handR', 'chest', .2], ['foreL', 'chest', .2], ['foreR', 'chest', .2], ['handL', 'hips', .2], ['handR', 'hips', .2]]; this.Q0 = {}; for (const n of rig.names) this.Q0[n] = Qn(); this.HB = Qn(); this.CB = Qn(); this.D0 = {}; for (const n of N) this.D0[n] = V(); this.m = new THREE.Matrix4();
  }
  start(m) { // from the pose in W
    const W = this.r.W, p = this.p; this.on = 1; this.t = 0; for (const n of N) { p[n].copy(W[n].p); this.v[n].set(0, 0, 0); } for (const n of this.r.names) this.Q0[n].copy(W[n].q); frame(d.copy(p.legL).sub(p.legR), e.copy(p.chest).sub(p.hips), this.HB); frame(d.copy(p.armL).sub(p.armR), e.copy(p.neck).sub(p.chest), this.CB); this.HB.invert(); this.CB.invert();
    for (const s of 'LR') for (const [x, y] of [['arm', 'fore'], ['fore', 'hand'], ['leg', 'shin'], ['shin', 'foot']]) this.D0[x + s].copy(p[y + s]).sub(p[x + s]).normalize(); this.D0.neck.copy(p.head).sub(p.neck).normalize(); this.m.copy(m);
  }
  spin(w, up = 0) { for (const n of N) { const y = this.p[n].y - this.p.hips.y; this.v[n].z -= w * y; this.v[n].y += up; } }
  push(n, x, y, z) { this.v[n].x += x; this.v[n].y += y; this.v[n].z += z; }
  // m: model to world. o: vel (world speed to share), hips (where the sim wants them), pose (points to settle into), pk (how hard), hold (torso led by the pose)
  step(dt, m, o) {
    const p = this.p, v = this.v, old = this.o; this.t += dt; if (dt < 1e-4) { this.m.copy(m); return; }
    const inv = M.copy(m).invert().multiply(this.m), T = inv.clone(); this.m.copy(m); for (const n of N) { p[n].applyMatrix4(T); const l = v[n].length(); if (l > 1e-5) v[n].transformDirection(T).multiplyScalar(l); }
    const g = d.set(0, -1, 0).transformDirection(T.copy(m).invert()).clone().multiplyScalar(13.5), k = Math.max(1, Math.min(6, Math.ceil(dt * 120))), h = dt / k, me = m.elements, fl = (q) => me[1] * q.x + me[5] * q.y + me[9] * q.z + me[13], sc = Math.hypot(me[0], me[1], me[2]);
    for (let s = 0; s < k; s++) {
      for (const n of N) { old[n].copy(p[n]); v[n].addScaledVector(g, h).multiplyScalar(1 - h * (o.hold ? 2.2 : .9)); const l = v[n].length(); if (l > 14) v[n].multiplyScalar(14 / l); p[n].addScaledVector(v[n], h); }
      if (o.pose) for (const n of N) { const torso = /hips|chest|neck|leg|arm/.test(n), w = o.hold ? (torso ? .5 : .02) : o.pk; if (w > 0) p[n].lerp(o.pose[n], 1 - Math.pow(1 - w, h * 60)); }
      if (o.hips) { a.copy(o.hips).sub(p.hips).multiplyScalar(1 - Math.pow(.72, h * 60)); for (const n of N) p[n].add(a); }
      for (let i = 0; i < 5; i++) {
        for (const q of this.S) { a.copy(p[q.b]).sub(p[q.a]); const l = a.length() || 1e-4, f = (l - q.l) / l / (q.wa + q.wb) * q.k; p[q.a].addScaledVector(a, f * q.wa); p[q.b].addScaledVector(a, -f * q.wb); }
        for (const L of [this.min, this.gap]) for (const [x, y, l0] of L) { a.copy(p[y]).sub(p[x]); const l = a.length() || 1e-4; if (l < l0) { const f = (l - l0) / l * .5; p[x].addScaledVector(a, f * .6); p[y].addScaledVector(a, -f * 1.4); } }
        // knees fold forward, elbows back
        a.copy(p.legL).sub(p.legR); b.copy(p.chest).sub(p.hips); c.crossVectors(a, b).normalize(); for (const s of 'LR') { e.copy(p['leg' + s]).add(p['foot' + s]).multiplyScalar(.5); const u = e.sub(p['shin' + s]).negate().dot(c); if (u < .012) { p['shin' + s].addScaledVector(c, (.012 - u) * .6); p['foot' + s].addScaledVector(c, -(.012 - u) * .3); } e.copy(p['arm' + s]).add(p['hand' + s]).multiplyScalar(.5); const w = e.sub(p['fore' + s]).negate().dot(c); if (w > -.01) { p['fore' + s].addScaledVector(c, -(w + .01) * .5); p['hand' + s].addScaledVector(c, (w + .01) * .3); } }
        if (!o.hold) for (const n of N) { const y = fl(p[n]) / sc - RAD[base(n)]; if (y < 0) p[n].y -= y; }
      }
      for (const n of N) { v[n].copy(p[n]).sub(old[n]).divideScalar(h); if (!o.hold && fl(p[n]) / sc - RAD[base(n)] < .01) { const f = Math.exp(-h * 9); v[n].x *= f; v[n].z *= f; if (v[n].y > 0) v[n].y *= .75; } }
    }
  }
  write() { // points -> bones
    const W = this.r.W, p = this.p, Q0 = this.Q0, HD = q1, CD = q2; W.hips.p.copy(p.hips); frame(d.copy(p.legL).sub(p.legR), e.copy(p.chest).sub(p.hips), HD).multiply(this.HB); const hd = HD.clone(); frame(d.copy(p.armL).sub(p.armR), e.copy(p.neck).sub(p.chest), CD).multiply(this.CB); const cd = CD.clone();
    W.hips.q.copy(hd).multiply(Q0.hips); W.chest.q.copy(cd).multiply(Q0.chest); W.spine.q.copy(hd.clone().slerp(cd, .5)).multiply(Q0.spine);
    const seg = (n, par, dir) => { a.copy(this.D0[n]).applyQuaternion(par); const r = Qn().setFromUnitVectors(a, dir.normalize()).multiply(par); W[n].q.copy(r).multiply(Q0[n]); return r; };
    const nk = seg('neck', cd, d.copy(p.head).sub(p.neck)); W.head.q.copy(nk).multiply(Q0.head); W.jaw.q.copy(W.head.q);
    for (const s of 'LR') { W['clav' + s].q.copy(cd).multiply(Q0['clav' + s]); let r = seg('arm' + s, cd, d.copy(p['fore' + s]).sub(p['arm' + s])); r = seg('fore' + s, r, d.copy(p['hand' + s]).sub(p['fore' + s])); W['hand' + s].q.copy(r).multiply(Q0['hand' + s]); W['ftw' + s].q.copy(r).multiply(Q0['ftw' + s]); r = seg('leg' + s, hd, d.copy(p['shin' + s]).sub(p['leg' + s])); r = seg('shin' + s, r, d.copy(p['foot' + s]).sub(p['shin' + s])); W['foot' + s].q.copy(r).multiply(Q0['foot' + s]); W['toe' + s].q.copy(r).multiply(Q0['toe' + s]); }
  }
}
export const POINTS = N;
// springs that take a blow: [stiffness, damping]
const SP = { hips: [70, 9.5], spine: [62, 8], chest: [58, 7.4], neck: [105, 9.5], head: [100, 8.5], armL: [60, 7], armR: [60, 7], foreL: [70, 7], foreR: [70, 7], drop: [140, 15], shift: [120, 15] };
export class Flinch {
  constructor() { this.s = {}; for (const n in SP) this.s[n] = { x: V(), v: V() }; this.daze = 0; this.lean = V(); }
  // z: along the blow (+ = pushed back), side: -1..1 which way the head turns, gut: folds forward instead
  hit(power, side, gut, how = '') { const s = this.s, P = power * 1.35, R = (Math.random() - .5) * .5; const add = (n, x, y, z) => { s[n].v.x += x * P; s[n].v.y += y * P; s[n].v.z += z * P; };
    if (how === 'hitS') { add('hips', 1, side, side * 3); add('spine', 4, side * 2, side * 6); add('chest', 6, side * 3, side * 9); add('neck', 4, 0, side * 4); add('head', 5, -side * 3, side * 5); add('armL', 4, 0, side * 2); add('armR', 4, 0, side * 2); add('foreL', -7, 0, 0); add('foreR', -7, 0, 0); s.drop.v.y -= 1.5 * P; s.shift.v.x += side * 1.3 * P; s.shift.v.z -= .7 * P; }
    else if (how === 'hitU') { add('hips', -2.5, 0, 0); add('spine', -5, side, 0); add('chest', -8, side * 2, R); add('neck', -10, side * 2, 0); add('head', -15, side * 3, R * 3); add('armL', -4, 0, 6); add('armR', -4, 0, -6); s.drop.v.y += .5 * P; s.shift.v.z -= 1.6 * P; }
    else if (how === 'hitK') { add('hips', 3, side * 3, side * 4); add('spine', 4, side * 2, side * 2); add('chest', 6, side * 3, -side * 3); add('head', 3, 0, -side * 3); add('armL', -2, 0, 7); add('armR', -2, 0, -7); s.drop.v.y -= 3.0 * P; s.shift.v.x += side * 1.2 * P; }
    else if (gut) { add('hips', 1.5, side, 0); add('spine', 3.4, side * 2, 0); add('chest', 5.0, side * 2.5, R * 2); add('neck', 3.6, 0, 0); add('head', 2.4, side, R); add('armL', 4, 0, 2); add('armR', 4, 0, -2); add('foreL', -4, 0, 0); add('foreR', -4, 0, 0); s.drop.v.y -= 1.25 * P; s.shift.v.z -= 1.5 * P; }
    else { add('hips', -1.2, side * 2, 0); add('spine', -2.6, side * 4, R * 2); add('chest', -4, side * 6, -side * 2 + R); add('neck', -6, side * 9, -side * 3); add('head', -8, side * 14, -side * 5 + R * 3); add('armL', -3, side * 3, 3.5); add('armR', -3, side * 3, -3.5); add('foreL', 3, 0, 3); add('foreR', 3, 0, -3); s.drop.v.y -= .55 * P; s.shift.v.z -= 1.1 * P; s.shift.v.x += side * .5 * P; } }
  step(dt) { const k = Math.max(1, Math.ceil(dt * 120)), h = dt / k; for (let i = 0; i < k; i++) for (const n in SP) { const { x, v } = this.s[n], [K, D] = SP[n]; v.addScaledVector(x, -K * h).multiplyScalar(Math.exp(-D * h)); x.addScaledVector(v, h); } for (const n in SP) { const x = this.s[n].x, m = n === 'drop' || n === 'shift' ? .3 : 1.05; x.clampScalar(-m, m); } }
  put(W, o) { // absolute turns, so each bone gets its own
    const z = this.daze, tr = o.tired || 0, L = this.lean, br = Math.sin(o.time * (2.1 + tr * 2.4)) * (.012 + tr * .022); const T = (n, x, y, zz) => { const s = this.s[n]?.x; E.set(x + (s ? s.x : 0), y + (s ? s.y : 0), zz + (s ? s.z : 0)); const q = q1.setFromEuler(E); W[n].q.premultiply(q); };
    T('hips', L.x * .5 + z * .1, 0, L.z * .5); T('spine', L.x * .8 + z * .2 + tr * .06, 0, L.z * .8); T('chest', L.x + z * .34 + tr * .13 + br, z * .1 * Math.sin(o.time * 3), L.z); T('neck', L.x * .5 + z * .4 + tr * .1 + br * .5, 0, L.z * .5); T('head', z * .5 + tr * .06, z * .3 * Math.sin(o.time * 2.3), 0); const c = this.s.chest.x; for (const s of 'LR') { const sg = s === 'L' ? 1 : -1; E.set(c.x * .8 + L.x, c.y * .8, c.z * .8); W['clav' + s].q.premultiply(q1.setFromEuler(E)); T('arm' + s, c.x * .7 + z * .5 + tr * .12, c.y * .8, c.z * .7 - z * .2 * sg); T('fore' + s, c.x * .5 + z * .9 + tr * .16, c.y * .8, 0); W['hand' + s].q.premultiply(q1); W['ftw' + s].q.premultiply(q1); } W.jaw.q.copy(W.head.q); }
}
// feet: hold the spot on the mat until the body has moved too far, then take a step
export class Feet {
  constructor() { this.f = { L: { on: 0, x: 0, z: 0, ox: 0, oz: 0 }, R: { on: 0, x: 0, z: 0, ox: 0, oz: 0 } }; this.w = 0; }
  reset() { for (const s of 'LR') { const f = this.f[s]; f.on = 0; f.ox = f.oz = 0; } }
  // P: foot in the model before the locks; returns the spot to put it
  spot(s, P, low, tf, dt, out, hold) {
    const f = this.f[s], g = this.f[s === 'L' ? 'R' : 'L'], sn = Math.sin(tf.yaw), cs = Math.cos(tf.yaw), wx = tf.x + (P.x * cs + P.z * sn) * tf.k, wz = tf.z + (-P.x * sn + P.z * cs) * tf.k, down = low < (hold ? .16 : .045); let lift = 0; if (hold && !f.on && low < .07) { f.on = 1; f.x = wx + f.ox; f.z = wz + f.oz; }
    if (Math.hypot(wx - (f.wx ?? wx), wz - (f.wz ?? wz)) > .6) { f.on = 0; f.ox = f.oz = 0; } f.wx = wx; f.wz = wz;
    if (f.on) { const dx = f.x - wx, dz = f.z - wz, D = Math.hypot(dx, dz); if (!down || D > (hold ? .45 : g.on ? .17 : .34)) { f.on = 0; f.ox = dx; f.oz = dz; f.d0 = Math.max(.05, D); } else { f.ox = dx; f.oz = dz; } }
    if (!f.on) { const D = Math.hypot(f.ox, f.oz), e = Math.exp(-dt * 13); if (down && D > .03) lift = Math.sin(Math.min(1, D / (f.d0 || .2)) * Math.PI) * .07; f.ox *= e; f.oz *= e; if (down && D < .035) { f.on = 1; f.x = wx + f.ox; f.z = wz + f.oz; } }
    const X = f.ox / tf.k, Z = f.oz / tf.k; return out.set(P.x + X * cs - Z * sn, P.y + lift, P.z + X * sn + Z * cs);
  }
}
