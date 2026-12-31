// The end: names rolling up over the painted sky, then what happens in the age of machines.
import { tx, L } from './words.js'; import * as Snd from './snd.js'; import { Comic } from './comic.js';
Object.assign(L, {
  y1: [['යන්ත්‍ර යුගය', 'The age of machines'], 'පර්වතය ඇතුළෙන් තාපයක් එනවා. ජීවියෙක්.', 'There is heat inside the rock. Something is alive.'],
  y2: [['ඩ්‍රෝනය', 'Drone'], 'ස්කෑන් කරනවා. වයස: අවුරුදු දහස් ගාණයි. හදවත: ගැහෙනවා.', 'Scanning. Age: thousands of years. Heart: beating.'],
  y3: [['ඩ්‍රෝනය', 'Drone'], 'අනතුරුයි. ශක්තිය මනින්න බෑ.', 'Warning. The power cannot be measured.'] });
// [what, who] in both languages; a single entry is a line of its own, 1 before it makes it a heading
const ROLL = [
  { t: ['නිර්මාණය', 'Created by'], n: [['Yuwan Kavindu', 'Yuwan Kavindu']], big: 1 },
  { t: ['අදහස, කතාව සහ මෙහෙයවීම', 'Idea, story and direction'], n: [['Yuwan Kavindu', 'Yuwan Kavindu']] },
  { t: ['Coding', 'Coding'], n: [['AI coding agent එකක්, Yuwanගේ මඟපෙන්වීමෙන්', 'An AI coding agent, guided by Yuwan']] },
  { t: ['සංගීතය', 'Music'], n: [['මේ game එකටම හදපු සංගීතය', 'Score made for this game'], ['රාවණ තේමාව', 'The Ravana theme']] },
  { t: ['චිත්‍ර සහ චිත්‍රපට කොටස්', 'Paintings and films'], n: [['Google Flow', 'Google Flow']] },
  { t: ['හඬ', 'Voices'], n: [['Google Gemini', 'Google Gemini']] },
  { t: ['3D', '3D'], n: [['three.js', 'three.js'], ['MakeHuman (CC0)', 'MakeHuman (CC0)']] },
  { t: ['කතාවට පාදක වුණු මූලාශ්‍ර', 'The story is based on'], n: [['වාල්මීකි රාමායණය', 'The Ramayana of Valmiki'], ['ලංකාවේ රාවණ ජනකතා', 'The Ravana folk tales of Sri Lanka'], ['සක්විති රාවණ, අරිසෙන් අහුබුදු', 'Sakvithi Ravana, by Arisen Ahubudu']] },
  { t: ['ආභාසය ලැබුණු තැන්', 'Places that inspired it'], n: [['සීගිරිය', 'Sigiriya'], ['ලකේගල', 'Lakegala'], ['රිටිගල', 'Ritigala'], ['කෝනේශ්වරම්', 'Koneswaram'], ['උස්සන්ගොඩ', 'Ussangoda']] },
  { p: ['මේක concept එකක් විතරයි.', 'This is just a concept.'] }, { p: ['මම game developer කෙනෙක් නෙවෙයි.', "I'm not a game developer."] }, { p: ['සමහර තැන් හිතින් මවපු ඒවා. ඉතිහාසයත් කතාවත් මීට වෙනස් වෙන්න පුළුවන්.', 'Some of it is imagined, so history and the old tellings may differ.'], sm: 1 },
  { p: ['සෙල්ලම් කළාට ස්තූතියි', 'Thank you for playing'], end: 1 }];
export function roll(g) { const u = g.ui, e = document.createElement('div'); e.className = 'cr'; e.innerHTML = `<div class="crb" style="background-image:url(p/17.webp)"></div><div class="crw"><div class="crl"><h1>${tx(['රාවණ', 'RAVANA'])}</h1><h2>${tx(['ලංකාපුරයේ නැගිටීම', 'Rise of Lankapura'])}</h2>${ROLL.map(r => r.p ? `<p class="${r.end ? 'end' : r.sm ? 'sm' : ''}">${tx(r.p)}</p>` : `<section class="${r.big ? 'big1' : ''}"><h3>${tx(r.t)}</h3>${r.n.map(n => `<div>${tx(n)}</div>`).join('')}</section>`).join('')}</div></div><button class="skipc">${tx(['මඟ හරින්න', 'Skip'])}</button>`; u.root.insertBefore(e, u.root.querySelector('.sub')); u.say(null); Snd.music(null); setTimeout(() => e.isConnected && Snd.music('e-ravana', 1), 300);
  return new Promise(done => { const l = e.querySelector('.crl'), H = innerHeight, dist = H + l.offsetHeight - H * .42, v = Math.max(34, H * .062), T = dist / v * 1000, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let off = 0, a; const end = () => { if (off) return; off = 1; removeEventListener('keydown', key, true); clearInterval(pad); g.skipCr = null; const f = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }); f.onfinish = () => { e.remove(); done(); }; }; const key = k => { if (/Escape|Enter|Space/.test(k.code) || k.keyCode === 461 || k.keyCode === 10009) { k.preventDefault(); k.stopImmediatePropagation(); end(); } }; addEventListener('keydown', key, true); e.querySelector('.skipc').onclick = end; g.skipCr = end; const pad = setInterval(() => { for (const p of navigator.getGamepads?.() || []) if (p?.buttons[1]?.pressed || p?.buttons[9]?.pressed) end(); }, 90);
    if (still) { e.querySelector('.crw').style.overflow = 'auto'; e.classList.add('still'); return; } a = l.animate([{ transform: `translate3d(0,${H}px,0)` }, { transform: `translate3d(0,${H - dist}px,0)` }], { duration: T, easing: 'linear', fill: 'both' }); a.onfinish = () => setTimeout(end, 2600); }); }
// what comes after: machines look into the rock, he wakes, and the rock cannot hold him
export const AFTER = [
  ['v4', 'y1', 1, null, { year: 2, hush: 1, fx: [[.4, 'thunder', .4], [1.4, 'drone', 1], [3.6, 'drone', .8]] }],
  ['v5', 'y2', 1, null, { fx: [[.1, 'drone', .8], [.6, 'beep', 1], [1.8, 'beep', 1], [3.0, 'beep', 1]] }], ['v5', 'y3', 1, null, { fx: [[.2, 'alarm', 1], [1.0, 'alarm', 1], [1.8, 'alarm', 1]] }],
  ['v6', null, 1, null, { d: 11.5, fx: [[1.2, 'boom', .5], [2.85, 'boom', 1], [3.0, 'thunder', 1], [4.1, 'boom', .7], [6.4, 'yell', 1], [7.6, 'boom', .8]], shake: [2.85, 2.6] }], // the slow motion is made in the film itself, so it stays smooth
  ['v6', null, 1, ['රජතුමා ආපහු ඇවිත්', 'The king is back'], { d: 6 }]];
export async function after(g) { const u = g.ui; g.mode = 'comic'; g.comicOn = 1; g.C ||= new Comic(u); await g.C.play(AFTER, g); g.comicOn = 0; }
export async function finale(g) { const u = g.ui; g.mode = 'comic'; u.act(); u.on(u.hud, false); u.on(u.touch, false); u.hint(null); u.on(u.mark, false); u.on(u.boss, false); g.input.free(); Snd.air(0, 0, 0); await roll(g); await after(g); }
