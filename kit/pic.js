// Pictures for surfaces, unpacked away from the main thread, so the game never stops to unpack one. Old browsers get the ordinary way.
import * as THREE from 'three';
const T = new THREE.TextureLoader(), OK = typeof createImageBitmap === 'function'; export const PIC = { half: 0, flat: 0, open: new Set() };
// once a picture is on the graphics card its unpacked copy is only a burden on the phone's memory
export const freePics = r => { for (const t of PIC.open) if (r.properties.get(t).__version === t.version) { t.image.close?.(); PIC.open.delete(t); } };
// a picture that was given back, unpacked small once more for whoever has to look at its colours
export const again = async (t, w = 512) => { if (!t?.image || t.image.width || !t.userData.url) return t?.image || null; try { const b = await (await fetch(t.userData.url)).blob(); return await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: w, resizeHeight: w }); } catch { return null; } };
export function picture(url, done, bad) {
  if (!OK) return T.load(url, done, undefined, bad); const t = new THREE.Texture(); t.flipY = false; t.userData.url = url; const o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  fetch(url).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(async b => { let i; try { i = await createImageBitmap(b, o); } catch { return new Promise((r, j) => T.load(url, q => { t.flipY = true; t.image = q.image; t.needsUpdate = true; r(); }, undefined, j)); } /* weak phones: big pictures at half size */ if (PIC.half && i.width > 512 && !/noise/.test(url)) { const s = await createImageBitmap(i, { resizeWidth: i.width >> 1, resizeHeight: i.height >> 1, resizeQuality: 'medium', premultiplyAlpha: 'none' }).catch(() => null); if (s) { i.close(); i = s; } } t.image = i; t.needsUpdate = true; PIC.open.add(t); }).then(() => done?.(t)).catch(e => { console.error('picture ' + url, e); bad?.(e); });
  return t;
}
