// Sculpts a fighter from distance-field shapes, skins it to a skeleton and paints it.
import * as THREE from 'three';

export const J = {
  hips: [0, 0.98, 0], spine: [0, 1.10, 0], chest: [0, 1.27, 0], neck: [0, 1.51, -0.012], head: [0, 1.60, 0.0],
  armL: [0.195, 1.445, -0.012], foreL: [0.400, 1.240, -0.012], handL: [0.584, 1.056, -0.004],
  armR: [-0.195, 1.445, -0.012], foreR: [-0.400, 1.240, -0.012], handR: [-0.584, 1.056, -0.004],
  legL: [0.10, 0.93, 0], shinL: [0.125, 0.50, 0.006], footL: [0.14, 0.085, -0.02],
  legR: [-0.10, 0.93, 0], shinR: [-0.125, 0.50, 0.006], footR: [-0.14, 0.085, -0.02],
};
export const PARENT = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', armL: 'chest', foreL: 'armL', handL: 'foreL', armR: 'chest', foreR: 'armR', handR: 'foreR', legL: 'hips', shinL: 'legL', footL: 'shinL', legR: 'hips', shinR: 'legR', footR: 'shinR' };
export const BONES = Object.keys(J);

// prim: [type, bone, k, ax,ay,az, bx,by,bz, r1, r2]  type 0 = round capsule, 1 = ellipsoid (b = radii), 2 = carve ellipsoid
function dist(p, x, y, z) {
  if (p[0] === 0) {
    const bx = p[6] - p[3], by = p[7] - p[4], bz = p[8] - p[5];
    const dx = x - p[3], dy = y - p[4], dz = z - p[5];
    let t = (dx * bx + dy * by + dz * bz) / (bx * bx + by * by + bz * bz + 1e-9);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = dx - bx * t, ey = dy - by * t, ez = dz - bz * t;
    return Math.sqrt(ex * ex + ey * ey + ez * ez) - (p[9] + (p[10] - p[9]) * t);
  }
  const X = (x - p[3]) / p[6], Y = (y - p[4]) / p[7], Z = (z - p[5]) / p[8];
  const k0 = Math.sqrt(X * X + Y * Y + Z * Z);
  const a = X / p[6], b = Y / p[7], c = Z / p[8];
  const k1 = Math.sqrt(a * a + b * b + c * c);
  return k1 < 1e-6 ? -Math.min(p[6], p[7], p[8]) : k0 * (k0 - 1) / k1;
}
export function field(prims, x, y, z) {
  let d = 1e3;
  for (let i = 0; i < prims.length; i++) {
    const p = prims[i], e = dist(p, x, y, z), k = p[2];
    if (p[0] === 2) { const h = Math.max(k - Math.abs(-e - d), 0) / k; d = Math.max(d, -e) + h * h * k * .25; }
    else { const h = Math.max(k - Math.abs(e - d), 0) / k; d = Math.min(d, e) - h * h * k * .25; }
  }
  return d;
}
// Naive surface nets with a coarse skip pass
export function polygonise(f, min, max, s) {
  const nx = Math.ceil((max[0] - min[0]) / s) + 1, ny = Math.ceil((max[1] - min[1]) / s) + 1, nz = Math.ceil((max[2] - min[2]) / s) + 1;
  const g = new Float32Array(nx * ny * nz).fill(1), B = 4, R = B * s * .87 + .03;
  const at = (x, y, z) => x + nx * (y + ny * z);
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const c = f(min[0] + (bx + 1.5) * s, min[1] + (by + 1.5) * s, min[2] + (bz + 1.5) * s);
    const far = Math.abs(c) > R * 1.5;
    for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++)
      g[at(x, y, z)] = far ? c : f(min[0] + x * s, min[1] + y * s, min[2] + z * s);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0;
    for (let i = 0; i < 8; i++) { v[i] = g[at(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]; if (v[i] < 0) m |= 1 << i; }
    if (m === 0 || m === 255) continue;
    let px = 0, py = 0, pz = 0, n = 0;
    for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) {
      const t = v[a] / (v[a] - v[b]); n++;
      px += (a & 1) + ((b & 1) - (a & 1)) * t; py += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
    }
    id[at(x, y, z)] = pos.length / 3;
    pos.push(min[0] + (x + px / n) * s, min[1] + (y + py / n) * s, min[2] + (z + pz / n) * s);
  }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const o = g[at(x, y, z)] < 0;
    if (o !== g[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], !o);
    if (o !== g[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], !o);
    if (o !== g[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], !o);
  }
  return { pos, idx };
}
function surface(prims, min, max, s, displace) {
  const f = displace ? (x, y, z) => field(prims, x, y, z) + displace(x, y, z) : (x, y, z) => field(prims, x, y, z);
  const { pos, idx } = polygonise(f, min, max, s), n = pos.length / 3;
  const nor = new Float32Array(n * 3), ao = new Float32Array(n), e = s * .5;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
    const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    nor[i * 3] = a; nor[i * 3 + 1] = b; nor[i * 3 + 2] = c;
    const h = s * 2.6; ao[i] = Math.min(1, Math.max(.42, .3 + .7 * f(x + a * h, y + b * h, z + c * h) / h));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
  geo.setIndex(idx);
  return geo;
}

export function bodyPrims(o) {
  const m = o.muscle ?? 1, g = o.girth ?? 1, F = !!o.female, P = [];
  const cap = (b, k, a, c, r1, r2) => P.push([0, b, k, ...a, ...c, r1, r2]);
  const ell = (b, k, a, r) => P.push([1, b, k, ...a, ...r]);
  const w = F ? .86 : 1, hip = F ? 1.1 : 1;
  ell('hips', .06, [0, .955, -.004], [.150 * hip * g, .105, .108 * g]);
  ell('spine', .07, [0, 1.11, .004], [.126 * w * g, .13, .092 * g]);
  ell('chest', .07, [0, 1.31, -.006], [.172 * w * (.9 + .1 * g), .155, .112 * (.85 + .15 * g)]);
  cap('chest', .06, [-.10 * w, 1.435, -.02], [.10 * w, 1.435, -.02], .062, .062);
  if (o.belly) ell('spine', .08, [0, 1.09, .05], [.16 * o.belly, .15 * o.belly, .13 * o.belly]);
  cap('neck', .04, [0, 1.46, -.018], [0, 1.60, .0], .056 * (F ? .82 : .92 + .1 * m), .050 * (F ? .85 : 1));
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    cap('chest', .05, [s * .045, 1.525, -.025], [s * .165, 1.462, -.02], .032 * m, .036 * m);
    if (F) ell('chest', .035, [s * .068, 1.325, .082], [.064, .060, .056]);
    else ell('chest', .028, [s * .078, 1.365, .072 + .008 * m], [.090, .062, .044 * m]);
    ell('chest', .05, [s * .125 * w, 1.27, -.035], [.055 * m, .13, .068]);
    ell('hips', .04, [s * .075, .925, -.068], [.078 * hip, .082, .066]);
    if (!F || m > .95) for (let i = 0; i < 3; i++) ell('spine', .012, [s * .034, 1.205 - i * .062, .082 * g + (o.belly ? .06 : 0) - i * .001], [.031, .027, .018 + .006 * m]);
    ell('spine', .03, [s * .103 * g, 1.05, .03], [.035, .07, .045]);
    // arm along (.707,-.707)
    const a = (t, u = 0, z = 0) => [s * (.195 + t * .707 + u * .707), 1.445 - t * .707 + u * .707, -.012 + z];
    ell('arm' + S, .045, a(.012, .012), [.070 * m, .068 * m, .066 * m]);
    cap('arm' + S, .035, a(.05), a(.27), .050 * m, .039 * (.6 + .4 * m));
    cap('arm' + S, .025, a(.11, .006, .024), a(.20, .0, .022), .032 * m, .028 * m);
    cap('arm' + S, .025, a(.09, .0, -.026), a(.20, .0, -.022), .031 * m, .026 * m);
    cap('fore' + S, .03, a(.29), a(.53), .043 * (.5 + .5 * m), .028);
    cap('fore' + S, .03, a(.32, .012, .008), a(.41, .008, .004), .034 * m, .028 * m);
    // fist
    const h = o.hand ?? 1;
    ell('hand' + S, .025, a(.60, 0, .008), [.043 * h, .043 * h, .036 * h]);
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .021 * h; cap('hand' + S, .008, a(.628 + (i === 0 || i === 3 ? -.004 : 0), u * .0 + .0, .008).map((q, j) => q + (j === 2 ? u : 0)), a(.612, -.026 * h, .008).map((q, j) => q + (j === 2 ? u : 0)), .0135 * h, .0125 * h); }
    cap('hand' + S, .012, a(.585, -.006, .038 * h), a(.622, -.026 * h, .030 * h), .015 * h, .013 * h);
    // leg
    const L = [s * .10, .93, 0], K = [s * .125, .50, .006], A = [s * .14, .085, -.02];
    cap('leg' + S, .05, L, K, .086 * (.75 + .25 * m) * hip * (.8 + .2 * g), .052 * (.8 + .2 * m));
    cap('leg' + S, .035, [s * .115, .82, .036], [s * .128, .60, .030], .056 * (.6 + .4 * m), .042 * (.6 + .4 * m));
    cap('leg' + S, .03, [s * .10, .80, -.036], [s * .12, .60, -.022], .050 * (.6 + .4 * m), .036);
    ell('shin' + S, .025, [s * .126, .495, .032], [.036, .040, .030]);
    cap('shin' + S, .03, K, A, .046 * (.7 + .3 * m), .031);
    cap('shin' + S, .035, [s * .128, .40, -.034], [s * .135, .28, -.030], .046 * (.6 + .4 * m), .028);
    const f = o.boot ?? 1;
    ell('foot' + S, .03, [s * .14, .052, -.026], [.040 * f, .050, .048 * f]);
    cap('foot' + S, .035, [s * .143, .045, 0], [s * .152, .033, .125 * f], .040 * f, .032 * f);
    if (f > 1.02) cap('shin' + S, .02, [s * .139, .10, -.02], [s * .131, .33, -.012], .050 * f, .062 * f);
  }
  if (o.extra) for (const p of o.extra) P.push(p);
  return P;
}
export function headPrims(o) {
  const P = [], e = (k, a, r, t = 1) => P.push([t, 0, k, ...a, ...r]), c = (k, a, b, r1, r2) => P.push([0, 0, k, ...a, ...b, r1, r2]);
  const F = !!o.female, j = o.jaw ?? (F ? .86 : 1);
  e(.03, [0, .135, -.012], [.079, .090, .098]);
  e(.035, [0, .075, .022], [.062 * (.5 + .5 * j), .062, .068]);
  e(.03, [0, .022, .050], [.034 * j, .022, .028]);
  c(.03, [-.045 * j, .045, .005], [-.018, .018, .055], .020, .018); c(.03, [.045 * j, .045, .005], [.018, .018, .055], .020, .018);
  if (!o.snout) {
    c(.014, [0, .122, .080], [0, .083, .102], .0095, F ? .0115 : .0135);
    e(.012, [.011, .080, .090], [.010, .008, .011]); e(.012, [-.011, .080, .090], [.010, .008, .011]);
    e(.008, [0, .055, .084], [.024, .0065, .012]); e(.008, [0, .046, .083], [.020, .007, .012]);
  }
  e(.016, [.031, .108, .092], [.019, .012, .016], 2); e(.016, [-.031, .108, .092], [.019, .012, .016], 2);
  e(.004, [.031, .108, .067], [.0165, .0145, .0165]); e(.004, [-.031, .108, .067], [.0165, .0145, .0165]);
  const b = F ? .007 : .0105;
  c(.014, [.014, .127, .083], [.050, .130, .064], b, b); c(.014, [-.014, .127, .083], [-.050, .130, .064], b, b);
  e(.02, [.044, .086, .058], [.018, .014, .018]); e(.02, [-.044, .086, .058], [.018, .014, .018]);
  if (!o.noEars) { e(.008, [.080, .100, -.006], [.009, .028, .017]); e(.008, [-.080, .100, -.006], [.009, .028, .017]); }
  c(.02, [0, .02, -.01], [0, -.04, -.01], .046, .050);
  if (o.headExtra) o.headExtra(e, c, P);
  return P;
}

/* ---------- painting ---------- */
export class Paint {
  // front half on the left, back half on the right; coordinates are metres in the rest pose
  constructor(w, h, x0, y0, sx, sy) {
    this.w = w; this.h = h; this.box = [x0, y0, sx, sy];
    this.c = Object.assign(document.createElement('canvas'), { width: w * 2, height: h }); this.m = Object.assign(document.createElement('canvas'), { width: w * 2, height: h });
    this.C = this.c.getContext('2d'); this.M = this.m.getContext('2d');
  }
  side(s) {
    const [x0, y0, sx, sy] = this.box;
    for (const g of [this.C, this.M]) { g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(s ? this.w : 0, 0, this.w, this.h); g.clip(); g.setTransform(this.w / sx, 0, 0, -this.h / sy, (s ? this.w : 0) - x0 * this.w / sx, this.h + y0 * this.h / sy); g.lineJoin = g.lineCap = 'round'; }
    return this;
  }
  mat(metal = 0, rough = .6, glow = 0) { this._m = `rgb(${metal * 255 | 0},${rough * 255 | 0},${glow * 255 | 0})`; return this; }
  draw(fn, col, lw) { for (const [g, k] of [[this.C, col], [this.M, this._m]]) { g.beginPath(); fn(g); if (lw) { g.lineWidth = lw; g.strokeStyle = k; g.stroke(); } else { g.fillStyle = k; g.fill(); } } return this; }
  poly(pts, col, lw) { return this.draw(g => { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (!lw) g.closePath(); }, col, lw); }
  both(pts, col, lw) { this.poly(pts, col, lw); return this.poly(pts.map(p => [-p[0], p[1]]), col, lw); }
  rect(x, y, w, h, col) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col); }
  circle(x, y, r, col, lw) { return this.draw(g => g.arc(x, y, r, 0, 7), col, lw); }
  all(col) { for (const s of [0, 1]) this.side(s).rect(this.box[0], this.box[1], this.box[2], this.box[3], col); return this; }
  // t = metres down the arm from the shoulder
  sleeve(t0, t1, col) { const n = .13, p = (t, u) => [.195 + (t + u) * .707, 1.445 + (u - t) * .707]; return this.both([p(t0, -n), p(t0, n), p(t1, n), p(t1, -n)], col); }
  shade(fn, col, blur, lw) { const g = this.C; g.save(); g.filter = `blur(${blur}px)`; g.beginPath(); fn(g); if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.stroke(); } else { g.fillStyle = col; g.fill(); } g.restore(); return this; }
  tex() { return [this.c, this.m].map((c, i) => { const t = new THREE.CanvasTexture(c); if (!i) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }); }
}
export const bodyPaint = (res = 1024) => new Paint(res, res, -.75, 0, 1.5, 1.75);
export const headPaint = (res = 512) => new Paint(res, res, -.16, -.08, .32, .40);

export function paintedMaterial(paint, rim, o = {}) {
  const [map, mm] = paint.tex(), b = paint.box;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 1, envMapIntensity: 1 });
  const U = mat.userData.u = { uMM: { value: mm }, uBox: { value: new THREE.Vector4(...b) }, uRim: { value: new THREE.Color(rim) }, uRimK: { value: o.rim ?? .26 }, uHit: { value: 0 }, uAura: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 }, uGlow: { value: o.glow ?? 3 } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao; varying vec3 vRest; varying float vSide; varying float vAO;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position; vSide=normal.z; vAO=ao;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; varying float vSide; varying float vAO; uniform sampler2D uMM; uniform vec4 uBox; uniform vec3 uRim; uniform float uRimK,uHit,uAura,uTime,uFade,uGlow;
      vec4 duo(sampler2D t){ vec2 q=(vRest.xy-uBox.xy)/uBox.zw; q=clamp(q,.002,.998); vec4 f=texture2D(t,vec2(q.x*.5,q.y)), b=texture2D(t,vec2(q.x*.5+.5,q.y)); return mix(b,f,smoothstep(-.12,.12,vSide)); }
      float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
      float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <map_fragment>', `vec4 mm=duo(uMM); if(uFade<1. && ns(vRest*38.)>uFade) discard;
        vec4 cc=duo(map); float grain=ns(vRest*260.); cc.rgb*=.94+.12*grain; diffuseColor*=vec4(cc.rgb*mix(.55,1.,vAO),1.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mm.g+(grain-.5)*.12,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mm.r;')
      .replace('#include <normal_fragment_maps>', `{ float hh=(mm.g*.7+mm.r*.5)*.012+grain*.0011; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec2 dh=vec2(dFdx(hh),dFdy(hh)); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dh.x*r1+dh.y*r2); normal=normalize(abs(det)*normal-gr*.55); }`)
      .replace('#include <emissivemap_fragment>', `float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
        totalEmissiveRadiance+=cc.rgb*mm.b*uGlow+uRim*fr*(uRimK*vAO+uAura*(.75+.35*sin(uTime*18.+vRest.y*14.)))+vec3(1.,.93,.82)*uHit*(1.-.85*clamp(dot(diffuseColor.rgb,vec3(.33)),0.,1.));`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vAO; reflectedLight.indirectSpecular*=vAO*vAO;');
  };
  return mat;
}

export function buildSkeleton() {
  const b = {};
  for (const n of BONES) { b[n] = new THREE.Bone(); b[n].name = n; const p = PARENT[n] ? J[PARENT[n]] : [0, 0, 0]; b[n].position.set(J[n][0] - p[0], J[n][1] - p[1], J[n][2] - p[2]); if (PARENT[n]) b[PARENT[n]].add(b[n]); }
  return b;
}
export function buildBody(o, q = 1) {
  const prims = bodyPrims(o), ex = .09;
  const geo = surface(prims, [-.74, -.06, -.27], [.74, 1.66, .30 + (o.belly ? .08 : 0)], .0165 / q);
  const n = geo.attributes.position.count, P = geo.attributes.position.array, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), D = new Float32Array(BONES.length);
  const bi = prims.map(p => BONES.indexOf(p[1]));
  for (let i = 0; i < n; i++) {
    D.fill(9);
    for (let j = 0; j < prims.length; j++) { const d = dist(prims[j], P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (d < D[bi[j]]) D[bi[j]] = d; }
    const mn = Math.min(...D), W = [...D].map((d, k) => [k, Math.exp(-(d - mn) / .017)]).sort((a, b) => b[1] - a[1]).slice(0, 4), t = W.reduce((a, b) => a + b[1], 0);
    W.forEach(([k, w], c) => { si[i * 4 + c] = k; sw[i * 4 + c] = w / t; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return geo;
}
export const buildHead = (o, q = 1) => surface(headPrims(o), [-.17, -.075, -.17], [.17, .32, o.snout ? .24 : .16], .0072 / q);
export const buildHair = (prims, q = 1, strand = .004) => surface(prims, [-.27, -.42, -.30], [.27, .42, .24], .0095 / q, (x, y, z) => strand * Math.sin(Math.atan2(x, z + .02) * 26 + Math.sin(y * 30) * 1.4));
