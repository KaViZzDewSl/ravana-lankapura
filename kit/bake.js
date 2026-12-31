// Joins the small fixed pieces that sit on one parent and share a paint into one mesh. It looks the same and costs one draw instead of thirty.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const sig = m => { const c = q => q && q.isColor ? q.getHexString() : q; return [m.type, c(m.color), c(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.side, m.transparent, m.opacity, m.map?.uuid, m.normalMap?.uuid, m.flatShading, m.vertexColors, m.blending, m.depthWrite, m.isShaderMaterial || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile ? m.uuid : ''].join('|'); };
export function bake(root, keep = new Set()) {
  let cut = 0; const nodes = []; root.traverse(o => nodes.push(o));
  for (const P of nodes) {
    const B = new Map(); for (const o of P.children) { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.children.length || keep.has(o) || Array.isArray(o.material) || !o.visible || o.morphTargetInfluences?.length || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) continue; o.updateMatrix(); if (o.matrix.determinant() <= 0) continue; const g = o.geometry, k = sig(o.material) + '#' + o.castShadow + o.receiveShadow + o.renderOrder + '#' + Object.keys(g.attributes).sort().map(n => n + g.attributes[n].itemSize).join(); (B.get(k) || B.set(k, []).get(k)).push(o); }
    for (const L of B.values()) { if (L.length < 2) continue; const G = mergeGeometries(L.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.morphAttributes = {}; return g.applyMatrix4(o.matrix); })); if (!G) continue; const m = new THREE.Mesh(G, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.renderOrder = L[0].renderOrder; P.remove(...L); P.add(m); cut += L.length - 1; }
  }
  return cut;
}
// everything a fighter's code still holds by name must stay a piece of its own
export const held = (...os) => { const S = new Set(), go = (v, d) => { if (!v || typeof v !== 'object' || d > 2) return; if (v.isObject3D) S.add(v); else if (Array.isArray(v)) v.forEach(q => go(q, d + 1)); else if (Object.getPrototypeOf(v) === Object.prototype) Object.values(v).forEach(q => go(q, d + 1)); }; os.forEach(o => Object.values(o || {}).forEach(v => go(v, 0))); return S; };
