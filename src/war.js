// The great battle on the plain of Lanka, played in stages: each one gives the king something only he can do.
import { V, cl, TAU } from './core.js'; import { L, Q, tx } from './words.js'; import { Host } from './host.js'; import { Blaze, Volley } from './fire.js'; import { at, BURN } from './places.js'; import { groundH } from './land.js'; import * as Snd from './snd.js'; import { hire } from './cast.js';
Object.assign(Q, {
  w1: ['සේනාව එක්ක ඉස්සරහට! වානරයන් පෙරළන්න', 'Forward with your army! Break the vanara line'],
  w2: ['බල රෝදය අරගෙන අකුණු තෝරන්න. සෙනඟ වැඩිම තැනට ගහන්න', 'Open the power wheel and pick Lightning. Hit where they stand thickest'],
  w3: ['සෙන්පති නීල පරාජය කරන්න', 'Beat Nila, captain of the fire'],
  w4: ['අහසට නැගලා ඇස් දෙකෙන් පේළි පුච්චන්න, මිටි පහරකින් බිමට එන්න', 'Take to the sky: burn their ranks with your eyes, then fall on them with your fist'],
  w5: ['මනස වසඟය: සතුරන්ව ඔබේ පැත්තට ගන්න', 'Mind control: win their soldiers over to your side'],
  w6: ['අංගද කුමරු පරාජය කරන්න', 'Beat Prince Angada'],
  w7: ['සිතින් එසවීමෙන් ඔවුන්ව අහසට විසි කරන්න', 'Lift them into the air with your mind'],
  w8: ['වානර රජු සුග්‍රීව පරාජය කරන්න', 'Beat Sugriva, king of the vanaras'],
  k1: ['යෝධයෙක් වගේ සේනාව මැදින් යන්න', 'Walk through their army like the giant you are'], k2: ['සෙන්පතියෝ තුන්දෙනා එකට එනවා', 'The three captains come at once'], k3: ['තව ඉස්සරහට! පහර දිගටම දෙන්න', 'Further in! Keep striking'] });
const N = { nila: ['නීල', 'Nila'], ang: ['අංගද', 'Angada'], sug: ['සුග්‍රීව', 'Sugriva'] }, SIDE = [['රාවණ සේනාව', 'Army of Ravana'], ['රාම සේනාව', 'Army of Rama']];
const BIGN = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
// everything the field needs; made once, kept until the war is over
export async function field(g) { if (g.host?.ready) return g.host; const h = g.host = new Host(g), tick = () => new Promise(r => setTimeout(r, 0)), lite = g.q.lite || g.q.tv; const r = [await hire(g, 'rak0')], v = [await hire(g, 'van0')]; if (!lite) v.push(await hire(g, 'van1')); if (g.men?.[0]) r.push(g.men[0]); await h.make({ r, v }, tick); return h; }
export const WAR = at('war');
function bar(g) { const u = g.ui, e = document.createElement('div'); e.className = 'warb'; e.innerHTML = `<div><b>${tx(SIDE[0])}</b><i></i></div><p><u></u></p><div><b>${tx(SIDE[1])}</b><i></i></div><small></small>`; (u.hud || u.root).append(e); const [a, b] = e.querySelectorAll('i'), w = e.querySelector('u'), s = e.querySelector('small'); let t = 0, last = ''; return { e, tick(dt, h, note) { if ((t -= dt) > 0) return; t = .2; a.textContent = BIGN(h.left[0]); b.textContent = BIGN(h.left[1]); w.style.transform = `scaleX(${(h.left[0] / Math.max(1, h.left[0] + h.left[1])).toFixed(3)})`; e.classList.toggle('off', !!g.boss); if (note !== last) s.textContent = last = note; } }; }
// o: who fights, how the field begins
export function battle(g, n, o) {
  const u = g.ui, hero = g.hero, h = g.host, c = V(WAR.x, 0, WAR.z), lv = g.q.tv ? 0 : g.q.lv, R = [62, 80, 105, 130][lv]; c.y = groundH(c.x, c.z);
  h.start({ at: c, dir: -Math.PI / 2, R, men: o.men || [15000, 15000], bias: o.bias ?? 1.15, scale: 5 }); h.K = [1, 1]; hero.pr = 100;
  const spots = BURN.map(b => ({ x: c.x + b[0], z: c.z + b[1], y: groundH(c.x + b[0], c.z + b[1]) + .6, s: 4.6 * b[3], w: 3 * b[3] })), some = spots, blaze = new Blaze(g, some), vol = new Volley(g, c, -Math.PI / 2, R, [70, 130, 240, 380][lv]), B = bar(g);
  let i = -1, T = 0, S, hitT = 0, base = 0, warnT = 0, dustT = 0, over = 0, note = ''; 
  h.onHit = (k, d) => { if (g.now < hitT || g.mode !== 'play' || hero.st === 'soar' || hero.fly0) return; hitT = g.now + (o.giant ? .9 : 1.5) * (.7 + Math.random() * .8); if (/roll|step|parry|block|ctr|cast/.test(hero.st)) { if (/parry|block/.test(hero.st)) { g.snd('clang', .6); g.fx.sparks(V(h.x[k], h.y[k] + 1.3, h.z[k]), 12, 0); } return; } if (d < 4) { hero.damage(o.giant ? .6 : 2); g.hurt(); g.snd('hit', .6); g.shake(.2); } };
  h.onOwn = k => { hero.gain(Math.min(14, k * (S?.free ? 5 : 1.4))); if (k > 3) { g.snd('boom', .8); g.shake(Math.min(.9, .25 + k * .02)); g.rumble?.(.6); } if (k > 11 && g.now - warnT > 2) { warnT = g.now; g.slow(.35, .35); u.title([`${k} දෙනෙක් පෙරළුණා!`, `${k} thrown down!`], 1.4); } };
  const ring = (a, r) => { const p = hero.p; return [p.x + Math.cos(a) * r, 900, p.z + Math.sin(a) * r]; };
  const guards = (more = 0) => { const V5 = ['van0', 'van1', 'van2', 'van3', 'van4'].map(k => g.cast[k]).filter(Boolean), m = lv ? 3 : 2, put = a => g.foes([[a, ...ring(Math.random() * TAU, 9), { hp: 40 }]])[0]; const F = V5.slice(0, m).map(put); g.fight.start(F, { max: o.giant ? 3 : 2, more, next: put, done() { } }); };
  const quiet = () => { g.fight.live = false; for (const f of g.fight.list) f.a.show(false); g.fight.list = []; g.fight.t.clear(); };
  const chief = (id, name, hp, extra = 1, k = 1.22) => { quiet(); const a = g.cast[id], F = g.foes([[a, ...ring(-Math.PI / 2 + Math.PI, 10), { hp, boss: 1, dmg: o.giant ? 9 : 14, reach: 2.5, k, weak: id === 'van2' ? 'heavy' : id === 'van3' ? 'air' : 'after' }], ...['van0', 'van4'].slice(0, extra).map((q, j) => [g.cast[q], ...ring(j * 2 + 1, 11), { hp: 44 }])]); g.boss = F[0]; g.bcv = 1; u.on(u.boss, true); u.boss.querySelector('b').textContent = tx(name); g.fight.start(F, { max: 2, done() { u.on(u.boss, false); g.boss = null; hero.gain(60); hero.hp = hero.chip = Math.min(100, hero.hp + 45); h.left[1] = Math.max(1200, h.left[1] - 1400); g.slow(.25, .9); over = 1; } }); Snd.play('horn', 1); u.title(name, 2.4); };
  /* whoever falls goes on from the stage he had reached */ const KEY = o.giant ? 'k' : 'w'; if (g.warAt?.k === KEY && g.warAt.i > 0) i = g.warAt.i - 1;
  const next = () => { if (++i >= o.steps.length) { g.warAt = null; finish(); return; } g.warAt = { k: KEY, i }; S = o.steps[i]; T = 0; over = 0; base = h.own; if (S.pr) hero.pr = 100; const t = Q[S.q]; u.task(o.q, t); u.title(t, 3.2); if (S.tip) { u.hint(S.tip); g.tipT = g.now + 9; } if (S.pick && powersHere(g, S.pick)) { hero.pick = S.pick; u.power?.(S.pick); } S.go?.(); };
  const A = { quiet, guards, chief };
  const finish = () => { quiet(); h.cheer = 1; h.left[1] = Math.min(h.left[1], 900); u.on(u.boss, false); u.title(['වානර සේනාව පස්සට!', 'The vanara army falls back!'], 3); Snd.play('horn', 1); g.each = null; setTimeout(() => g.dark(.6).then(() => { stop(); n(1); }), 2600); };
  const stop = () => { if (g.unRun === undo) g.unRun = null; undo(); };
  const undo = () => { g.each = null; h.stop(); h.cheer = 0; h.onHit = h.onOwn = null; blaze.free(); vol.free(); B.e.remove(); g.dayS = null; g.warK = 0; };
  g.unRun = undo; g.warK = 1; o.set?.(A);
  setTimeout(() => { if (h.live) { h.charge(); Snd.play('horn', 1); g.snd('boom', .7); } }, 1800);
  g.each = dt => { T += dt; if (hero.crown > 0 && S?.free) hero.pr = 100; if (S?.free) hero.pr = Math.min(100, hero.pr + 9 * dt); /* the numbers fall with the story, not faster */ const M = o.men || [15000, 15000], lo = 1 - (i + 1) / o.steps.length * .88; for (const s of [0, 1]) h.left[s] = Math.max(h.left[s], M[s] * (s ? lo : 1 - (1 - lo) * .6) | 0); const k = h.own - base; note = S?.n ? `${tx(['පෙරළුවා', 'Thrown'])} ${Math.min(k, S.n)}/${S.n}` : `${tx(['ඔබ පෙරළපු අය', 'Thrown by you'])}: ${BIGN(h.own)}`; B.tick(dt, h, note); if ((dustT -= dt) < 0) { dustT = .12; const a = (Math.random() - .5) * R; g.fx.put({ x: c.x + (Math.random() - .5) * 12 + h.push * h.fx, y: c.y + .5, z: c.z + a }, [(Math.random() - .5) * 2, .6, (Math.random() - .5) * 2], 2.4, 1.6, { c: [.40, .30, .20], a: .16, g: -.05, d: .6, gr: 1.4 }); }
    /* he stays on the field */ const d = Math.hypot(hero.p.x - c.x, hero.p.z - c.z); if (d > R * 1.25) { const q = R * 1.25 / d; hero.p.x = c.x + (hero.p.x - c.x) * q; hero.p.z = c.z + (hero.p.z - c.z) * q; }
    if (S.n ? k >= S.n : over) next(); else if (S.n && T > 26 && T % 26 < dt && S.tip) { u.hint(S.tip); g.tipT = g.now + 7; } };
  next(); return h;
}
const powersHere = (g, k) => (g.who || 'r') === 'r';
