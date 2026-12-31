// What a leg is allowed to do. Every pose, wherever it came from (capture, authored clip, IK, a fall), goes through here last.
import * as THREE from 'three';
import { basis } from './anim.js';
const R = Math.PI / 180, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), u = V(), l = V(), ax = V(), kn = V(), ref = V(), sd = V(), t = V(), P = V(), q = Q(), hi = Q(), cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const LIMITS = { knee: [0, 145], hip: { forward: 110, back: 35, side: 100 }, ankle: 45, pole: 60 }; // degrees
// what the rest pose looks like: the way the foot points, and the ankle angle that counts as zero
export const measure = (J, s) => { const v = n => V().set(...J[n + s]), foot = v('toe').sub(v('foot')).normalize(), shin = v('foot').sub(v('shin')).normalize(), thigh = v('shin').sub(v('leg')).normalize(), fwd = V().set(0, 0, 1).addScaledVector(thigh, -thigh.z).normalize(); return { foot, fwd, zero: Math.PI / 2 - foot.angleTo(shin) }; };
// the thigh stays inside a cone round "straight down from the pelvis": 110 degrees to the front, 35 to the back, an ellipse between
export function hipCone(pelvis, dir) { t.copy(dir).applyQuaternion(hi.copy(pelvis).invert()); const a = Math.acos(cl(-t.y, -1, 1)), h = Math.hypot(t.x, t.z); if (h < 1e-4) return a > 1.6 ? dir.set(0, 0, 1).applyQuaternion(pelvis) : dir; const x = t.x / h, z = t.z / h, m = R / Math.hypot(z / (z > 0 ? LIMITS.hip.forward : LIMITS.hip.back), x / LIMITS.hip.side); if (a <= m) return dir; return dir.set(x * Math.sin(m), -Math.cos(m), z * Math.sin(m)).applyQuaternion(pelvis); }
// where the knee may point. `ax` is hip to foot. Take the pelvis with its leg hanging straight down and its front facing forward, swing that leg the short way
// round to `ax`, and the front comes along: `ref`. It exists for every direction but straight up, which the hip cone rules out, so it never jumps.
// The wanted pole is flattened at right angles to `ax` and turned about it until it is no more than `max` degrees from `ref`: the knee can never swap sides
const DOWN = new THREE.Vector3(), sw = new THREE.Quaternion();
export function clampPole(pole, ax, pelvis, max) {
  DOWN.set(0, -1, 0).applyQuaternion(pelvis); sw.setFromUnitVectors(DOWN, ax); ref.set(0, 0, 1).applyQuaternion(pelvis).applyQuaternion(sw);
  pole.addScaledVector(ax, -pole.dot(ax)); if (pole.lengthSq() < 1e-8) return pole.copy(ref); pole.normalize(); sd.crossVectors(ax, ref); const a = Math.atan2(pole.dot(sd), pole.dot(ref)), m = max * R; if (Math.abs(a) <= m) return pole; /* past the limit it eases back to 0 at 180 degrees, so a pole that swings right round behind never makes the knee jump from one side to the other */ const b = Math.sign(a) * m * (Math.PI - Math.abs(a)) / (Math.PI - m); return pole.copy(ref).multiplyScalar(Math.cos(b)).addScaledVector(sd, Math.sin(b)); }
// W: world pose, s: side, G: { up, lo, l1, l2 } bones, M: measure(), low: [ankle, toe] heights over the sole, toe: length of the foot, floor: height of the ground or null
export function limitLeg(W, s, G, M, low, toe, floor, max = LIMITS.pole) {
  const A = W['leg' + s], K = W['shin' + s], F = W['foot' + s], T = W['toe' + s], turn = (n, r) => n.q.premultiply(r);
  u.copy(K.p).sub(A.p).normalize(); P.copy(u); hipCone(W.hips.q, u); if (P.dot(u) < .999999) { q.setFromUnitVectors(P, u); turn(A, q); turn(K, q); if (floor === null) { turn(F, q); turn(T, q); } K.p.sub(A.p).applyQuaternion(q).add(A.p); F.p.sub(A.p).applyQuaternion(q).add(A.p); }
  const lo = Math.sqrt(G.l1 * G.l1 + G.l2 * G.l2 - 2 * G.l1 * G.l2 * Math.cos(Math.PI - LIMITS.knee[1] * R)), hiL = (G.l1 + G.l2) * .998; P.copy(F.p);
  for (let i = 0; i < 2; i++) {
    if (floor !== null) { const y = Math.max(floor + low[0] - P.y, floor + low[1] - (P.y + u.copy(M.foot).applyQuaternion(F.q).y * toe)); if (y > 0) P.y += y; }
    ax.copy(P).sub(A.p); const d0 = ax.length() || 1e-4, d = cl(d0, lo, hiL); ax.divideScalar(d0);
    // which way the knee points now; a nearly straight leg has no opinion, so the thigh's own front decides
    u.copy(M.fwd).applyQuaternion(A.q); l.copy(K.p).sub(A.p); kn.copy(l).addScaledVector(ax, -l.dot(ax)); const b = kn.length() / G.l1, w = sm((b - .05) / .14); if (b > 1e-4) kn.multiplyScalar(w / (b * G.l1)); kn.addScaledVector(u, 1 - w); clampPole(kn, ax, W.hips.q, max);
    // law of cosines: the knee is always on the pole's side of the line from hip to foot, so flexion is 0 to 145 and never below 0
    const x = (G.l1 * G.l1 - G.l2 * G.l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, G.l1 * G.l1 - x * x)); K.p.copy(A.p).addScaledVector(ax, x).addScaledVector(kn, y); F.p.copy(A.p).addScaledVector(ax, d); P.copy(F.p);
    basis(u.copy(K.p).sub(A.p).normalize(), kn, q); A.q.copy(q).multiply(G.up); basis(l.copy(F.p).sub(K.p).normalize(), kn, q); K.q.copy(q).multiply(G.lo);
    u.copy(M.foot).applyQuaternion(F.q); const e = Math.PI / 2 - u.angleTo(l) - M.zero, m = LIMITS.ankle * R; if (Math.abs(e) > m) { sd.crossVectors(u, l); if (sd.lengthSq() > 1e-6) { q.setFromAxisAngle(sd.normalize(), Math.sign(e) * m - e); turn(F, q); turn(T, q); } } else if (floor === null) break;
  }
  // moving the knee moved the thigh as well: one last look at the hip, and the whole leg turns with it
  u.copy(K.p).sub(A.p).normalize(); P.copy(u); hipCone(W.hips.q, u); if (P.dot(u) < .99999) { q.setFromUnitVectors(P, u); for (const n of [A, K, F, T]) turn(n, q); K.p.sub(A.p).applyQuaternion(q).add(A.p); F.p.sub(A.p).applyQuaternion(q).add(A.p); }
}
// closest points of two segments: [distance, place on the first, place on the second]
const d1 = V(), d2 = V(), r0 = V(); export function segseg(p1, q1, p2, q2, n) { d1.copy(q1).sub(p1); d2.copy(q2).sub(p2); r0.copy(p1).sub(p2); const a = d1.lengthSq() || 1e-9, e = d2.lengthSq() || 1e-9, f = d2.dot(r0), c = d1.dot(r0), b = d1.dot(d2), k = a * e - b * b; let s = k > 1e-9 ? cl((b * f - c * e) / k, 0, 1) : 0, v = (b * s + f) / e; if (v < 0) { v = 0; s = cl(-c / a, 0, 1); } else if (v > 1) { v = 1; s = cl((b - c) / a, 0, 1); } n.copy(p1).addScaledVector(d1, s).sub(p2).addScaledVector(d2, -v); return [n.length(), s, v]; }
