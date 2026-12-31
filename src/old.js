// what the browsers of older TVs do not have yet
const add = (o, k, value) => { if (!(k in o)) Object.defineProperty(o, k, { value, writable: true, configurable: true }); };
function at(i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; }
for (const T of [Array, String, Object.getPrototypeOf(Int8Array)]) add(T.prototype, 'at', at);
add(Array.prototype, 'flat', function (d = 1) { return this.reduce((a, b) => a.concat(Array.isArray(b) && d > 0 ? (d > 1 ? b.flat(d - 1) : b) : [b]), []); });
add(Array.prototype, 'flatMap', function (f) { return this.map(f).flat(); });
add(String.prototype, 'replaceAll', function (a, b) { return this.split(a).join(b); });
add(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
add(Object, 'fromEntries', l => { const o = {}; for (const [k, v] of l) o[k] = v; return o; });
add(Promise, 'allSettled', l => Promise.all([...l].map(p => Promise.resolve(p).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason })))));
add(Element.prototype, 'replaceChildren', function (...n) { while (this.firstChild) this.removeChild(this.firstChild); this.append(...n); });
add(window, 'queueMicrotask', f => { Promise.resolve().then(f); });
