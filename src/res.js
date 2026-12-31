// Picks the resolution. The picture is always shown at the screen's own sharpness; this decides how many lines the 3D is drawn with.
// Auto: starts high, watches late frames, goes down only when that really makes the game faster, and climbs back when there is room.
export class Res {
  constructor(post, touch, lite, slow, slim) { this.slim = slim; /* Low on a phone: 640 to 800 lines */ this.P = post; this.touch = touch; this.lite = lite; this.slow = slow; this.bad = 0; this.mode = 0; this.side = 720; this.reset(); }
  // side: the short side of the screen in real pixels
  fit(side) { this.side = side; this.lo = Math.min(1, (this.tv ? 480 : this.lite ? 480 : this.slim ? 640 : this.touch ? 720 : 540) / side); this.hi = Math.min(1, (this.slim ? 800 : this.touch ? 1290 : 2160) / side); if (this.want === undefined) this.want = this.tv ? .8 : this.slim ? 760 / side : this.touch ? 1000 / side : 1; this.put(this.mode ? this.mode / side : this.want); }
  set(mode) { this.mode = mode || 0; this.reset(); this.put(this.mode ? this.mode / this.side : this.want ?? 1); }
  put(k) { k = this.mode ? Math.min(1, k) : Math.min(this.hi, Math.max(this.lo, k)); if (!this.mode) this.want = k; if (Math.abs(k - this.P.scale) > .004) { this.P.scale = k; this.P.fit(); } }
  reset(wait = 2.5) { this.l = []; this.t = 0; this.wait = wait; this.good = 0; this.try = null; this.hold = 0; this.top = 9; this.topT = 0; this.stuck = 0; }
  // d: time since the last picture, T: the time it should take (both in ms)
  frame(d, T) {
    if (this.wait > 0) { this.wait -= Math.min(d, 250) / 1000; return; } if (d > 260) return; /* a loading hitch says nothing about the resolution */
    this.l.push(d); this.t += d; if (this.topT > 0) this.topT -= d; if (this.hold > 0) this.hold -= d; if (this.t < 900 || this.l.length < 14) return;
    const n = this.l.length, avg = this.t / n, late = this.l.filter(x => x > T * 1.3).length / n; this.l = []; this.t = 0; this.avg = avg; const k = this.P.scale; if (this.mode) return;
    if (this.try) { /* did the last step down help? */ const q = this.try; this.try = null; if (avg > q.avg * .95 && late > .25) { if (++this.stuck > 1) { /* no: something else is slow, so keep the picture sharp */ this.stuck = 0; this.hold = 30000; this.put(this.from); return; } } else this.stuck = 0; }
    if (late > .30) { this.good = 0; if (this.hold > 0) return; if (k <= this.lo + .005) { if (avg > T * 1.4 && ++this.bad > 3) { this.bad = 0; this.slow?.(); } return; } if (!this.stuck) this.from = k; if (this.up) { this.top = k; this.fails = Math.min(4, (this.fails || 0) + 1); this.topT = 15000 * 2 ** this.fails; } this.up = 0; this.try = { avg }; this.put(k * Math.max(.80, Math.min(.93, Math.sqrt(T * 1.05 / avg)))); }
    else if (late < .08) { this.stuck = 0; if (++this.good >= 2 && k < this.hi) { const u = Math.min(this.hi, k * 1.09); if (this.topT > 0 && u >= this.top - .005) return; this.up = 1; this.good = 0; this.put(u); } } else this.good = 0;
  }
}
