// Getting the picture ready while the home screen or the first films are showing: shaders are handed to the graphics driver early so it
// can work on them on its own threads, pictures and shapes go up a few at a time, and nothing waits for the first real frame.
import * as THREE from 'three';
const nap = () => new Promise(r => setTimeout(r, 0));
export class Warm {
  constructor(g) { this.g = g; this.r = g.r; }
  // start the shaders of everything that is in the world by now
  early() { const { r, g } = this; r.setRenderTarget(g.post.main); r.compile(g.stage.S, g.cam); r.setRenderTarget(null); }
  // shadows are drawn with shaders of their own, which compile() knows nothing about: ask the shadow pass what it would draw
  shadows() { const { r, g } = this, S = g.stage.S, L = [], was = r.renderBufferDirect, fc = [], sun = g.stage.sun; S.traverse(o => { if (o.castShadow && o.frustumCulled) { fc.push(o); o.frustumCulled = false; } }); r.renderBufferDirect = (c, s, geo, m, o) => L.push([m, o]);
    try { const up = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = true; r.shadowMap.render([sun], S, g.cam); r.shadowMap.needsUpdate = up; } finally { r.renderBufferDirect = was; for (const o of fc) o.frustumCulled = true; }
    if (!L.length) return; const F = new THREE.Scene(); F.traverseVisible = () => { }; F.traverse = f => { for (const [m, o] of L) f(Object.create(o, { material: { value: m } })); }; r.setRenderTarget(sun.shadow.map); r.compile(F, g.cam, S); r.setRenderTarget(null); }
  // the steps that finish the picture: glow, shafts of light, colour
  post() { const { r, g } = this, P = g.post, m0 = P.mesh.material; for (const k of ['mB', 'mG', 'mR0', 'mR', 'mA', 'mAb', 'mD', 'mF']) if (P[k]) { P.mesh.material = P[k]; r.setRenderTarget(k === 'mF' ? null : P.b[0][0]); r.compile(P.S, P.cam); } P.mesh.material = m0; r.setRenderTarget(null); }
  async pictures() { const { r, g } = this, T = new Set(); g.stage.S.traverse(o => { for (const m of o.material ? [o.material].flat() : []) for (const k in m) if (m[k]?.isTexture && m[k].image && !m[k].isRenderTargetTexture) T.add(m[k]); }); let t = performance.now(); for (const x of T) { r.initTexture(x); if (performance.now() - t > 24) { await nap(); t = performance.now(); } } }
  // draw the world once, a handful of things at a time, so that no single moment is long
  async shapes() { const { r, g } = this, S = g.stage.S, K = S.children.filter(o => !o.isLight && o.visible); for (const o of K) o.visible = false; let i = 0; try { while (i < K.length) { const L = [], t = performance.now(); for (let n = 0; i < K.length && n < 24; n++) { K[i].visible = true; L.push(K[i++]); } r.setRenderTarget(g.post.main); r.render(S, g.cam); r.setRenderTarget(null); for (const o of L) o.visible = false; const q = performance.now() - t; if (q > 400) g.T.push('sh' + (i - L.length) + ':' + L.length + '=' + (q | 0)); if (q > 12) await nap(); } } finally { for (const o of K) o.visible = true; } }
  async ready() { const { r, g } = this; this.shadows(); this.post(); r.setRenderTarget(g.post.main); const p = r.compileAsync(g.stage.S, g.cam); r.setRenderTarget(null); await this.pictures(); await p; /* the shadow and finishing shaders too */ for (let i = 0; i < 1500 && !r.info.programs.every(q => q.isReady()); i++) await new Promise(f => setTimeout(f, 10)); }
}
