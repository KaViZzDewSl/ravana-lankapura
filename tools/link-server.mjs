// The meeting place of a TV that shows the game and the phone that steers it. What one sends is handed to the other at once.
import crypto from 'crypto'; import os from 'os';
const tvs = new Map(), pads = new Set(), MAX = 1 << 16;
export const lan = () => Object.values(os.networkInterfaces()).flat().filter(l => l.family === 'IPv4' && !l.internal).map(l => l.address).sort((a, b) => /^192\.168\./.test(b) - /^192\.168\./.test(a));
const frame = (op, d) => { const n = d.length, h = n < 126 ? Buffer.from([128 | op, n]) : Buffer.from([128 | op, 126, n >> 8, n & 255]); return Buffer.concat([h, d]); };
class Peer {
  constructor(s) { this.s = s; this.b = Buffer.alloc(0); this.seen = Date.now(); s.setNoDelay(true); s.setTimeout(0); s.on('data', d => { try { this.feed(d); } catch { this.end(); } }); s.on('error', () => this.end()); s.on('close', () => this.end()); }
  raw(op, d) { if (!this.dead && this.s.writable) this.s.write(frame(op, d)); }
  // a gamepad packet is worth nothing once a newer one exists, so none are piled up behind a slow Wi-Fi
  bin(d) { if (this.s.writableLength < 2048) this.raw(2, d); }
  json(o) { this.raw(1, Buffer.from(JSON.stringify(o))); }
  feed(d) { this.seen = Date.now(); this.b = this.b.length ? Buffer.concat([this.b, d]) : d; for (;;) { const b = this.b; if (b.length < 2) return; const op = b[0] & 15; let n = b[1] & 127, at = 2; if (!(b[1] & 128) || n === 127 || !(b[0] & 128)) return this.end(); if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); at = 4; } if (n > MAX) return this.end(); if (b.length < at + 4 + n) return; const k = b.subarray(at, at + 4), p = Buffer.from(b.subarray(at + 4, at + 4 + n)); for (let i = 0; i < n; i++) p[i] ^= k[i & 3]; this.b = b.subarray(at + 4 + n); if (op === 8) return this.end(); if (op === 9) this.raw(10, p); else if (op === 1) this.text?.(p); else if (op === 2) this.data?.(p); } }
  end() { if (this.dead) return; this.dead = 1; try { this.s.destroy(); } catch { } this.gone?.(); }
}
const join = (pad, tv) => { if (tv.pad && tv.pad !== pad) { tv.pad.tv = null; tv.pad.json({ t: 'taken' }); tv.pad.off = 1; } pad.tv = tv; pad.off = 0; tv.pad = pad; pad.json({ t: 'on', code: tv.code }); tv.json({ t: 'pad' }); };
// one TV in the house: no questions asked. More than one: the phone chooses by the number on the screen
const find = pad => { if (pad.tv || pad.off) return; const all = [...tvs.values()]; const w = pad.want && tvs.get(pad.want); if (w) return join(pad, w); if (all.length === 1 && !all[0].pad) return join(pad, all[0]); pad.json({ t: 'tvs', list: all.map(t => t.code) }); };
const hello = (p, q, port) => {
  p.json({ t: 'hi', ips: lan(), port });
  if (q.get('as') === 'tv') { let c = q.get('code'); if (!/^\d{4}$/.test(c || '') || tvs.has(c)) do c = String(1000 + crypto.randomInt(9000)); while (tvs.has(c)); p.code = c; tvs.set(c, p); p.json({ t: 'code', code: c }); p.text = d => p.pad?.raw(1, d); p.gone = () => { tvs.delete(c); if (p.pad) { p.pad.want = c; p.pad.tv = null; p.pad.json({ t: 'lost' }); } }; for (const x of pads) find(x); }
  else { pads.add(p); p.want = q.get('code'); p.data = d => p.tv?.bin(d); p.text = d => { let o; try { o = JSON.parse(d); } catch { return; } if (o.t === 'pick') { p.off = 0; p.tv = null; p.want = String(o.code); find(p); } else p.tv?.raw(1, d); }; p.gone = () => { pads.delete(p); if (p.tv) { p.tv.pad = null; p.tv.json({ t: 'gone' }); } }; find(p); }
};
export function link(server, port) {
  server.on('upgrade', (q, s) => { const u = new URL(q.url, 'http://x'), k = q.headers['sec-websocket-key'], o = q.headers.origin; let same = false; try { same = new URL(o).host === q.headers.host; } catch { } /* only our own pages may join */ if (u.pathname !== '/link' || !k || !same || tvs.size + pads.size > 40) return s.destroy(); s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'); hello(new Peer(s), u.searchParams, port); });
  setInterval(() => { for (const p of [...tvs.values(), ...pads]) { if (Date.now() - p.seen > 9000) p.end(); else p.raw(9, Buffer.alloc(0)); } }, 3000).unref();
}
