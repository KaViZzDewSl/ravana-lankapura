// The guest book of the game: who is playing, feedback, faults, and the owner's page. One small database inside Cloudflare.
// The admin password is the secret ADMIN_KEY of this Worker (tools/admin-password.cmd). No address of a visitor is ever stored, only a code that changes every day.
import { DurableObject } from 'cloudflare:workers';
const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h } });
const now = () => Date.now() / 1000 | 0, DAY = 86400, LK = 19800, day0 = t => Math.floor((t + LK) / DAY) * DAY - LK; // days start at midnight in Sri Lanka
const LIVE = 150, KEEP = 90 * DAY, enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const pick = (v, list, d = 'other') => list.includes(v) ? v : d, int = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || 0)), text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n) : '';
const DEV = ['iPhone', 'iPad', 'Android', 'Windows', 'Mac', 'Linux', 'TV'], SCR = ['menu', 'story', 'free', 'learn', 'pad', 'site'], VER = v => /^\d{1,15}$/.test(v) ? String(v) : '', CC = q => { const c = q.headers.get('x-cc') || ''; return /^[A-Z]{2}$/.test(c) ? c : '??'; };
const hmac = async (key, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const COOKIE = '__Host-ravana', LONG = 7 * DAY;
export class Book extends DurableObject {
  constructor(c, e) { super(c, e); this.since = now(); this.sql = c.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS play (id TEXT PRIMARY KEY, who TEXT, first INTEGER, seen INTEGER, gone INTEGER, beats INTEGER, scr TEXT, played INTEGER, dev TEXT, lang TEXT, cc TEXT, ver TEXT, fps INTEGER, q INTEGER, cp INTEGER, tv INTEGER);
      CREATE INDEX IF NOT EXISTS play_seen ON play (seen); CREATE INDEX IF NOT EXISTS play_who ON play (who, first);
      CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY, at INTEGER, kind TEXT, stars INTEGER, body TEXT, name TEXT, lang TEXT, dev TEXT, cc TEXT, done INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS err (sig TEXT PRIMARY KEY, msg TEXT, n INTEGER, first INTEGER, last INTEGER, ver TEXT, dev TEXT); CREATE TABLE IF NOT EXISTS hits (k TEXT, at INTEGER); CREATE INDEX IF NOT EXISTS hits_k ON hits (k, at); CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);`);
    if (!this.get("SELECT v FROM meta WHERE k='salt'")) this.sql.exec("INSERT INTO meta VALUES ('salt',?)", hex(crypto.getRandomValues(new Uint8Array(24)))); this.salt = this.get("SELECT v FROM meta WHERE k='salt'").v; }
  all(s, ...p) { return this.sql.exec(s, ...p).toArray(); } get(s, ...p) { return this.all(s, ...p)[0]; }
  // how often one address did a thing
  async often(q, what, span) { const t = now(), k = what + ':' + (await hmac(this.salt, day0(t) + (q.headers.get('x-ip') || ''))).slice(0, 24); return { n: this.get('SELECT count(*) n FROM hits WHERE k=? AND at>?', k, t - span).n, add: () => { this.sql.exec('INSERT INTO hits VALUES (?,?)', k, t); this.sql.exec('DELETE FROM hits WHERE at<?', t - DAY); } }; }
  async beat(q, b) {
    if (!/^[a-z0-9]{16}$/.test(b.id || '') || !/^[a-z0-9]{16}$/.test(b.who || '')) return J({ ok: 0 }, 400);
    const t = now(), old = this.get('SELECT seen,scr,gone FROM play WHERE id=?', b.id), scr = pick(b.scr, SCR, 'menu'), end = b.end ? 1 : 0; if (old && !end && !old.gone && t - old.seen < 5 && old.scr === scr) return J({ ok: 1 });
    if (!old) { const h = await this.often(q, 'new', 3600); if (h.n >= 60) return J({ ok: 0 }, 429); h.add(); }
    const on = old && !old.gone && /story|free|learn|pad/.test(old.scr) ? Math.min(90, t - old.seen) : 0; // seconds spent in the game itself
    this.sql.exec(`INSERT INTO play VALUES (?1,?2,?3,?3,?4,1,?5,0,?6,?7,?8,?9,?10,?11,?12,?13) ON CONFLICT(id) DO UPDATE SET seen=?3,gone=?4,beats=beats+1,scr=?5,played=played+?14,lang=?7,fps=CASE WHEN ?10>0 THEN ?10 ELSE fps END,q=?11,cp=max(cp,?12),tv=max(tv,?13)`,
      b.id, b.who, t, end, scr, pick(b.dev, DEV), pick(b.lang, ['en', 'si'], 'en'), CC(q), VER(b.ver), int(b.fps, 0, 240), int(b.q, 0, 5), int(b.cp, -1, 60), b.tv ? 1 : 0, on);
    if (Math.random() < .003) this.sql.exec('DELETE FROM play WHERE seen<?', t - KEEP); return J({ ok: 1 });
  }
  async oops(q, b) {
    const msg = text(b.msg, 300).replace(/\?[^\s)]*/g, ''); if (!msg) return J({ ok: 0 }, 400); const h = await this.often(q, 'err', 3600); if (h.n >= 10) return J({ ok: 0 }, 429); h.add(); const sig = (await hmac('err', msg)).slice(0, 16), t = now();
    if (this.get('SELECT count(*) n FROM err').n > 300) this.sql.exec('DELETE FROM err WHERE sig IN (SELECT sig FROM err ORDER BY last LIMIT 50)');
    this.sql.exec('INSERT INTO err VALUES (?1,?2,1,?3,?3,?4,?5) ON CONFLICT(sig) DO UPDATE SET n=n+1,last=?3,ver=?4,dev=?5', sig, msg, t, VER(b.ver), pick(b.dev, DEV)); return J({ ok: 1 });
  }
  async feedback(q, b) {
    if (b.web) return J({ ok: 1 }); // a field people cannot see: only programs fill it in
    const body = text(b.body, 1000), t = now(); if (body.length < 3) return J({ ok: 0, why: 'short' }, 400); const h = await this.often(q, 'fb', 3600); if (h.n >= 5 || this.get('SELECT count(*) n FROM feedback WHERE at>?', t - DAY).n >= 500) return J({ ok: 0, why: 'many' }, 429);
    h.add(); this.sql.exec('INSERT INTO feedback (at,kind,stars,body,name,lang,dev,cc) VALUES (?,?,?,?,?,?,?,?)', t, pick(b.kind, ['good', 'bug', 'idea'], 'good'), int(b.stars, 0, 5), body, text(b.name, 40), pick(b.lang, ['en', 'si'], 'en'), pick(b.dev, DEV), CC(q)); return J({ ok: 1 });
  }
  /* ---- the owner's page ---- */
  async inside(q) { const m = new RegExp(COOKIE + '=(\\d+)\\.([0-9a-f]{64})').exec(q.headers.get('cookie') || ''); return !!m && +m[1] > now() && same(m[2], await hmac(this.env.ADMIN_KEY, 'admin ' + m[1])); }
  async login(q, b) {
    const h = await this.often(q, 'login', 900); if (h.n >= 8) return J({ ok: 0, why: 'many' }, 429); if (typeof b.key !== 'string' || !same(await hmac('login', b.key), await hmac('login', this.env.ADMIN_KEY))) { h.add(); return J({ ok: 0, why: 'wrong' }, 401); }
    const e = now() + LONG; return J({ ok: 1 }, 200, { 'set-cookie': `${COOKIE}=${e}.${await hmac(this.env.ADMIN_KEY, 'admin ' + e)}; Path=/; Max-Age=${LONG}; HttpOnly; Secure; SameSite=Strict` });
  }
  stats(q) {
    const t = now(), d = day0(t), from = d - 13 * DAY, G = "scr!='site'", top = (c, w = G) => this.all(`SELECT ${c} k,count(DISTINCT who) n FROM play WHERE first>=? AND ${w} GROUP BY ${c} ORDER BY n DESC LIMIT 12`, from);
    const D = this.all(`SELECT (first+${LK})/86400 d,sum(${G}) opens,count(DISTINCT CASE WHEN ${G} THEN who END) people,sum(scr='site') site,sum(played) played FROM play WHERE first>=? GROUP BY d`, from);
    const E = this.all(`SELECT first,seen,gone FROM play WHERE seen>=? AND ${G} LIMIT 20000`, d).flatMap(x => [[Math.max(d, x.first), 1], [x.seen + (x.gone ? 1 : 60), -1]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), hours = Array(24).fill(0); let c = 0, i = 0; for (let h = 0; h < 24 && d + h * 3600 <= t; h++) { hours[h] = c; while (i < E.length && E[i][0] < d + (h + 1) * 3600) { c += E[i++][1]; hours[h] = Math.max(hours[h], c); } }
    const days = Array.from({ length: 14 }, (_, k) => { const n = (from + LK) / DAY + k, x = D.find(y => y.d === n) || {}; return { d: n, opens: x.opens || 0, people: x.people || 0, site: x.site || 0, played: x.played || 0 }; });
    return J({ t, day: d, live: this.all('SELECT scr,dev,count(*) n FROM play WHERE seen>? AND gone=0 GROUP BY scr,dev', t - LIVE), days, hours, peak: Math.max(...hours),
      all: this.get(`SELECT count(*) opens,count(DISTINCT who) people,sum(played) played FROM play WHERE ${G}`), back: this.get(`SELECT count(*) n FROM (SELECT who FROM play WHERE ${G} GROUP BY who HAVING max(first)-min(first)>43200)`).n,
      dev: top('dev'), cc: top('cc'), lang: top('lang'), q: top('q'), cp: top('cp', G + ' AND cp>=0'), ver: top('ver'), tv: this.get('SELECT count(*) n FROM play WHERE first>=? AND tv=1', from).n,
      fps: this.all(`SELECT dev k,round(avg(fps)) f,count(*) n FROM play WHERE first>=? AND fps>0 GROUP BY dev ORDER BY n DESC`, from),
      fb: this.get('SELECT count(*) n,sum(done=0) fresh,avg(nullif(stars,0)) stars,sum(stars>0) rated FROM feedback'), list: this.all('SELECT * FROM feedback ORDER BY done,at DESC LIMIT 100'), err: this.all('SELECT * FROM err ORDER BY last DESC LIMIT 30'),
      used: this.get('SELECT coalesce(sum(beats),0) n FROM play WHERE seen>=?', Math.floor(t / DAY) * DAY).n, size: this.sql.databaseSize, up: t - this.since, colo: q.headers.get('x-colo') || '' });
  }
  async fetch(q) {
    const p = new URL(q.url).pathname; let b; try { b = JSON.parse(await q.text() || '{}'); if (!b || typeof b !== 'object') throw 0; } catch { return J({ ok: 0 }, 400); }
    try {
      if (p === '/api/beat') return await this.beat(q, b); if (p === '/api/feedback') return await this.feedback(q, b); if (p === '/api/error') return await this.oops(q, b); if (!p.startsWith('/api/admin/')) return J({ ok: 0 }, 404);
      const K = this.env.ADMIN_KEY; if (!K || K.length < 12) return J({ ok: 0, why: 'nokey' }, 503); if (p === '/api/admin/login') return await this.login(q, b); if (p === '/api/admin/logout') return J({ ok: 1 }, 200, { 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` });
      if (!await this.inside(q)) return J({ ok: 0, why: 'login' }, 401); if (p === '/api/admin/stats') return this.stats(q);
      if (p === '/api/admin/done') { this.sql.exec('UPDATE feedback SET done=? WHERE id=?', b.done ? 1 : 0, b.id | 0); return J({ ok: 1 }); } if (p === '/api/admin/delete') { this.sql.exec('DELETE FROM feedback WHERE id=?', b.id | 0); return J({ ok: 1 }); } if (p === '/api/admin/clear-errors') { this.sql.exec('DELETE FROM err'); return J({ ok: 1 }); }
      return J({ ok: 0 }, 404);
    } catch (e) { console.log(p, e.message); return J({ ok: 0, why: 'server' }, 500); }
  }
}
