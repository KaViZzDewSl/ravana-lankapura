// The meeting place on the internet: one small room for every TV, named by the number on its screen. It hands over what the phone and the TV say to each other and keeps nothing.
import { DurableObject } from 'cloudflare:workers';
const J = JSON.stringify, MAX = 1 << 16;
export class Room extends DurableObject {
  constructor(c, e) { super(c, e); this.seen = 0; }
  one(as) { return this.ctx.getWebSockets(as).find(w => w.readyState === 1 && !w.deserializeAttachment().old); }
  out(w, o) { try { w?.send(typeof o === 'string' || o instanceof ArrayBuffer ? o : J(o)); } catch { } }
  // the newer page of the same device takes the place of the older one
  off(w, say) { if (!w) return; w.serializeAttachment({ ...w.deserializeAttachment(), old: 1 }); if (say) this.out(w, say); try { w.close(1000, 'new page'); } catch { } }
  async fetch(q) {
    const u = new URL(q.url), as = u.searchParams.get('as') === 'tv' ? 'tv' : 'pad', code = u.searchParams.get('code'), key = (u.searchParams.get('key') || '').slice(0, 40), was = this.one(as);
    // a number belongs to one TV; and nobody can push a phone out that is in use
    if (was && was.deserializeAttachment().key !== key && (as === 'tv' || Date.now() - this.seen < 10000)) return new Response('busy', { status: 409 });
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b, [as]); b.serializeAttachment({ as, key, code }); this.off(was);
    this.out(b, { t: 'hi', ips: [], port: 443, online: 1 }); const other = this.one(as === 'tv' ? 'pad' : 'tv');
    if (as === 'tv') { this.out(b, { t: 'code', code }); if (other) { if (was) this.out(other, { t: 'lost' }); this.join(other, b, code); } } else { this.seen = Date.now(); if (other) this.join(b, other, code); else this.out(b, { t: 'tvs', list: [] }); }
    return new Response(null, { status: 101, webSocket: a });
  }
  join(pad, tv, code) { this.out(pad, { t: 'on', code }); this.out(tv, { t: 'pad' }); }
  webSocketMessage(w, m) { const { as, old } = w.deserializeAttachment(); if (old) return; if ((typeof m === 'string' ? m.length : m.byteLength) > MAX) return w.close(1009, 'too long'); if (as === 'pad') this.seen = Date.now(); this.out(this.one(as === 'tv' ? 'pad' : 'tv'), m); }
  webSocketClose(w) { const { as, old } = w.deserializeAttachment(); if (old) return; this.off(w); this.out(this.one(as === 'tv' ? 'pad' : 'tv'), { t: as === 'tv' ? 'lost' : 'gone' }); }
  webSocketError(w) { this.webSocketClose(w); }
}
export { Book } from './book.js';
export default { fetch: () => new Response('not found', { status: 404 }) };
