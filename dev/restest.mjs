// how the automatic resolution behaves on phones of different speed. cost(k): ms for one picture at scale k
import { Res } from '../src/res.js';
const run = (name, cost, T = 1000 / 30, sec = 90) => { const P = { scale: 1, fit() { } }, r = new Res(P, true); r.fit(1290); let t = 0, ch = 0, last = P.scale, late = 0, n = 0, R = 7; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647; const log = []; while (t < sec * 1000) { const c = cost(P.scale, t) * (.95 + rnd() * .1), d = Math.max(T, Math.ceil(c / 16.67) * 16.67); r.frame(d, T); t += d; if (P.scale !== last) { ch++; last = P.scale; log.push((t / 1000 | 0) + 's:' + Math.round(P.scale * 1290)); } if (t > 30000) { n++; if (d > T * 1.3) late++; } } console.log(name.padEnd(34), 'ends at', Math.round(P.scale * 1290) + ' lines', '| late', (late / n * 100).toFixed(0) + '%', '|', log.join(' ')); };
run('fast phone', k => 6 + 14 * k * k);
run('middling phone', k => 8 + 45 * k * k);
run('slow phone', k => 10 + 90 * k * k);
run('slow for another reason', k => 45 + 4 * k * k);
run('gets hot after 40 s', (k, t) => (6 + 20 * k * k) * (t > 40000 ? 1.9 : 1));
run('loading hitches only', (k, t) => (t % 6000 < 40 ? 400 : 6 + 14 * k * k));
