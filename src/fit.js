// One answer to "how big is the screen". Browsers count it in different ways (with or without their bars, before or after turning), so the picture, the buttons and the marks all ask here.
// w, h = what can be seen; b = the strip under a see-through bar at the bottom of a phone browser: the picture goes on there, nothing to read or press does
import { isTV } from './tv.js';
export const FIT = { w: 0, h: 0, b: 0 }; let probe;
export function fit() {
  const D = document.documentElement; if (!probe && document.body) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none'; document.body.append(probe); }
  const w = innerWidth, tall = innerHeight >= w; let h = innerHeight, b = isTV ? 0 : Math.min(160, Math.max(0, (probe?.offsetHeight || h) - h));
  // from the home screen an iPhone gives the page the whole glass but sometimes says it is shorter
  if (navigator.standalone && window.top === window) { const s = tall ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height); if (s > h && s - h <= 120) h = s; b = 0; }
  if (w === FIT.w && h === FIT.h && b === FIT.b || !w || !h) return false; Object.assign(FIT, { w, h, b });
  const S = D.style, k = tall ? Math.min(1.2, Math.max(.66, w / 470)) : Math.min(1.25, Math.max(.76, h / 400)); S.setProperty('--vh', h / 100 + 'px'); S.setProperty('--H', h + 'px'); S.setProperty('--hb', b + 'px'); S.setProperty('--fs', k.toFixed(3)); return true;
}
