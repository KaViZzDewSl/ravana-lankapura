// What stands kilometres away is only a few points on the screen: houses, people, pots and flowers there are not drawn until he comes nearer. The rock, the palace on it, the mountains and the sea always are.
import * as THREE from 'three';
const M = new THREE.Matrix4(), P = new THREE.Vector3();
export class Away {
  constructor(S, q) { this.S = S; this.t = 0; this.lim = [900, 1300, 1900, 2600][q.lv] || 900; this.off = new Set(); }
  free() { for (const m of this.off) m.layers.mask = m.userData.lay0; this.off.clear(); }
  hide(m, v) { const on = this.off.has(m); if (v === on) return; if (v) { m.userData.lay0 = m.layers.mask; m.layers.mask = 0; this.off.add(m); } else { m.layers.mask = m.userData.lay0; this.off.delete(m); } }
  far(m, c, lim) { const g = m.geometry; if (g.isInstancedBufferGeometry || m.userData.land) return false;
    if (m.isInstancedMesh) { const n = m.count, a = m.instanceMatrix.array, k = Math.max(1, n / 32 | 0); if (!n) return false; for (let i = 0; i < n; i += k) { const x = a[i * 16 + 12] + m.matrixWorld.elements[12], z = a[i * 16 + 14] + m.matrixWorld.elements[14]; if (Math.hypot(x - c.x, z - c.z) < lim + 120) return false; } return true; }
    const e = m.matrixWorld.elements; if (m.isSkinnedMesh) return Math.hypot(e[12] - c.x, e[14] - c.z) > lim; if (!m.frustumCulled) return false;
    if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, r = s.radius * m.matrixWorld.getMaxScaleOnAxis(); if (!(r < 170)) return false; P.copy(s.center).applyMatrix4(m.matrixWorld); const d = P.distanceTo(c) - r; return P.y > 130 ? r < 22 && d > lim * 1.5 : d > lim; }
  step(dt, cam, wide) { if ((this.t -= dt) > 0) return; this.t = .5; if (wide) { if (this.off.size) this.free(); return; } const c = cam.position, lim = this.lim * (1 + Math.max(0, c.y - 90) / 220); this.S.traverse(m => { if (m.isMesh && m.geometry) this.hide(m, this.far(m, c, lim * (this.off.has(m) ? .94 : 1))); }); }
}
