// @ts-nocheck
// Los muñecos de Bloques: la misma base de personajes 3D que comparten FutSim, Basketball Manager y CarrerasLab.
// Un solo esqueleto con los mismos nombres de hueso para todos los estilos: cualquier
// animación sirve para cualquier modelo. Cada personaje es UNA malla (más el dorsal).
import * as THREE from 'three';

export const RAD = Math.PI / 180, TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- Curvas: interpolación suave que no se pasa de largo ----------
export function track(ts, vs, period = 0) {
  if (period) {
    const k = ts.map((t, i) => [t, vs[i]]).filter(([t], i) => i === 0 || t < period - 1e-6);
    ts = k.map((e) => e[0]); vs = k.map((e) => e[1]);
  }
  const n = ts.length;
  if (n === 1 || vs.every((v) => v === vs[0])) { const v = vs[0]; return () => v; }
  let T = ts, Y = vs;
  if (period) {
    T = [ts[n - 2] - period, ts[n - 1] - period, ...ts, ts[0] + period, ts[1] + period];
    Y = [vs[n - 2], vs[n - 1], ...vs, vs[0], vs[1]];
  }
  const m = T.length, h = [], d = [], s = [];
  for (let i = 0; i < m - 1; i++) { h[i] = T[i + 1] - T[i]; d[i] = (Y[i + 1] - Y[i]) / h[i]; }
  s[0] = d[0]; s[m - 1] = d[m - 2];
  for (let i = 1; i < m - 1; i++) {
    if (d[i - 1] * d[i] <= 0) s[i] = 0;
    else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; s[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
  }
  return (t) => {
    if (t <= T[0]) return Y[0];
    if (t >= T[m - 1]) return Y[m - 1];
    let i = 0; while (t > T[i + 1]) i++;
    const u = (t - T[i]) / h[i], u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * h[i] * s[i] + (3 * u2 - 2 * u3) * Y[i + 1] + (u3 - u2) * h[i] * s[i + 1];
  };
}

// ---------- Secciones y superficies ----------
const spow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
const sup = (e) => (th) => [spow(Math.sin(th), e), spow(Math.cos(th), e)];
const boxSec = (c0) => (th) => {
  const c = LIG ? 0 : c0;
  const x = Math.sin(th), z = Math.cos(th), ax = Math.abs(x), az = Math.abs(z);
  const r = Math.min(1 / Math.max(ax, az), (2 - c) / (ax + az));
  return [x * r, z * r];
};
let LIG = false; // versión ligera: menos caras, para muchos jugadores a la vez
const round = (n0) => { const n = LIG && n0 > 12 ? Math.round(n0 * .55 / 2) * 2 : n0; return Array.from({ length: n }, (_, i) => (i / n) * TAU); };
const boxTh = (c, m) => {
  if (LIG) { m = Math.min(m, 1); if (m === 1) return [1, 3, 5, 7].map((k) => k * Math.PI / 4); }
  const a = Math.atan(1 - c), out = [];
  for (let s = 0; s < 4; s++) for (let i = 0; i <= m; i++) out.push(s * Math.PI / 2 + mix(-a, a, i / m));
  return out.map((t) => (t + TAU) % TAU).sort((p, q) => p - q);
};
export class Loft {
  // anillos [y, rx, rz, z, x] de abajo arriba
  constructor(rings, sec) {
    this.n = rings.length; this.sec = sec;
    const k = rings.map((_, i) => i), f = (g) => track(k, rings.map(g));
    this.fy = f((r) => r[0]); this.fx = f((r) => r[1]); this.fz = f((r) => r[2] ?? r[1]);
    this.cz = f((r) => r[3] ?? 0); this.cx = f((r) => r[4] ?? 0);
    this.y0 = rings[0][0]; this.y1 = rings[this.n - 1][0];
  }
  at(s, th) { const [x, z] = this.sec(th); return V(this.cx(s) + this.fx(s) * x, this.fy(s), this.cz(s) + this.fz(s) * z); }
  sOf(y) { let a = 0, b = this.n - 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (this.fy(m) < y) a = m; else b = m; } return (a + b) / 2; }
  frame(y, th, off = 0) {
    const s = clamp(this.sOf(y), .02, this.n - 1.02), e = .02;
    const p = this.at(s, th), t = this.at(s, th + e).sub(this.at(s, th - e)).normalize();
    const u = this.at(s + e, th).sub(this.at(s - e, th)).normalize();
    const n = t.clone().cross(u).normalize(); const up = n.clone().cross(t).normalize();
    return { p: p.addScaledVector(n, off), n, up, t, m: new THREE.Matrix4().makeBasis(t, up, n).setPosition(p) };
  }
  grid(rows, ths) { if (LIG && rows > 1) rows = Math.ceil(rows / 2.2); const S = []; for (let i = 0; i < this.n - 1; i++) for (let k = 0; k < rows; k++) S.push(i + k / rows); S.push(this.n - 1); return S.map((s) => ths.map((t) => this.at(s, t))); }
}

// ---------- Constructor de malla (posición, normal, color, pesos de hueso) ----------
const _c = new THREE.Color();
export class Build {
  constructor(flat = false) { this.flat = flat; this.p = []; this.n = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.tris = 0; }
  vert(p, n, col, w) {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z);
    _c.set(col); this.c.push(_c.r, _c.g, _c.b);
    const W = w ? w(p) : [[0, 1]];
    for (let k = 0; k < 4; k++) { this.si.push(W[k] ? W[k][0] : 0); this.sw.push(W[k] ? W[k][1] : 0); }
    return this.p.length / 3 - 1;
  }
  grid(P, { closed = true, color = '#fff', w = null, flat = this.flat } = {}) {
    const R = P.length, C = P[0].length, cq = closed ? C : C - 1;
    const N = P.map((r) => r.map(() => V())), cen = V(); P.forEach((r) => r.forEach((q) => cen.add(q))); cen.multiplyScalar(1 / (R * C));
    const F = []; let sum = 0;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < cq; j++) {
      const k = (j + 1) % C, a = P[i][j], b = P[i][k], c = P[i + 1][k], d = P[i + 1][j];
      const n = c.clone().sub(a).cross(d.clone().sub(b));
      sum += n.dot(a.clone().add(c).multiplyScalar(.5).sub(cen));
      F.push([i, j, k, n]);
    }
    const flip = sum < 0;
    for (const [i, j, k, n] of F) { if (flip) n.negate(); N[i][j].add(n); N[i][k].add(n); N[i + 1][k].add(n); N[i + 1][j].add(n); }
    for (const r of [0, R - 1]) if (closed && P[r][0].distanceTo(P[r][C >> 1]) < 1e-4) { const s = V(); N[r].forEach((n) => s.add(n)); N[r].forEach((n) => n.copy(s)); }
    N.forEach((r) => r.forEach((n) => (n.lengthSq() ? n.normalize() : n.set(0, 1, 0))));
    const map = new Map();
    const vx = (i, j, col) => { const k = i + ',' + j + ',' + col; let v = map.get(k); if (v === undefined) { v = this.vert(P[i][j], N[i][j], col, w); map.set(k, v); } return v; };
    const tri = (a, b, c, col) => {
      const A = P[a[0]][a[1]], B = P[b[0]][b[1]], D = P[c[0]][c[1]];
      const n = B.clone().sub(A).cross(D.clone().sub(A)); if (n.lengthSq() < 1e-14) return;
      if (flip) { [b, c] = [c, b]; n.negate(); }
      this.tris++;
      if (flat) { n.normalize(); for (const q of [a, b, c]) this.i.push(this.vert(P[q[0]][q[1]], n, col, w)); }
      else this.i.push(vx(...a, col), vx(...b, col), vx(...c, col));
    };
    for (const [i, j, k] of F) {
      const col = typeof color === 'function' ? color(i, j, P[i][j].clone().add(P[i + 1][k]).multiplyScalar(.5)) : color;
      if (!col) continue;
      tri([i, j], [i, k], [i + 1, k], col); tri([i, j], [i + 1, k], [i + 1, j], col);
    }
  }
  geo(g, m, col, w) { // geometría suelta de three.js, rígida
    if (this.flat) { g = g.index ? g.toNonIndexed() : g.clone(); g.computeVertexNormals(); }
    const p = g.attributes.position, n = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(m), base = [];
    for (let k = 0; k < p.count; k++) base.push(this.vert(V().fromBufferAttribute(p, k).applyMatrix4(m), V().fromBufferAttribute(n, k).applyMatrix3(nm).normalize(), col, w));
    const ix = g.index ? g.index.array : base.map((_, k) => k), inv = m.determinant() < 0;
    for (let k = 0; k < ix.length; k += 3) { this.i.push(base[ix[k]], base[ix[k + (inv ? 2 : 1)]], base[ix[k + (inv ? 1 : 2)]]); this.tris++; }
  }
  done(skin = true) {
    const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.Float32BufferAttribute(a, s);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3));
    if (skin) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', f(this.sw, 4)); }
    g.setIndex(this.i); return g;
  }
}
const SPHX = new THREE.SphereGeometry(1, 16, 12), SPHL = new THREE.SphereGeometry(1, 8, 6), BOX = new THREE.BoxGeometry(1, 1, 1);
const sph = () => (LIG ? SPHL : SPHX);
const M4 = (x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));

// ---------- Huesos ----------
export const BN = ['hips', 'spine', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'eyes', 'brows', 'mouth'];
const BI = Object.fromEntries(BN.map((n, i) => [n, i]));
const rigid = (b) => () => [[BI[b], 1]];
const chain = (list, band) => (p) => { // [[hueso, altura a la que empieza]] de arriba abajo
  const out = []; let rest = 1;
  for (let i = 0; i < list.length; i++) {
    const nx = list[i + 1], k = nx ? smooth(nx[1] + band, nx[1] - band, p.y) : 0;
    const w = rest * (1 - k); if (w > .001) out.push([BI[list[i][0]], w]); rest *= k;
  }
  return out;
};

// ---------- Los cuatro estilos: solo cambian proporciones, caras y acabado ----------
const E = (v) => sup(v);
export const ESTILOS = {
  bloques: {
    nombre: 'Bloques', H: 1.55, seg: 0, rows: 1, flat: true, box: true, sec: boxSec(.16), hsec: boxSec(.1), rough: .8,
    ank: .09, shin: .19, thigh: .21, hipX: .092, hipsY: .52, spineY: .60, chestY: .74, headY: .985, shY: .925, shX: .262, up: .20, fo: .17, handC: .055,
    arm: [.068, .064, .06], leg: [.082, .078, .074], stretch: 1.25, clear: 4, ball: .14,
    torso: [[.47, 0], [.471, .17, .105], [.487, .186, .12], [.62, .186, .12], [.8, .186, .12], [.955, .186, .12], [.972, .17, .105], [.973, 0]],
    neck: .07, foot: [.084, .15, .036], hand: [.058, .06, .062],
    headTop: 1.45, chin: 1.0,
    head: [[0, 0], [.001, .195, .175], [.045, .218, .198], [.2, .218, .198], [.4, .218, .198], [.6, .218, .198], [.8, .218, .198], [.955, .218, .198], [.999, .195, .175], [1, 0]],
    cara: 'pixel', eyeY: .44, zap: 1.05,
  },
};
for (const s of Object.values(ESTILOS)) { s.hh = s.headTop - s.chin; s.hipJ = s.ank + s.shin + s.thigh; s.leg0 = s.hipJ; s.zu = s.hipJ / .9; s.armLen = s.up + s.fo + s.handC; }

// ---------- Peinados: a qué altura de la cabeza empieza el pelo según el ángulo ----------
const LINEA = track([0, 30, 50, 60, 74, 86, 108, 130, 180], [.76, .75, .71, .60, .44, .50, .42, .26, .20]);
const hairline = (th) => LINEA(Math.abs(((th / RAD + 540) % 360) - 180));
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const PELOS = ['corto', 'tupe', 'rapado', 'rizos', 'afro', 'mono', 'coleta', 'cresta', 'calvo'];

function pelo(b, sp, H, look, ths, tapado) {
  const w = rigid('head'), col = look.pelo, hh = sp.hh, q = hh / .6, st = tapado ? 'rapado' : look.peinado, Y = (f) => sp.chin + f * hh;
  if (st === 'calvo') return;
  const T = st === 'rapado' ? .008 : st === 'afro' ? .085 : .026;
  if (sp.box) { // bloques: pelo por cubos
    const cube = (x, y, z, sx, sy, sz, c = col) => b.geo(BOX, M4(x, y, z, sx, sy, sz), c, w);
    const X = .218, Z = .198, top = Y(1), t = st === 'rapado' ? .016 : .036, y0 = Y(.80);
    if (!tapado) cube(0, top - .03 + t / 2, -.004, 2 * X + 2 * t, .06 + t, 2 * Z + 2 * t);
    { const h = tapado ? Y(.72) : top; cube(0, (Y(.28) + h) / 2, -Z - t / 2 + .004, 2 * X + 2 * t, h - Y(.28), t + .008); }
    { const h = tapado ? Y(.72) : top; for (const s of [-1, 1]) cube(s * (X + t / 2 - .004), (Y(.5) + h) / 2, -Z * .34, t + .008, h - Y(.5), Z * 1.36); }
    if (st === 'rapado') return;
    const n = 6, cw = (2 * X + 2 * t) / n;
    const h = { corto: [1, 1, 1, 1, 1, 1], tupe: [2.2, 2.8, 2.8, 2.2, 1.4, .8], cresta: [0, 0, 3, 3, 0, 0], rizos: [1.7, 1.2, 2, 1.4, 1.9, 1.3], afro: [2, 2.6, 3, 3, 2.6, 2], mono: [.4, .4, .4, .4, .4, .4], coleta: [.4, .5, .5, .5, .5, .4] }[st] || [1, 1, 1, 1, 1, 1];
    for (let i = 0; i < n; i++) {
      const x = -X - t + cw * (i + .5);
      if (h[i] > .3) cube(x, top + t + h[i] * .02, st === 'tupe' ? Z * .35 : 0, cw * .985, h[i] * .045, st === 'tupe' ? Z * 1.5 : 2 * Z + t);
      const fr = st === 'mono' || st === 'coleta' ? .03 : .045 + .05 * hash(i + 3);
      cube(x, top - fr / 2, Z + t / 2, cw * .985, fr, t + .01);
    }
    if (st === 'afro') { for (const s of [-1, 1]) cube(s * (X + .06), Y(.82), -.02, .09, .24, .36); cube(0, Y(.75), -Z - .05, 2 * X + .1, .34, .09); }
    if (st === 'mono') cube(0, top + .06, -.10, .15, .13, .15);
    if (st === 'coleta') { cube(0, Y(.86), -Z - .07, .12, .12, .10, look.goma || '#fff'); cube(0, Y(.55), -Z - .11, .11, .30, .09); }
    return;
  }
  const n = 9, rows = [];
  for (let i = -1; i <= n; i++) rows.push(ths.map((th) => {
    const y0 = hairline(th) + (st === 'mono' || st === 'coleta' ? .02 : 0), f = mix(y0, .999, Math.max(0, i) / n), s = H.sOf(Y(f));
    const fr = H.frame(Y(Math.min(f, .985)), th), p = H.at(s, th);
    if (i < 0) return p.addScaledVector(fr.n, -.012 * q);
    const lat = Math.abs(((th / RAD + 540) % 360) - 180), g = smooth(0, .18, f - y0 + .10), nn = f > .985 ? V(0, 1, 0) : fr.n;
    let t = T * q * mix(.75, 1, g);
    if (st === 'corto') t += .012 * q * Math.sin(th * 7) * g;
    if (st === 'afro') t = q * mix(.03, .1, smooth(0, .22, f - y0 + .02)) + .006 * Math.sin(th * 9 + f * 30);
    p.addScaledVector(nn, t);
    const top = smooth(.62, .92, f), front = Math.exp(-((lat / 62) ** 2));
    if (st === 'tupe') { const a = top * front * (1 + .28 * Math.sin(th * 5 + 1)) * smooth(1.02, .9, f * .9 + .02); p.y += .105 * q * a; p.z += .055 * q * a; p.x += .035 * q * a; }
    if (st === 'cresta') { const a = Math.exp(-((p.x / (.055 * q)) ** 2)) * smooth(.62, .85, f); p.y += .10 * q * a; p.addScaledVector(nn, -.014 * q * (1 - a)); }
    if (st === 'rizos') { p.addScaledVector(nn, .018 * q * (Math.sin(th * 6 + f * 26) * Math.cos(f * 34 - th * 3))); }
    return p;
  }));
  b.grid(rows, { color: col, w });
  if (st === 'rizos') {
    const g = sp.flat ? new THREE.IcosahedronGeometry(1, 0) : SPHL;
    for (let k = 0; k < 46; k++) {
      const th = k * 2.39996, f = mix(.60, .99, Math.sqrt(hash(k))); if (f < hairline(th) + .03) continue;
      const fr = H.frame(Y(f), th, .03 * q), r = q * mix(.034, .05, hash(k + 9));
      b.geo(g, M4(fr.p.x, fr.p.y, fr.p.z, r, r, r, k), col, w);
    }
  }
  if (st === 'mono') { const fr = H.frame(Y(.93), Math.PI, .05 * q); b.geo(sph(), M4(0, fr.p.y + .03 * q, fr.p.z + .01, .075 * q, .068 * q, .07 * q), col, w); b.geo(new THREE.TorusGeometry(1, .28, 6, 14), M4(0, fr.p.y - .012 * q, fr.p.z + .03 * q, .048 * q, .048 * q, .048 * q, 1.1), look.goma || '#ffffff', w); }
  if (st === 'coleta') {
    const fr = H.frame(Y(.82), Math.PI, .03 * q), z = fr.p.z, y = fr.p.y;
    b.geo(new THREE.TorusGeometry(1, .34, 6, 14), M4(0, y, z, .042 * q, .042 * q, .042 * q), look.goma || '#ffffff', w);
    const L = new Loft([[y - .40 * q, 0, 0, z - .03 * q], [y - .34 * q, .03 * q, .028 * q, z - .06 * q], [y - .2 * q, .062 * q, .052 * q, z - .095 * q], [y - .05 * q, .06 * q, .05 * q, z - .075 * q], [y + .025 * q, .04 * q, .03 * q, z - .035 * q], [y + .035 * q, 0, 0, z - .02 * q]], sup(1));
    b.grid(L.grid(sp.flat ? 1 : 3, round(sp.flat ? 6 : 12)), { color: col, w });
  }
}

function tira(b, H, pts, h, d, col, w, base = 0) { // cinta con grosor pegada a la cabeza (cejas, cinta del pelo)
  const G = [[], [], [], []];
  pts.forEach(([th, y], i) => {
    const f = H.frame(y, th, base), u = i / (pts.length - 1), k = typeof h === 'function' ? h(u) : h;
    G[0].push(f.p.clone().addScaledVector(f.up, -k).addScaledVector(f.n, -.01));
    G[1].push(f.p.clone().addScaledVector(f.up, -k * .8).addScaledVector(f.n, d));
    G[2].push(f.p.clone().addScaledVector(f.up, k * .8).addScaledVector(f.n, d));
    G[3].push(f.p.clone().addScaledVector(f.up, k).addScaledVector(f.n, -.01));
  });
  b.grid(G, { closed: false, color: col, w });
}

export function cabezaDe(sp) { const Y = (f) => sp.chin + f * sp.hh; return new Loft(sp.head.map(([y, rx, rz, z]) => [Y(y), rx, rz ?? rx, z]), sp.hsec); }
export function ponCasco(b, sp, H, c, w) {
  const Y = (f) => sp.chin + f * sp.hh, q = sp.hh / .6, o = (sp.box ? .045 : .055) * q, v0 = .34, v1 = .62, lim = 76 * RAD;
  const ys = [-.03, .0, .10, .20, .28, v0, .40, .48, .55, v1, .66, .74, .84, .92, .97, 1];
  const T = sp.box ? boxTh(.1, 6) : sp.flat ? round(12) : round(36), n = T.length;
  const G = ys.map((f, i) => T.map((t) => {
    const g = clamp(f, sp.box ? .05 : .30, .97), fr = H.frame(Y(g), t), p = H.at(H.sOf(Y(f > .97 ? 1 : g)), t); if (f < g) p.y = Y(f);
    const k = i === 0 ? .55 : f < .15 ? .92 : 1; p.x *= k; p.z *= k; return p.addScaledVector(f > .985 ? V(0, 1, 0) : V(fr.n.x, f < .3 ? 0 : fr.n.y, fr.n.z).normalize(), o * k);
  }));
  b.grid(G, { w, color: (i, j) => {
    const m = T[j] + ((j === n - 1 ? T[0] + TAU : T[j + 1]) - T[j]) / 2, A = Math.abs(((m + Math.PI) % TAU) - Math.PI), y = (ys[i] + ys[i + 1]) / 2;
    if (y > v0 && y < v1 && A < lim) return '#121318'; if (y < .12) return '#23262e'; if (y > .9) return c.c; if (y > v1 && A < 16 * RAD) return c.b; if (y > v1 && A > lim) return c.b; return c.a;
  } });
  if (!sp.box) tira(b, H, [-72, -48, -24, 0, 24, 48, 72].map((a) => [a * RAD, Y(v1) + .004]), .011 * q, .010 * q, c.c, w, o);
}

function cabeza(b, sp, look, traje) {
  const { hh, chin } = sp, Y = (f) => chin + f * hh, w = rigid('head'), q = hh / .6;
  const H = new Loft(sp.head.map(([y, rx, rz, z]) => [Y(y), rx, rz ?? rx, z]), sp.hsec);
  const ths = sp.box ? boxTh(.1, 4) : round(sp.seg);
  const piel = look.piel, osc = '#' + new THREE.Color(piel).lerp(new THREE.Color('#7a2f1c'), .22).getHexString();
  b.grid(H.grid(sp.box ? 1 : sp.flat ? 1 : 3, ths), { color: piel, w });
  const casco = traje.casco, eY = Y(sp.eyeY);
  const cejaCol = '#' + new THREE.Color(look.pelo).multiplyScalar(.75).getHexString();
  if (sp.cara === 'detalle') {
    for (const s of [-1, 1]) {
      const f = H.frame(eY, s * 25 * RAD, -.004), e = [.052 * q, .062 * q, .022 * q], put = (g, x, y, z, sx, sy, sz, c, bone = 'eyes') => b.geo(g, f.m.clone().multiply(M4(x, y, z, sx, sy, sz)), c, rigid(bone));
      put(sph(), 0, 0, 0, ...e, '#ffffff');
      put(sph(), -s * .008 * q, -.004 * q, .010 * q, .032 * q, .040 * q, .016 * q, look.ojos || '#3a2415');
      put(SPHL, -s * .008 * q, -.004 * q, .015 * q, .019 * q, .025 * q, .0135 * q, '#0b0a0c');
      put(SPHL, -s * .008 * q + .011 * q, .014 * q, .024 * q, .009 * q, .010 * q, .006 * q, '#ffffff');
      const L = []; for (let i = 0; i <= 5; i++) L.push(Array.from({ length: 9 }, (_, j) => { const a = mix(-1.45, 1.45, j / 8), v = mix(.42, 1.5, i / 5); return V(Math.sin(a) * Math.cos(v) * e[0] * 1.12, Math.sin(v) * e[1] * 1.10, Math.cos(a) * Math.cos(v) * e[2] * 1.42).applyMatrix4(f.m); }));
      b.grid(L, { closed: false, color: osc, w: rigid('head') });
      tira(b, H, [8, 15, 23, 31, 38].map((a, i) => [s * a * RAD, eY + hh * [.095, .125, .150, .150, .118][i]]), (u) => .017 * q * [1, 1.15, 1.05, .8, .35][Math.round(u * 4)], .022 * q, cejaCol, rigid('brows'));
    }
    b.geo(sph(), M4(0, Y(.335), H.frame(Y(.335), 0).p.z + .008 * q, .030 * q, .026 * q, .034 * q), osc, w);
    for (const s of [-1, 1]) { b.geo(sph(), M4(s * (H.frame(Y(.40), Math.PI / 2).p.x + .008 * q), Y(.41), -.005, .026 * q, .060 * q, .046 * q, 0, s * .35, s * -.12), piel, w); b.geo(SPHL, M4(s * (H.frame(Y(.40), Math.PI / 2).p.x + .024 * q), Y(.41), .008, .012 * q, .036 * q, .026 * q, 0, s * .35, 0), osc, w); }
    const m = H.frame(Y(.175), 0, 0).m;
    b.geo(sph(), m.clone().multiply(M4(0, 0, 0, .064 * q, .046 * q, .013 * q)), '#4a1518', rigid('mouth'));
    b.geo(BOX, m.clone().multiply(M4(0, .020 * q, .009 * q, .074 * q, .022 * q, .010 * q)), '#ffffff', rigid('mouth'));
    tira(b, H, [[-15, .188], [-8, .172], [0, .168], [8, .176], [17, .204], [20, .214]].map(([a, f]) => [a * RAD, Y(f)]), (u) => .0062 * q * (1 - Math.abs(u - .5)), .004 * q, '#4a1518', w);
  } else if (sp.cara === 'pixel') {
    const z = .198;
    for (const s of [-1, 1]) {
      b.geo(BOX, M4(s * .095, eY, z, .074, .088, .012), '#ffffff', rigid('eyes'));
      b.geo(BOX, M4(s * .083, eY - .002, z + .004, .050, .088, .012), look.ojos || '#2b1a10', rigid('eyes'));
      b.geo(BOX, M4(s * .093, eY + .024, z + .007, .022, .022, .012), '#ffffff', rigid('eyes'));
      b.geo(BOX, M4(s * .096, eY + .075, z + .006, .098, .026, .022, 0, 0, s * .12), cejaCol, rigid('brows'));
      b.geo(BOX, M4(s * .226, Y(.40), 0, .026, .09, .07), osc, w);
    }
    b.geo(BOX, M4(0, Y(.30), z + .012, .05, .045, .035), osc, w);
    b.geo(BOX, M4(0, Y(.16), z + .001, .12, .056, .010), '#4a1518', rigid('mouth'));
    b.geo(BOX, M4(0, Y(.16) + .016, z + .004, .10, .022, .010), '#ffffff', rigid('mouth'));
    b.geo(BOX, M4(0, Y(.155), z + .001, .10, .014, .010), '#4a1518', w); for (const s of [-1, 1]) b.geo(BOX, M4(s * .056, Y(.155) + .012, z + .001, .016, .014, .010), '#4a1518', w);
  } else if (sp.cara === 'lowpoly') {
    for (const s of [-1, 1]) {
      const f = H.frame(eY, s * 27 * RAD, .001);
      b.geo(BOX, f.m.clone().multiply(M4(0, 0, -.001, .026, .012, .008)), '#f4efe8', rigid('eyes'));
      b.geo(BOX, f.m.clone().multiply(M4(-s * .001, 0, .001, .012, .013, .008)), '#1a1210', rigid('eyes'));
      tira(b, H, [[s * 9 * RAD, eY + .020], [s * 24 * RAD, eY + .027], [s * 42 * RAD, eY + .019]], .0055, .010, cejaCol, rigid('brows'));
      b.geo(BOX, M4(s * .083, Y(.50), -.004, .012, .05, .03, 0, s * .4), piel, w);
    }
    const z = H.frame(Y(.42), 0).p.z;
    b.geo(new THREE.ConeGeometry(1, 1, 4), M4(0, Y(.44), z + .003, .015, .062, .022, 0, 0, 0), piel, w);
    b.geo(BOX, H.frame(Y(.205), 0, 0).m.multiply(M4(0, 0, 0, .040, .018, .006)), '#4a1518', rigid('mouth'));
    b.geo(BOX, H.frame(Y(.205), 0, 0).m.multiply(M4(0, 0, 0, .042, .0055, .005)), '#6b2a24', w);
  } else {
    for (const s of [-1, 1]) {
      const f = H.frame(eY, s * 27 * RAD, -.004);
      b.geo(sph(), f.m.clone().multiply(M4(0, 0, 0, .026, .040, .016)), '#17141a', rigid('eyes'));
      b.geo(SPHL, f.m.clone().multiply(M4(.008, .015, .013, .008, .010, .006)), '#ffffff', rigid('eyes'));
      const g = H.frame(Y(.31), s * 42 * RAD, -.002);
      b.geo(sph(), g.m.clone().multiply(M4(0, 0, 0, .036, .024, .006)), '#' + new THREE.Color(piel).lerp(new THREE.Color('#ff4d4d'), .32).getHexString(), w);
      tira(b, H, [14, 26, 38].map((a, i) => [s * a * RAD, Y([.645, .675, .650][i])]), (u) => u > .9 ? .006 : .010, .012, cejaCol, rigid('brows'));
    }
    const m = H.frame(Y(.25), 0, -.002).m;
    b.geo(sph(), m.clone().multiply(M4(0, 0, 0, .046, .040, .010)), '#4a1518', rigid('mouth'));
    b.geo(SPHL, m.clone().multiply(M4(0, -.016, .005, .028, .018, .008)), '#ff7d7d', rigid('mouth'));
    tira(b, H, [[-15, .272], [-10, .252], [-4, .242], [4, .242], [10, .252], [15, .272]].map(([a, f]) => [a * RAD, Y(f)]), .0065, .004, '#4a1518', w);
  }
  if (!casco) pelo(b, sp, H, look, ths, traje.gorra);
  if (look.barba && !casco) { // barba: parche bajo la cara
    const n = 7, a0 = -98 * RAD, a1 = 98 * RAD, G = [], m = sp.flat ? 10 : 22, th2 = sp.box ? 0 : .020 * q;
    if (sp.box) {
      b.geo(BOX, M4(0, Y(.055), .198 + .008, .436, .06, .034), look.pelo, w);
      for (const s of [-1, 1]) { b.geo(BOX, M4(s * .165, Y(.16), .206, .106, .10, .030), look.pelo, w); b.geo(BOX, M4(s * .222, Y(.24), .07, .024, .24, .20), look.pelo, w); }
      b.geo(BOX, M4(0, Y(.245), .206, .16, .022, .030), look.pelo, w);
    } else {
      for (let i = -1; i <= n; i++) G.push(Array.from({ length: m + 1 }, (_, j) => {
        const th = mix(a0, a1, j / m), lat = Math.abs(th / RAD), top = lat < 24 ? mix(.085, .10, lat / 24) : mix(.10, .47, smooth(24, 62, lat)), f = mix(.014, top, Math.min(i < 0 ? 0 : i, n - 1) / (n - 1));
        const fr = H.frame(Y(f), th); return fr.p.addScaledVector(fr.n, i < 0 || i === n ? -.012 * q : th2);
      }));
      b.grid(G, { closed: false, color: look.pelo, w });
      tira(b, H, [-24, -12, 0, 12, 24].map((a) => [a * RAD, Y(.262 - .0016 * Math.abs(a))]), (u) => .012 * q, .014 * q, look.pelo, w);
      for (const s of [-1, 1]) tira(b, H, [[s * 23 * RAD, Y(.245)], [s * 25 * RAD, Y(.17)], [s * 25 * RAD, Y(.09)]].map(([t, y]) => [t, y]), .014 * q, .016 * q, look.pelo, w);
    }
  }
  if (traje.cinta && !casco && !traje.gorra) { const f = sp.box ? .70 : .655; const P = [...ths, ths[0] + TAU]; tira(b, H, P.map((t) => [t, Y(f + (sp.box ? 0 : .05 * Math.cos(t)))]), .032 * q * (sp.flat && !sp.box ? .7 : 1), (sp.box ? .05 : .036) * q, traje.cinta, w); }
  if (traje.gorra || casco) {
    const o = (sp.box ? .045 : casco ? .055 : .034) * q, c = traje.colores;
    if (casco) ponCasco(b, sp, H, c, w);
    else {
      const ys = [.60, .64, .72, .80, .88, .95, 1], T = ths, dip = (t) => sp.box ? .10 : .10 + .03 * Math.cos(t);
      const G = [ys[0], ...ys].map((f, i) => T.map((t) => { const g = Math.min(1, f + dip(t) * (1 - (f - .6) / .4)), fr = H.frame(Y(Math.min(g, .97)), t), p = H.at(H.sOf(Y(g)), t); return p.addScaledVector(g > .985 ? V(0, 1, 0) : fr.n, i ? o : -.01); }));
      b.grid(G, { w, color: (i, j) => ((Math.abs(((T[j] / RAD + 540 + 180 / T.length) % 360) - 180) < 52 && i > 1 && i < 6) ? c.b : c.a) });
      const f = H.frame(Y(.70 + (sp.box ? 0 : .03)), 0, o * .6), rx = H.fx(H.sOf(Y(.7))) * .86, L = .16 * q, V0 = [];
      for (const k of [0, 1]) V0.push(Array.from({ length: 13 }, (_, j) => { const a = mix(-1.35, 1.35, j / 12), x = Math.sin(a) * rx; const zz = H.frame(Y(.70), Math.asin(clamp(Math.sin(a) * .86, -1, 1)), o * .5).p.z; return V(x, f.p.y - (k ? .035 * q : 0) - .02 * q * (x / rx) ** 2, k ? Math.max(zz, zz + L * Math.cos(a) ** .6) : zz - .02); }));
      const dn = V0.map((r) => r.map((p) => p.clone().add(V(0, -.014 * q, 0)))); b.grid([V0[0], V0[1], dn[1], dn[0]], { closed: false, color: c.c, w });
      b.geo(sp.flat ? BOX : SPHL, M4(0, Y(1) + o, H.cz(H.n - 1), .014 * q), c.c, w);
    }
  }
  return H;
}

// ---------- Trajes por deporte ----------
export function construir(sp, deporte, kit, look, op = {}) {
  LIG = !!op.ligero; const b = new Build(sp.flat), { a, b: k2, c, d } = kit, flat = sp.flat, box = sp.box;
  const ths = box ? (LIG && ['rayas', 'mitad', 'banda'].includes(kit.pat) ? Array.from({ length: 28 }, (_, i) => i / 28 * TAU + TAU / 56) : boxTh(.16, 4)) : round(sp.seg), lth = box ? boxTh(.16, 1) : round(flat ? 6 : 14);
  const f1 = deporte === 'f1', bk = deporte === 'basket', gk = op.portero, piel = look.piel, largo = f1 || gk;
  const band = box ? 1e-5 : flat ? .03 : .045;
  const J = { L: { sh: sp.shY, el: sp.shY - sp.up, wr: sp.shY - sp.up - sp.fo }, kn: sp.ank + sp.shin, hj: sp.hipJ };
  const tubo = (x, rings, lista, col, z = 0, end = true) => { // rings [y,r,z] de abajo arriba
    const W = chain(lista, band);
    if (box) { // una caja por hueso
      const top = rings[rings.length - 1][0], bot = rings[0][0];
      const cuts = [top, ...lista.slice(1).map((l) => l[1]).filter((y) => y < top - .005 && y > bot + .005), bot];
      for (let i = 0; i < cuts.length - 1; i++) {
        const y1 = cuts[i], y0 = cuts[i + 1], m = (y0 + y1) / 2, r = track(rings.map((q) => q[0]), rings.map((q) => q[1]))(m), e = LIG ? 0 : Math.min(.014, (y1 - y0) / 3);
        const L = LIG ? new Loft([[y0, 0, 0, z, x], [y0, r, r, z, x], [y1, r, r, z, x], [y1, 0, 0, z, x]], sp.sec) : new Loft([[y0, 0, 0, z, x], [y0 + .0005, r - e, r - e, z, x], [y0 + e, r, r, z, x], [y1 - e, r, r, z, x], [y1 - .0005, r - e, r - e, z, x], [y1, 0, 0, z, x]], sp.sec);
        const bone = lista.filter((l, q) => q === 0 || l[1] > m).pop()[0];
        b.grid(L.grid(1, lth), { color: typeof col === 'function' ? (i2, j, p) => col(p, lth[j]) : col, w: rigid(bone) });
      }
      return;
    }
    const R = rings.map(([y, r, zz]) => [y, r, r, z + (zz || 0), x]);
    if (end) { const [y0, r0] = rings[0], [y1, r1] = rings[rings.length - 1]; R.unshift([y0 - r0 * .02, 0, 0, z + (rings[0][2] || 0), x]); R.push([y1 + r1 * .55, r1 * .72, r1 * .72, z, x], [y1 + r1 * .8, 0, 0, z, x]); }
    b.grid(new Loft(R, sup(1)).grid(flat ? 1 : 3, lth), { color: typeof col === 'function' ? (i, j, p) => col(p, lth[j]) : col, w: W });
  };
  const wT = chain([['chest', 9], ['spine', sp.chestY], ['hips', sp.spineY]], box ? 1e-5 : flat ? .05 : .07);

  // torso
  const T = new Loft(sp.torso.map((r) => (bk && !box && r[0] > sp.shY - .06 ? [r[0], r[1] * .93, r[2] ?? r[1], r[3]] : r)), sp.sec);
  const t0 = sp.torso[1][0], t1 = sp.shY, ang = (t) => Math.abs(((t / RAD + 540) % 360) - 180);
  const camiseta = (i, j, p) => {
    const t = (ths[j] + (j === ths.length - 1 ? TAU : ths[j + 1])) / 2, A = ang(t), f = (p.y - t0) / (t1 - t0);
    if (f1) { if (f < .06) return c; if (f > .74) return k2; if (A > 78 && A < 102) return c; return a; }
    if (bk) { if (A > 72 && A < 108) return k2; if (f > 1.12) return k2; return a; }
    if (gk) return f > .7 ? k2 : a;
    if (kit.pat === 'rayas') return flat && !box ? (j % 2 ? k2 : a) : Math.floor((t / TAU) * 14 + .5) % 2 ? k2 : a;
    if (kit.pat === 'mitad') return t < Math.PI ? a : k2;
    if (kit.pat === 'aros') return Math.floor(f * 5) % 2 ? k2 : a;
    if (kit.pat === 'banda' && A < 90) return Math.abs(p.x / sp.shX * .55 + (f - .5)) < .17 ? k2 : a;
    return a;
  };
  b.grid(T.grid(box ? 3 : flat ? 1 : 4, ths), { color: camiseta, w: wT });
  // cuello y pescuezo
  const ny0 = sp.shY - .02, ny1 = sp.chin + sp.hh * .12;
  if (box) b.geo(BOX, M4(0, (ny0 + ny1) / 2 + .01, 0, sp.neck * 2, ny1 - ny0, sp.neck * 2), piel, rigid('chest'));
  else {
    b.grid(new Loft([[ny0, sp.neck, sp.neck], [ny1, sp.neck * .95, sp.neck * .95, .004]], sup(1)).grid(2, lth), { color: piel, w: (p) => { const k = smooth(sp.headY - .05, sp.headY + .02, p.y); return [[BI.chest, 1 - k], [BI.head, k]]; } });
    const cy = sp.torso[sp.torso.length - 1][0] - .012, r = sp.neck * 1.22;
    b.geo(new THREE.TorusGeometry(1, .2, flat ? 4 : 8, flat ? 8 : 20), M4(0, cy, 0, r, r, f1 ? r * 1.6 : r, Math.PI / 2 - .12), f1 ? c : k2, rigid('chest'));
  }
  // pelvis y piernas
  const P0 = sp.hipJ - .015, bajo = f1 ? a : bk ? a : c, legR = track([0, 1, 2], sp.leg);
  const pr = sp.torso[2], pel = box ? [[P0 - .03, 0], [P0 - .029, pr[1] - .02, pr[2] - .02], [P0 - .015, pr[1] - .006, pr[2] - .006], [t0 + .03, pr[1] - .010, pr[2] - .010], [t0 + .031, 0]]
    : [[P0 - sp.leg[0] * .75, 0], [P0 - sp.leg[0] * .55, pr[1] * .62, pr[2] * .62], [P0 - sp.leg[0] * .1, pr[1] * .9, pr[2] * .92], [t0 + .012, pr[1] * .90, pr[2] * .90], [t0 + .045, pr[1] * .72, pr[2] * .72], [t0 + .046, 0]];
  b.grid(new Loft(pel, sp.sec).grid(flat ? 1 : 3, ths), { color: bajo, w: wT });
  for (const S of ['L', 'R']) {
    const s = S === 'L' ? 1 : -1, x = s * sp.hipX, kn = J.kn, lista = [['leg' + S, 9], ['shin' + S, kn], ['foot' + S, sp.ank - (box ? .02 : .01)]];
    const lateral = (t) => { const g = ((t / RAD + 360) % 360); return Math.abs(g - (s > 0 ? 90 : 270)) < (box ? 46 : flat ? 35 : 20); };
    const R = [[sp.ank - .01, sp.leg[2]], [mix(sp.ank, kn, .55), mix(sp.leg[2], sp.leg[1], .72) * (box ? 1 : 1.12), box ? 0 : -.006], [kn, sp.leg[1]], [mix(kn, sp.hipJ, .55), mix(sp.leg[1], sp.leg[0], .62)], [sp.hipJ - .02, sp.leg[0]]];
    if (f1) tubo(x, R.map(([y, r, z]) => [y, r * 1.12, z]), lista, (p, t) => (lateral(t) ? c : a));
    else {
      tubo(x, box ? R : [...R.slice(0, 3), [mix(kn, sp.hipJ, .4), mix(sp.leg[1], sp.leg[0], .45)], [mix(kn, sp.hipJ, .62), mix(sp.leg[1], sp.leg[0], .55)]], lista, piel);
      // pantalón
      const e = bk ? mix(kn, sp.hipJ, .03) : mix(kn, sp.hipJ, .42), h = sp.hipJ, m = bk ? 1.38 : 1.24, r1 = Math.min(sp.leg[0] * 1.13, sp.hipX * (box ? .99 : 1.16), sp.torso[2][1] - sp.hipX - (box ? .012 : .004));
      const col = (p, t) => (bk && lateral(t) ? k2 : !bk && p.y < e + (h - e) * .16 ? k2 : bajo);
      const w0 = [['leg' + S, 9], ['shin' + S, kn - (bk ? .05 : .2)]];
      if (box) tubo(x, [[e, r1 * 1.02], [h - .02, r1 * 1.02]], [['leg' + S, 9]], bk ? (p, t) => (lateral(t) ? k2 : bajo) : bajo);
      else {
        const LL = new Loft([[e + .02, sp.leg[1] * .9, sp.leg[1] * .9, 0, x], [e, sp.leg[1] * m * 1.02, sp.leg[1] * m * 1.05, 0, x], [e + (h - e) * .17, sp.leg[1] * m * 1.03, sp.leg[1] * m * 1.06, 0, x], [mix(e, h, .6), mix(sp.leg[1] * m, r1, .7), mix(sp.leg[1] * m, r1, .7) * 1.08, 0, x], [h, r1, Math.min(r1 * 1.12, sp.torso[2][2] * .95), 0, x], [h + r1 * .4, r1 * .6, r1 * .8, 0, x * .8], [h + r1 * .7, 0, 0, 0, x * .8]], sup(1));
        b.grid(LL.grid(flat ? 1 : 3, lth), { color: (i, j, p) => col(p, lth[j]), w: (p) => { const k = smooth(h + .02, h - .08 * sp.zu - .03, p.y); const z = w0; return [[BI.hips, 1 - k], [BI['leg' + S], k]]; } });
      }
      // calcetín
      const st = bk ? mix(sp.ank, kn, .52) : kn - (flat && !box ? .055 : .028), rs = (y) => track(R.map((q) => q[0]), R.map((q) => q[1]))(y) * (box ? 1.07 : 1.1);
      const cu = Math.min(.035, (st - sp.ank) * .3);
      tubo(x, [[sp.ank - .01, rs(sp.ank)], [mix(sp.ank, st, .5), rs(mix(sp.ank, st, .5)), box ? 0 : -.005], [st - cu, rs(st - cu)], ...(box ? [] : [[st, rs(st) * 1.0]])], lista, d, 0, true);
      if (!box) b.grid(new Loft([[st - cu, rs(st) * .9, rs(st) * .9, 0, x], [st - cu, rs(st) * 1.1, rs(st) * 1.1, 0, x], [st, rs(st) * 1.1, rs(st) * 1.1, 0, x], [st + .004, rs(st) * .9, rs(st) * .9, 0, x]], sup(1)).grid(1, lth), { color: k2, w: chain(lista, band) });
      else tubo(x, [[st - cu, rs(st) * 1.05], [st, rs(st) * 1.05]], lista, k2);
    }
    // calzado
    const [fw, fl, fh] = sp.foot, z = fl * .36, W = rigid('foot' + S), bota = f1 ? c : bk ? '#ffffff' : kit.bota || '#17181c', suela = bk ? k2 : f1 ? '#e9e9ec' : '#f2f2f2', tone = bk ? a : bota;
    const an = sp.ank, F = box
      ? [[.0, 0, 0, z, x], [.0005, fw - .01, fl - .01, z, x], [.012, fw, fl, z, x], [an * .95, fw, fl, z, x], [an * 1.05, fw - .012, fl - .012, z, x], [an * 1.051, 0, 0, z, x]]
      : [[0, 0, 0, z, x], [.001, fw * .9, fl * .94, z, x], [an * .28, fw * 1.03, fl * 1.02, z, x], [an * .34, fw * .98, fl * .97, z, x], [an * .72, fw * .94, fl * .84, z * .82, x], [an * 1.12, Math.max(fw * .86, sp.leg[2] * 1.2), Math.max(fl * .56, sp.leg[2] * 1.28), z * .22, x], [an * (bk || f1 ? 1.75 : 1.35), sp.leg[2] * 1.26, sp.leg[2] * 1.3, 0, x], [an * (bk || f1 ? 1.8 : 1.4), sp.leg[2] * .8, sp.leg[2] * .8, 0, x]];
    b.grid(new Loft(F, box ? sp.sec : sup(.86)).grid(box ? 1 : flat ? 1 : 2, box ? boxTh(.16, 2) : round(flat ? 8 : 18)), { w: W, color: (i, j, p) => (p.y < an * (box ? .16 : .31) ? suela : p.z > z + fl * (bk ? .55 : 9) ? tone : bk && p.y > an * 1.1 ? tone : bota) });
    if (!f1) b.geo(BOX, M4(x + s * fw * .96, an * .62, z * .8, .012, an * .28, fl * .7, 0, 0, 0), bk ? tone : k2, W);

    // brazo
    const ax = s * sp.shX, { sh, el, wr } = J.L, la = [['arm' + S, 9], ['fore' + S, el], ['hand' + S, wr]], [r0, r1a, r2] = sp.arm;
    const AR = [[wr - .012, r2], [mix(wr, el, .6), mix(r2, r1a, .8) * (box ? 1 : 1.08)], [el, r1a], [mix(el, sh, .5), mix(r1a, r0, .55) * (box ? 1 : 1.06)], [sh - r0 * .1, r0]];
    if (!largo) tubo(ax, AR, la, piel);
    else tubo(ax, AR.map(([y, r]) => [y, r * 1.12]), la, (p, t) => (f1 && lateral(t) ? c : f1 && p.y > mix(el, sh, .55) ? k2 : gk && p.y > mix(el, sh, .3) ? k2 : a));
    if (!f1 && !bk && !gk) { // manga corta
      const e = mix(el, sh, .34), m = r1a * 1.42, mc = kit.pat === 'rayas' ? k2 : a;
      if (box) { tubo(ax, [[e, r0 * 1.14], [sh + .02, r0 * 1.14]], [la[0]], mc); tubo(ax, [[e, r0 * 1.17], [e + .03, r0 * 1.17]], [la[0]], k2); }
      else b.grid(new Loft([[e + .02, r1a * .9, r1a * .9, 0, ax], [e, m, m, 0, ax], [e + .024, m * 1.01, m * 1.01, 0, ax], [mix(e, sh, .5), mix(m, r0 * 1.2, .6), mix(m, r0 * 1.2, .6), 0, ax], [sh, r0 * 1.17, r0 * 1.2, 0, ax], [sh + r0 * .8, r0 * .8, r0 * .85, 0, ax - s * .012], [sh + r0 * 1.12, 0, 0, 0, ax - s * .02]], sup(1)).grid(flat ? 1 : 3, lth), { color: (i, j, p) => (p.y < e + .022 ? k2 : mc), w: rigid('arm' + S) });
    }
    if (bk && op.manguito && S === 'R') tubo(ax, [[wr + .02, r2 * 1.1], [el, r1a * 1.09], [mix(el, sh, .45), mix(r1a, r0, .5) * 1.13]], la, k2);
    if (bk && !box) tubo(ax, [[wr + .004, r2 * 1.16], [wr + .032, r2 * 1.18]], la, k2);
    // mano
    const [hx, hy, hz] = sp.hand, mc = kit.mano ?? (largo ? (f1 ? c : k2) : piel), G = gk && !box ? 1.28 : 1, wh = rigid('hand' + S), cy = wr - hy * .82;
    if (box) { b.grid(new Loft([[wr - 2 * hy, 0, 0, 0, ax], [wr - 2 * hy + .0005, hx - .012, hz - .012, 0, ax], [wr - 2 * hy + .012, hx, hz, 0, ax], [wr - .008, hx, hz, 0, ax], [wr, hx - .012, hz - .012, 0, ax], [wr + .0005, 0, 0, 0, ax]], sp.sec).grid(1, lth), { color: mc, w: wh }); }
    else if (flat) {
      b.grid(new Loft([[wr - 2 * hy, 0, 0, .012, ax], [wr - 1.9 * hy, hx * .6, hz * .7, .012, ax], [wr - hy, hx, hz, .004, ax], [wr, hx * .8, hz * .6, 0, ax], [wr + .01, 0, 0, 0, ax]], sup(1)).grid(1, round(6)), { color: mc, w: wh });
      b.geo(BOX, M4(ax - s * .004, wr - hy * .8, hz * 1.0, .02, .05, .022, -.5), mc, wh);
    } else {
      b.geo(sph(), M4(ax, cy, .002, hx * G, hy * G, hz * G), mc, wh);
      b.geo(sph(), M4(ax - s * hx * .25, cy + hy * .12, hz * .92 * G, hx * .42 * G, hy * .52 * G, hz * .42 * G, -.55), mc, wh);
      if (sp.cara === 'detalle') for (let i = 0; i < 4; i++) b.geo(SPHL, M4(ax - s * hx * .1, cy - hy * .72, mix(-.6, .6, i / 3) * hz, hx * .56 * G, hy * .44 * G, hz * .30 * G), mc, wh);
      if (largo) b.geo(new THREE.TorusGeometry(1, .22, 8, 16), M4(ax, wr + .004, 0, r2 * 1.08, r2 * 1.08, r2 * 1.3, Math.PI / 2), f1 ? k2 : a, wh);
    }
  }
  const H = cabeza(b, sp, look, { casco: op.casco, gorra: op.gorra, cinta: bk && look.cinta ? k2 : null, colores: { a, b: k2, c } });
  LIG = false; return { geo: b.done(), tris: b.tris, T, wT, H };
}

