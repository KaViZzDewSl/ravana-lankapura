// Tells our own server that somebody is playing (a random code, the kind of device, which part of the game), and when the game breaks. No name, no address, nothing from the PC.
import { isTV, isCast } from './tv.js'; import { lang } from './words.js';
const VER = typeof __VER__ === 'undefined' ? '0' : __VER__, rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => 'abcdefghijklmnopqrstuvwxyz234567'[x & 31]).join('');
export const device = () => { const u = navigator.userAgent; return isTV ? 'TV' : /iPhone|iPod/.test(u) ? 'iPhone' : /iPad/.test(u) || /Mac/.test(u) && navigator.maxTouchPoints > 1 ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'Linux'; };
export function beats(g) {
  if (isCast || !/\.pages\.dev$/.test(location.hostname)) return; const id = rnd(); let who = rnd(), last = 0, was = '', n = 0, t0 = performance.now(), fps = 0; try { who = localStorage.getItem('ravana-id') || who; localStorage.setItem('ravana-id', who); } catch { }
  const post = (p, b) => { try { fetch('/api/' + p, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).catch(() => { }); } catch { } };
  const scr = () => g.away ? 'pad' : g.mode === 'menu' || g.mode === 'load' ? 'menu' : g.school ? 'learn' : g.free ? 'free' : 'story';
  const say = end => { was = scr(); last = Date.now(); post('beat', { id, who, scr: was, dev: device(), lang: lang.v === 'si' ? 'si' : 'en', ver: VER, fps, q: g.set?.q | 0, cp: Number.isFinite(g.cp) ? g.cp : -1, tv: isTV || !!g.tv?.on, end }); };
  const f = () => { n++; requestAnimationFrame(f); }; requestAnimationFrame(f);
  setInterval(() => { const t = performance.now(); if (g.mode === 'play' && !document.hidden) fps = Math.round(n * 1000 / (t - t0)); n = 0; t0 = t; if (!document.hidden && (scr() !== was || Date.now() - last > 60000)) say(0); }, 6000); setTimeout(() => say(0), 1500);
  addEventListener('pagehide', () => say(1)); let e = 0; const bad = m => { if (m && e++ < 4 && !/ResizeObserver|Script error/.test(m)) post('error', { msg: String(m).slice(0, 300), dev: device(), ver: VER }); };
  addEventListener('error', v => bad((v.message || '') + ' ' + (v.error?.stack || '').split('\n')[1])); addEventListener('unhandledrejection', v => bad((v.reason?.message || v.reason || '') + ' ' + (v.reason?.stack || '').split('\n')[1]));
}
