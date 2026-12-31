// Only the few addresses in _routes.json come through here; everything else is a plain file.
const digits = () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
export default { async fetch(q, env) {
  const u = new URL(q.url);
  if (u.pathname === '/link') {
    let same = false; try { same = new URL(q.headers.get('origin')).host === u.host; } catch { } if (!same || (q.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return new Response('not found', { status: 404 });
    let code = u.searchParams.get('code') || ''; const tv = u.searchParams.get('as') === 'tv', ok = /^\d{6}$/.test(code); if (!ok && !tv) return new Response('no number', { status: 400 }); if (!ok) code = digits();
    for (let i = 0; i < 6; i++) { u.searchParams.set('code', code); const r = await env.ROOM.get(env.ROOM.idFromName(code)).fetch(new Request(u, q)); if (r.status !== 409 || !tv) return r; code = digits(); }
    return new Response('busy', { status: 503 });
  }
  if (u.pathname.startsWith('/api/')) { const J = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (q.method !== 'POST') return J({ ok: 0 }, 405); if (q.headers.get('origin') !== u.origin) return J({ ok: 0 }, 403); // only our own pages may ask
    const s = await q.text(); if (s.length > 6000) return J({ ok: 0 }, 413); const h = { cookie: q.headers.get('cookie') || '', 'x-ip': q.headers.get('cf-connecting-ip') || '', 'x-cc': q.cf?.country || '', 'x-colo': q.cf?.colo || '' };
    try { return await env.BOOK.get(env.BOOK.idFromName('book')).fetch(new Request(u, { method: 'POST', headers: h, body: s })); } catch { return J({ ok: 0, why: 'server' }, 503); } }
  if (/^\/(tv|pad|cast)\/?$/.test(u.pathname)) return env.ASSETS.fetch(new Request(new URL('/', u), { headers: q.headers }));
  // sound and film in pieces, as iPhones and TVs ask for them
  const want = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || ''), h = new Headers(q.headers); h.delete('range'); if (want) { h.delete('if-none-match'); h.delete('if-modified-since'); }
  const r = await env.ASSETS.fetch(new Request(u, { method: q.method, headers: h })), H = new Headers(r.headers); H.set('accept-ranges', 'bytes'); if (!want || !want[1] && !want[2] || r.status !== 200) return new Response(r.body, { status: r.status, headers: H });
  const b = await r.arrayBuffer(), n = b.byteLength, s = want[1] ? +want[1] : Math.max(0, n - +want[2]), e = want[1] && want[2] ? Math.min(+want[2], n - 1) : n - 1; H.delete('content-length'); if (s > e) { H.set('content-range', `bytes */${n}`); return new Response(null, { status: 416, headers: H }); } H.set('content-range', `bytes ${s}-${e}/${n}`); return new Response(b.slice(s, e + 1), { status: 206, headers: H });
} };
