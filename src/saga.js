// Chapters two to five as the player lives them: painted pages with voices, and between them the deer hunt, the eagle, Hanuman and the war.
import { voyage, deep, march, ASHRAM, DECK } from './march.js'; import { storm, mountain, CAMP } from './night.js'; import { rise, shore } from './films.js'; import { battle, WAR } from './war.js'; import { finale } from './credits.js'; import { V, cl, mix, TAU, dampA } from './core.js'; import * as THREE from 'three';
import { L, Q, T, tx, KUMBHA } from './words.js'; import { SPOT } from './arch.js'; import { groundH, LAKE, VIL, waterY } from './land.js'; import { roc } from './roc.js'; import { ramaDuel } from './duel.js'; import { behind } from './behind.js'; import { hire, Arrows, GROVE, POSTS } from './cast.js'; import * as Snd from './snd.js';
const X = Object.assign(Q, {
  deer: ['රන් මුවා විදියට දුවන්න, ඊතලවලින් බේරෙන්න', 'You are the golden deer. Run through the lights, dodge the arrows'], jat: ['ජටායුගේ පහරවල් මඟහැර සූර්ය බල්ලම් යවන්න', 'Dodge Jatayu’s dives, then throw sun bolts when he tires'],
  hv: ['ගමේ සීතා දේවිය හොයන්න', 'Look for Sita in the village'], hc: ['ජල උද්‍යානය බලන්න', 'Search the water gardens'], hg: ['වැව අසල අශෝක උයනට යන්න', 'Go to the Ashoka grove by the lake'], ht: ['සීතා දේවියට කතා කරන්න', 'Speak to Lady Sita'], hf: ['මුරකරුවන් පරාජය කරන්න', 'Beat the guards of the grove'], hi: ['ඉන්ද්‍රජිත් සමඟ සටන් කරන්න', 'Fight Indrajit'], hb: ['මුර කුටි 7 ගිනි තියන්න', 'Set the seven watchtowers alight'], hw: ['වැවට පැනලා වලිගය නිවන්න', 'Dive into the lake to put out your tail'],
  wa: ['වානර හමුදාව නවත්තන්න', 'Hold back the vanara army'], wk: ['කුම්භකර්ණ වෙලා සටන් කරන්න', 'Fight as Kumbhakarna'], du: ['රාම සමඟ අන්තිම සටන', 'The last duel with Rama'] });
const MEN = { ij: ['ඉන්ද්‍රජිත්', 'Indrajit'], jt: ['ජටායු', 'Jatayu'], ra: ['රාම', 'Rama'], va: ['වානර සෙන්පති', 'Vanara chief'] };
// the way of the golden deer, from the village edge round the north of the lake
const WAY = [[-204, 116], [-178, 112], [-150, 124], [-160, 150], [-150, 186], [-166, 218], [-192, 236], [-176, 262], [-146, 250], [-126, 222], [-120, 184], [-124, 146]];
let wa;
const on = (x, z) => V(x, groundH(x, z, 1) + 1.2, z);
export function saga(g) {
  const u = g.ui, pg = (pages, need, o = {}) => ({ need, ...o, run: n => g.comic(pages, () => n(1)) });
  const boss = (b, name) => { g.boss = b; g.bcv = 1; u.on(u.boss, !!b); if (b) u.boss.querySelector('b').textContent = tx(name); };
  const wave = (n, L, o, then) => { const h = g.hero, L2 = g.foes(L); g.fight.start(L2, { max: o.max || 2, done: () => { if (o.line) g.line(o.line, 3); setTimeout(then, o.gap ?? 1500); } }); return L2; }, ring = (i, n, r) => { const h = g.hero.p, a = i / n * TAU + .4; return [h.x + Math.cos(a) * r, h.y, h.z + Math.sin(a) * r]; };
  const day = d => { g.dayS = d; }, rest = () => { const h = g.hero; h.hp = h.chip = 100; h.stam = 100; };
  return [
    /* ---------- two: the golden deer ---------- */
    pg([['02', 'a1', 1], ['03', 'a2', 2], ['03', 'a3', 1], ['03', 'a4', 2], ['03', 'a5', 3], ['03', 'a6', 1]], [], { cp: 11, title: Q.p2 }),
    { q: Q.p2, t: X.voy, cp: 30, at: on(-3340, -20), yaw: -1.9, put: 1, who: 'r', need: [], in: () => { day(.24); rest(); u.title(['බටහිර මුහුද', 'The western sea'], 3); Snd.music('f2', .9); }, run: n => voyage(g, n) },
    pg([['19', 'b1', 2], ['19', 'b2', 1], ['19', 'b3', 2]], ['deer'], { cp: 31 }),
    { q: Q.p2, t: X.deer, cp: 12, at: V(-226, 2, 118), yaw: 2.2, put: 1, who: 'deer', need: ['deer'], run: n => deerRun(g, n) },
    { q: Q.p2, t: X.hut, cp: 32, at: on(ASHRAM.x + 44, ASHRAM.z + 6), yaw: -1.6, put: 1, who: 'r', need: [], go: V(ASHRAM.x + 6, ASHRAM.y, ASHRAM.z + 2), r: 5, act: 1, in: () => { day(.28); rest(); u.title(['පංචවටී කැලය, ඉන්දියාව', 'Forest of Panchavati, India'], 3); const s = g.sita; s.show(true); s.g.position.set(ASHRAM.x + 5.4, g.world.ground(ASHRAM.x + 5.4, 140, ASHRAM.z - 1.4, 30), ASHRAM.z - 1.4); s.g.rotation.y = 1.4; g.sitS = 1; setTimeout(() => g.cur?.cp === 32 && g.line('u3', 5), 1500); } },
    pg([['04', 'b4', 2], ['05', 's1', 1], ['05', 's2', 2], ['05', 's3', 1], ['06', 's4', 3], ['06', 'j1', 1], ['06', 'j2', 2]], ['jatayu'], { cp: 13 }),
    { q: Q.p2, t: X.jat, cp: 14, need: ['jatayu'], who: 'r', run: n => roc(g, n, boss, MEN.jt) },
    pg([['06', 'j3', 1], ['18', 'g1', 2], ['18', 'g2', 1], ['18', 'g3', 3], ['18', 'g4', 2]], ['hanuman', 'ashoka', 'towers'], { cp: 15 }),
    /* ---------- three: Hanuman ---------- */
    pg([['07', 'h0', 3], ['07', 'h1', 1]], ['hanuman', 'ashoka', 'towers'], { title: Q.p3 }),
    { q: Q.p3, t: X.hv, cp: 16, at: V(-440, 1, 0), yaw: 1.57, put: 1, who: 'hanuman', need: ['hanuman', 'ashoka', 'towers'], go: V(VIL.x, VIL.y, VIL.z), r: 13, tip: 'soar', in() { day(.70); u.title(Q.p3); g.sita.show(true); sit(g); } },
    { q: Q.p3, t: X.hc, who: 'hanuman', go: SPOT.court, r: 12 },
    { q: Q.p3, t: X.hg, cp: 17, at: V(-266, 1, 66), yaw: 0, who: 'hanuman', need: ['hanuman', 'ashoka', 'towers'], go: GROVE, r: 11, in() { day(.71); g.sita.show(true); sit(g); } },
    { q: Q.p3, t: X.ht, who: 'hanuman', go: GROVE, r: 5, act: 1 },
    pg([['08', 'h2', 1], ['08', 'h3', 2], ['08', 'h4', 1], ['08', 'h5', 2], ['08', 'h6', 3]], ['hanuman', 'ashoka', 'indrajit'], { cp: 18 }),
    { q: Q.p3, t: X.hf, cp: 19, at: V(GROVE.x + 4, 2, GROVE.z - 14), yaw: 0, put: 1, who: 'hanuman', need: ['hanuman', 'ashoka', 'towers', 'indrajit'], tip: 'hv', in: () => { day(.72); g.sita.show(true); sit(g); rest(); }, run: n => { const M = g.men; wave(n, [0, 1, 3].map(i => [M[i], ...ring(i, 4, 8), { hp: 46 }]), { gap: 900 }, () => wave(n, [2, 4, 0, 1].map((k, i) => [M[k], ...ring(i, 4, 9), { hp: 50 }]), {}, () => n())); } },
    { q: Q.p3, t: X.hi, cp: 20, at: V(GROVE.x + 4, 2, GROVE.z - 14), yaw: 0, who: 'hanuman', need: ['hanuman', 'ashoka', 'towers', 'indrajit'], in: () => { day(.73); g.sita.show(true); sit(g); rest(); g.line('i1', 5); Snd.music('f1', 1); }, run: n => { const f = g.foes([[g.cast.indrajit, ...ring(0, 1, 7), { hp: 330, boss: 1, dmg: 15, reach: 2.4, k: 1.14, weak: 'after' }]]); boss(f[0], MEN.ij); g.fight.start(f, { max: 1, done() { } }); bolts(g, f[0], 5.5); until(g, () => f[0].hp < f[0].max * .16, () => { g.fight.live = false; g.fight.list = []; g.cast.indrajit.show(false); g.arr?.clear(); boss(null); n(); }); } },
    pg([['21', 'i2', 1], ['21', 'i3', 2], ['09', 'k1', 1], ['09', 'k2', 3], ['09', 'k3', 2], ['10', 'k4', 1]], ['hanuman', 'towers'], { cp: 21 }),
    { q: Q.p3, t: X.hb, cp: 22, at: V(-250, 2, 40), yaw: 0, put: 1, who: 'hanuman', need: ['hanuman', 'ashoka', 'towers'], tip: 'soar', in: () => { day(.76); rest(); g.burn = 1; Snd.music('f2', 1); }, run: n => torch(g, n) },
    { q: Q.p3, t: X.hw, who: 'hanuman', go: V(LAKE.x + 40, LAKE.y, LAKE.z), r: 44, wet: 1, in: () => { g.burn = 1; } },
    pg([['10', 'k5', 3]], [], { cp: 23, in: () => { g.burn = 0; g.dayS = .12; } }),
    /* ---------- four: the war ---------- */
    pg([['11', 'v1', 1], ['11', 'v2', 2], ['12', 'v3', 3]], ['rama', 'raksha', 'makara'], { title: Q.p4 }),
    { cp: 33, at: V(DECK.x1 - 12, 3, DECK.z), yaw: -1.57, put: 1, who: 'rama', need: ['rama', 'laksh', 'raksha', 'makara'], in: () => day(.60), run: n => g.play(rise(g), () => n(1)) },
    { q: Q.p4, t: X.mk, cp: 37, at: V(DECK.x1 - 12, 3, DECK.z), yaw: -1.57, put: 1, who: 'rama', need: ['rama', 'raksha', 'makara'], in: () => { day(.60); rest(); u.title(['රාම සේතුව', "Rama's bridge"], 2.4); }, run: n => deep(g, n, boss) },
    { cp: 38, at: on(-3262, 6), yaw: 1.57, put: 1, who: 'rama', need: ['rama', 'laksh', 'van0', 'van1'], in: () => day(.30), run: n => g.play(shore(g), () => n(1)) },
    { q: Q.p4, t: X.m1, cp: 34, at: on(-3230, 6), yaw: 1.57, put: 1, who: 'rama', need: ['rama', 'laksh', 'van0', 'van1', 'rak0', 'rak1', 'rak2', 'rak3', 'rakchief'], in: () => { day(.30); rest(); u.title(['ලංකාවේ කැලෑ', 'The jungles of Lanka'], 3); }, run: n => march(g, n, [[-3120, 14, 3], [-2985, 20, 4], [-2800, 40, 4], [-2630, 56, 2, 0, { n: 'ak', q: 'm1b', hp: 300, weak: 'after' }]], boss, { k: 'a', q: 'm1' }) },
    { q: Q.p4, t: X.m2, cp: 35, at: on(-2215, -650), yaw: .5, put: 1, who: 'rama', need: ['rama', 'laksh', 'van0', 'van1', 'rak0', 'rak1', 'rak2', 'rak3', 'rakchief'], in: () => { day(.58); rest(); }, run: n => march(g, n, [[-2130, -510, 3], [-2060, -420, 4], [-1985, -260, 4], [-1905, -105, 3, 0, { n: 'dh', q: 'm2b', hp: 380, weak: 'heavy' }]], boss, { k: 'b', q: 'm2', wx: 'thunder' }) },
    pg([['12', 'v4', 1], ['12', 'v5', 2]], ['van0', 'van1', 'van2', 'van3', 'van4', 'field'], { cp: 36, who: 'r' }),
    { q: Q.p4, t: X.wa, cp: 24, at: V(WAR.x + 26, 60, WAR.z), yaw: -1.57, put: 1, who: 'r', need: ['van0', 'van1', 'van2', 'van3', 'van4', 'field'], in: () => { day(.60); rest(); u.title(Q.p4); Snd.music('f1', 1); }, run: n => battle(g, n, { q: Q.p4, steps: [
      { q: 'w1', n: 90, tip: 'atk' }, { q: 'w2', n: 130, tip: 'wheel', pick: 'bolt', pr: 1, free: 1 }, { q: 'w3', go() { g.host && wa.chief('van2', ['නීල', 'Nila'], 300); } },
      { q: 'w4', n: 200, tip: 'soar', pick: 'sun', pr: 1, free: 1, go() { wa.quiet(); } }, { q: 'w5', n: 80, tip: 'wheel', pick: 'mind', pr: 1, free: 1, go() { wa.quiet(); } }, { q: 'w6', go() { wa.chief('van3', ['අංගද', 'Angada'], 380); } },
      { q: 'w7', n: 130, tip: 'wheel', pick: 'lift', pr: 1, free: 1, go() { wa.quiet(); } }, { q: 'w8', go() { Snd.music('f2', 1); wa.chief('van1', ['සුග්‍රීව', 'Sugriva'], 520, 2, 1.3); } }], set: a => { wa = a; } }) },
    pg([['13', 'w4', 1]], ['van0', 'van1', 'van2', 'van3', 'van4', 'kumbha'], { cp: 25 }),
    { q: Q.p4, t: X.wk, cp: 26, at: V(WAR.x + 22, 60, WAR.z), yaw: -1.57, put: 1, who: 'kumbha', need: ['van0', 'van1', 'van2', 'van3', 'van4', 'kumbha', 'field'], in: () => { day(.63); rest(); u.title(KUMBHA); Snd.music('f2', 1); }, run: n => battle(g, n, { q: Q.p4, giant: 1, men: [11200, 13400], steps: [{ q: 'k1', n: 220, tip: 'hv' }, { q: 'k2', go() { wa.chief('van2', ['නීල', 'Nila'], 420, 2); } }, { q: 'k3', n: 300, tip: 'atk' }], set: a => { wa = a; } }) },
    pg([['21', 'n1', 2], ['21', 'n2', 1]], ['rama', 'laksh', 'indrajit', 'rak0', 'rak1'], { cp: 39 }),
    { q: Q.p4, t: X.ni, cp: 40, at: on(WAR.x - 60, WAR.z), yaw: 1.57, put: 1, who: 'rama', need: ['rama', 'laksh', 'indrajit', 'rak0', 'rak1'], in: () => { day(.80); rest(); u.title(['ඉන්ද්‍රජිත්ගේ රාත්‍රිය', 'The night of Indrajit'], 3); }, run: n => storm(g, n, boss, MEN.ij) },
    { q: Q.p4, t: X.mt, cp: 41, at: on(CAMP.x + 6, CAMP.z - 4), yaw: -2.3, put: 1, who: 'hanuman', need: ['hanuman', 'rama', 'laksh'], tip: 'soar', in: () => { day(.80); rest(); }, run: n => mountain(g, n) },
    pg([['21', 'n9', 3], ['21', 'n10', 1], ['13', 'w5', 3], ['14', 'w6', 1], ['14', 'w7', 2]], [], { cp: 27, who: 'r' }),
    /* ---------- five: the last duel ---------- */
    pg([['15', 'd1', 2], ['15', 'd2', 1]], [], { title: Q.p5 }),
    { q: Q.p5, t: X.du, cp: 28, need: ['hanuman'], at: V(SPOT.court.x - 14, 0, 21), yaw: 1.57, put: 1, who: 'r', tip: 'parry', in: () => { day(.63); rest(); u.title(Q.p5); Snd.music('f1', 1); }, run: n => { armRama(g); ramaDuel(g, () => { g.slow(.2, 1); setTimeout(() => g.dark(.5).then(() => g.play(behind(g), () => { g.rama.show(false); n(); })), 900); }, boss, MEN.ra, bolts); } },
    pg([['24', 'x3', 2], ['16', 'd3', 3], ['16', 'd4', 2], ['16', 'd5', 1], ['16', 'z1', 2, null, { hush: 1 }], ['17', 'z2', 3], ['v1', 'z3', 1], ['v1', 'z4', 1, null, { year: 6 }], ['v1', 'z5', 1, null, { year: 2 }], ['v2', null, 1, null, { d: 6.6, song: .3, fx: [[3.2, 'bell', .8]] }], ['v2', null, 1, ['රාවණ නැගිට්ටා', 'Ravana has risen'], { d: 4.5 }], ['17', null, 1, ['සමාප්තයි', 'The end'], { d: 5 }]], [], { cp: 29 }),
    { run: () => finale(g).then(() => { g.cp = 0; g.save(); location.reload(); }) }];
}
const until = (g, ok, f) => { g.until = { ok, f }; };
// Sita under the tree, hands folded, looking at the ground
function sit(g) { const s = g.sita; s.g.position.set(GROVE.x + .6, g.world.ground(GROVE.x + .6, GROVE.y + 3, GROVE.z - 1.9, 2), GROVE.z - 1.9); s.g.rotation.y = Math.PI; g.sitS = 1; }
function armRama(g) { const r = g.rama; if (r.armed) return; r.armed = 1; r.hold(g.mkBlade()); }
const bolts = (g, f, t) => { g.arr ||= new Arrows(g); g.shot = { f, t: 3, every: t }; };
// everything that must happen each picture while a chapter runs
export function tend(g, dt, p) {
  if (g.until && g.mode === 'play' && g.until.ok()) { const f = g.until.f; g.until = null; g.shot = null; f(); }
  if (g.shot && g.fight.live && g.shot.f.alive) { const s = g.shot; if ((s.t -= dt) < 0) { s.t = s.every * (.8 + Math.random() * .5); const h = g.hero, a = s.f.a.bone('handR'); for (let i = 0; i < 3; i++) setTimeout(() => g.fight.live && g.arr.fire(a, V(h.p.x + h.v.x * .7 + (Math.random() - .5) * 2.6, h.p.y, h.p.z + h.v.z * .7 + (Math.random() - .5) * 2.6), 1.05, 1.5), i * 260); } }
  g.arr?.step(dt, p, () => { if (g.life.horse === g.cast?.deer) { g.cast.deer.sp *= .25; g.hurt(); g.shake(.6); g.snd('hurt'); g.runT += 2.5; } else { const h = g.hero; if (!/roll|step|air|soar/.test(h.st)) { h.damage(11); g.hurt(); g.shake(.5); g.snd('hurt'); } } });
  for (const k in g.cast || {}) { const a = g.cast[k]; if (a.tail && a.g.visible) a.tail.step(dt, g.now); else if (a.tail) a.tail.m.visible = false; }
  if (g.sitS && g.sita.g.visible) { g.sita.face(dt, 0, .35, 0, 0); g.sita.pose(dt, 'stand', { rest: 1 }); }
  const H = g.cast?.hanuman; if (g.burn && H?.g.visible) { const t = H.tail.tip; for (let i = 0; i < 3; i++) flame(g, t, .12, 1); } for (const w of g.lit7 || []) { if (Math.hypot(w.p.x - g.cam.position.x, w.p.z - g.cam.position.z) < 190) for (let i = 0; i < 2; i++) flame(g, V(w.p.x + (Math.random() - .5) * 2.4, w.p.y + 6.4 + Math.random() * 1.6, w.p.z + (Math.random() - .5) * 2.4), .3, 3.2); }
}
const flame = (g, p, r, k) => g.fx.put({ x: p.x + (Math.random() - .5) * r, y: p.y + (Math.random() - .5) * r, z: p.z + (Math.random() - .5) * r }, [(Math.random() - .5) * .5, 1.2 + Math.random() * 1.4 * Math.sqrt(k), (Math.random() - .5) * .5], .35 + Math.random() * .4, .10 * k, { c: Math.random() < .5 ? [5, 1.7, .3] : [3.4, .7, .12], g: -1.5, d: .8, gr: -.12 * k });
/* ---------- the golden deer ---------- */
function deerRun(g, n) { const D = g.cast.deer, h = g.hero, W = g.world, u = g.ui, P = WAY.map(([x, z]) => V(x, W.ground(x, 40, z, 60), z)); g.arr ||= new Arrows(g); g.rings0 ||= P.map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.1, .10, 10, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 2.6, .7) })); g.stage.S.add(m); return m; }); P.forEach((p, i) => { const m = g.rings0[i], q = P[i + 1] || p.clone().add(p).sub(P[i - 1]); m.visible = true; m.position.copy(p).y += 1.9; m.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); });
  g.horse0 ||= g.life.horse; g.life.horse = D; D.p.copy(h.p); D.o.copy(h.p); D.yaw = h.yaw; D.sp = 0; D.v.set(0, 0, 0); D.g.visible = true; h.set('ride'); g.dayS = .20; g.runT = 0; const r = g.rama; r.show(true); const R = h.p.clone().add(V(9, 0, -10)); R.y = W.ground(R.x, R.y + 3, R.z, 9); let i = 0, t0 = 3, ry = 0; const goal = g.cur.go = P[0].clone(); g.cur.r = -1; Snd.music('f2', .9); u.hint('ride'); g.tipT = g.now + 5;
  g.each = dt => { h.stam = 100; const p = D.p; goal.copy(P[i]); if (Math.hypot(p.x - P[i].x, p.z - P[i].z) < 4.4) { g.rings0[i].visible = false; g.fx.sparks(V(P[i].x, P[i].y + 1.8, P[i].z), 40, 2); g.snd('gate'); if (++i >= P.length) { stop(); return; } }
    /* the prince keeps coming, always behind, never tired */ const d = Math.hypot(p.x - R.x, p.z - R.z), s = cl((d - 9) * .8, 0, d > 26 ? 14 : 8.5); const a = Math.atan2(p.x - R.x, p.z - R.z); ry = dampA(ry, a, 6, dt); R.x += Math.sin(a) * s * dt; R.z += Math.cos(a) * s * dt; R.y = W.ground(R.x, R.y + 1.2, R.z, 2.5); r.g.position.copy(R); r.g.rotation.y = ry; r.ground = 1; r.pose(dt, 'stand', { v: s, rest: 1 }); if ((t0 -= dt) < 0) { t0 = 1.7 + Math.random() * .9; g.snd('swing', .5); const T = 1.15; g.arr.fire(r.bone('handL'), V(p.x + D.v.x * T * .92 + (Math.random() - .5) * 3, p.y, p.z + D.v.z * T * .92 + (Math.random() - .5) * 3), T, 2.1); } };
  const stop = g.unRun = () => { g.unRun = g.each = null; g.arr.clear(); for (const m of g.rings0) m.visible = false; r.show(false); D.g.visible = false; g.life.horse = g.horse0; h.set('free'); h.p.copy(D.p); h.v.set(0, 0, 0); if (i >= P.length) n(1); }; }
/* ---------- the burning tail ---------- */
function torch(g, n) { const T = g.cast.towers, u = g.ui; g.lit7 = []; for (const t of T) t.on = 0; const goal = g.cur.go = V(); g.cur.r = -1; let k = 0; const say = () => u.task(Q.p3, [`${X.hb[0]} (${k}/7)`, `${X.hb[1]} (${k}/7)`]); say();
  g.each = dt => { const p = g.hero.p, tip = g.cast.hanuman.tail.tip; let b = null, s = 1e9; for (const t of T) if (!t.on) { const d = Math.hypot(t.p.x - p.x, t.p.z - p.z); if (d < s) { s = d; b = t; } } if (b) { goal.copy(b.p).y += 3; if (s < 3.4 && p.y - b.p.y < 10) { b.on = 1; k++; g.lit7.push(b); g.snd('boom'); g.shake(.35); g.fx.sparks(V(b.p.x, b.p.y + 5, b.p.z), 70, 1); say(); if (k === 7) { g.each = null; setTimeout(n, 1500); } } } }; }
