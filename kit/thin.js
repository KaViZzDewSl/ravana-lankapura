// Fewer triangles for the gear a fighter carries. Phones get about a tenth of what a PC draws; the outline stays the same.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { bakedIx } from '../src/baked.js';
export const thinReady = () => M.ready;
const count = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
export function thin(root, max, err = .03) {
  if (!M.supported) return; const L = []; root.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh && (!o.isSkinnedMesh || o.userData.own) && o.geometry?.attributes.position) L.push(o); });
  const seen = new Map(); let sum = 0; for (const o of L) sum += count(o.geometry); if (sum <= max) return; const k = max / sum;
  for (const o of L) { const g0 = o.geometry, n = count(g0); if (n < 90) continue; let g = seen.get(g0); if (!g) { g = g0.index ? g0.clone() : mergeVertices(g0, 1e-5); const p = g.attributes.position; let P = p.array; if (!(P instanceof Float32Array) || p.isInterleavedBufferAttribute || p.itemSize !== 3) { P = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { P[i * 3] = p.getX(i); P[i * 3 + 1] = p.getY(i); P[i * 3 + 2] = p.getZ(i); } }
      const I = new Uint32Array(g.index.array), want = Math.max(60, Math.floor(n * k)) * 3; const r = bakedIx(P, I, want, () => { let [r] = M.simplify(I, P, 3, want, err); if (r.length > want * 1.6) { const s = M.simplify(I, P, 3, want, err * 4)[0]; if (s.length > 60) r = s; } return r; });
      g.setIndex(new THREE.BufferAttribute(p.count > 65535 ? new Uint32Array(r) : new Uint16Array(r), 1)); g.userData = g0.userData; seen.set(g0, g); }
    o.geometry = g; }
}

// the body, hair and clothes that bend with it: the same points, fewer triangles between them
const SL = new WeakMap();
export function slim(meshes, k) { if (!M.supported) return; for (const o of meshes) { const g0 = o.geometry, n = g0.index ? g0.index.count : 0; if (!o.isSkinnedMesh || n < 9000 || /teeth|eye/.test(o.name)) continue; let e = SL.get(g0); if (!e) SL.set(g0, e = new Map()); let g = e.get(k); if (!g) { const p = g0.attributes.position; if (!(p.array instanceof Float32Array) || p.itemSize !== 3) continue; g = new THREE.BufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.morphAttributes = g0.morphAttributes; g.morphTargetsRelative = g0.morphTargetsRelative; g.userData = g0.userData; const r = bakedIx(p.array, g0.index.array, k, () => M.simplify(new Uint32Array(g0.index.array), p.array, 3, Math.floor(n * k / 3) * 3, .006)[0]); g.setIndex(new THREE.BufferAttribute(p.count > 65535 ? r : new Uint16Array(r), 1)); e.set(k, g); } o.geometry = g; } }
