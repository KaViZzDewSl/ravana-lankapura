// The opening film. It plays once per visit while the world is being built behind it, and anyone can pass it by.
// It always has its sound: where the browser wants a touch first, one touch on the painting starts film and sound together.
import * as Snd from './snd.js'; import { tx, T } from './words.js';
const W = { skip: ['මඟහරින්න', 'Skip'], go: ['පටන් ගන්න තිරය ඔබන්න', 'Touch to start'], key: ['පටන් ගන්න ඕනෑම key එකක් ඔබන්න', 'Press any key to start'] };
export function intro(game) {
  try { if (sessionStorage.getItem('film')) return; sessionStorage.setItem('film', 1); } catch { }
  const d = document.createElement('div'); d.className = 'intro'; d.innerHTML = `<video playsinline preload="auto" src="p/intro.mp4" disablepictureinpicture></video><div class="in-g" hidden><h1>${tx(T.title)}</h1><h2>${tx(T.sub)}</h2><button class="in-go">${tx(matchMedia('(pointer:coarse)').matches ? W.go : W.key)}</button><small>${tx(T.by)}</small></div><div class="in-b"><button data-back>${tx(W.skip)}</button></div>`; document.body.append(d); game.film = d;
  const v = d.querySelector('video'), gate = d.querySelector('.in-g'), skip = d.querySelector('[data-back]'); let done = 0, t0 = 0; v.volume = Math.min(1, game.set.music * 1.5);
  const end = () => { if (done) return; done = 1; clearTimeout(t0); removeEventListener('keydown', key, true); d.classList.add('gone'); game.film = null; const f = setInterval(() => { v.volume = Math.max(0, v.volume - .08); }, 40); setTimeout(() => { clearInterval(f); v.pause(); v.removeAttribute('src'); v.load(); d.remove(); }, 700); if (game.mode === 'menu') Snd.music('n-menu', .9); };
  const watch = () => { clearTimeout(t0); t0 = setTimeout(() => { if (!v.currentTime) end(); }, 9000); }, begin = () => { if (gate.hidden || done) return; gate.hidden = true; skip.hidden = false; Snd.start(); v.muted = false; v.currentTime = 0; watch(); v.play().catch(end); }, key = e => { if (!gate.hidden && !/^(Tab|Shift|Control|Alt|Meta)/.test(e.key)) { e.preventDefault(); e.stopPropagation(); begin(); } };
  v.onended = v.onerror = end; skip.onclick = e => { e.stopPropagation(); Snd.start(); end(); }; d.onclick = begin; addEventListener('keydown', key, true);
  watch(); v.play().then(() => skip.focus({ preventScroll: true })).catch(() => { clearTimeout(t0); if (done) return; gate.hidden = false; skip.hidden = true; gate.querySelector('button').focus({ preventScroll: true }); });
}
