// @ts-nocheck
// Los movimientos horneados en tablas y el esqueleto a mano: en partido solo se leen números, sin objetos por hueso.
import { ESTILOS, smooth, clamp, RAD } from './personajes';
import { Clip, GESTOS as F, ciclo, WALK } from './gestos';

export const NB = 16, NC = 35;
export const sp = ESTILOS.bloques;
const both = (l, f) => ({ lL: l, lR: l, ...(f !== undefined ? { fL: f, fR: f } : {}) }), arms = (a) => ({ aL: a, aR: a });
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- movimientos horneados en tablas: en partido solo se leen ----------
const FPS = 30;
class Tabla {
  constructor(clip, a = 0, b = clip.dur, imp = 0, op = {}) {
    this.n = Math.max(2, Math.round((b - a) * FPS) + 1); this.dur = b - a; this.imp = imp - a; this.d = new Float32Array(this.n * NC); Object.assign(this, op);
    for (let i = 0; i < this.n; i++) clip.sample(Math.min(clip.dur - 1e-4, a + (i / (this.n - 1)) * (b - a)), this.d.subarray(i * NC, (i + 1) * NC));
  }
  lee(t, o) { const k = clamp(t / this.dur, 0, 1) * (this.n - 1), i = Math.min(this.n - 2, k | 0), u = k - i, d = this.d, p = i * NC, q = p + NC; for (let c = 0; c < NC; c++) o[c] = d[p + c] + (d[q + c] - d[p + c]) * u; return o; }
  suma(t, w, o) { const k = clamp(t / this.dur, 0, 1) * (this.n - 1), i = Math.min(this.n - 2, k | 0), u = k - i, d = this.d, p = i * NC, q = p + NC; for (let c = 0; c < NC; c++) o[c] += (d[p + c] + (d[q + c] - d[p + c]) * u) * w; }
}
const C = (dur, keys) => new Clip('', dur, keys);
export const LOCO = {
  quieto: new Tabla(C(2.4, [[0, { ...both([10, 6, 12, 20]), ...arms([8, 18, 0, 34]), sp: [7, 0, 0], ai: 0 }], [1.2, { ...both([13, 6, 12, 26]), ...arms([12, 20, 0, 40]), sp: [9, 0, 0] }]])),
  guardia: new Tabla(C(1.1, [[0, { lL: [34, 20, 16, 62], lR: [30, 20, 16, 56], sp: [22, 0, 0], ...arms([24, 44, -10, 50]), hd: [-14, 0, 0] }], [.55, { lL: [30, 20, 16, 56], lR: [34, 20, 16, 62], sp: [23, 0, 0], ...arms([28, 48, -10, 46]) }]])),
  anda: new Tabla(C(1, ciclo(0, 1, 1, { tab: WALK, S: 0, vuelo: 0, lean: 4, brazo: 24, codo: 26, giro: 7 }))),
  trota: new Tabla(C(1, ciclo(0, 1, 1, { amp: .72, S: 0, vuelo: .035, lean: 9, brazo: 38, codo: 80, giro: 10 }))),
  corre: new Tabla(C(1, ciclo(0, 1, 1, { amp: 1.1, S: 0, vuelo: .09, lean: 20, brazo: 62, codo: 92, giro: 15 }))),
};
// acciones: `imp` es el instante del golpeo; se empiezan antes para que caiga justo cuando sale el balón
export const ACC = {
  pase: new Tabla(C(.62, [[0, { lR: [-10, 8, 14, 40], lL: [16, 4, 6, 30], sp: [8, -8, 0], aL: [10, 40, 0, 34], aR: [-10, 30, 0, 34], fR: -10 }], [.10, { lR: [-26, 10, 30, 56], lL: [8, 3, 6, 26], sp: [8, -12, 0], aL: [16, 52, 0, 26], aR: [-18, 34, 0, 30], fR: -20, hd: [16, 0, 0] }], [.20, { lR: [24, 4, 42, 12], fR: 6, lL: [0, 3, 6, 22], sp: [13, 6, 0], aL: [28, 40, 10, 34], aR: [-32, 36, 0, 24], hd: [14, 0, 0] }], [.34, { lR: [44, 0, 26, 18], lL: [-10, 3, 6, 14], sp: [6, 10, 0], hd: [0, 0, 0] }], [.61, { lR: [22, 4, 8, 34], fR: 0, lL: [4, 4, 6, 24], sp: [8, 0, 0], aL: [8, 22, 0, 40], aR: [-4, 22, 0, 40] }]]), 0, .60, .20),
  chut: new Tabla(F.chut, .78, 1.52, 1.08),
  cabezazo: new Tabla(F.cabezazo, .50, 1.24, .87),
  entrada: new Tabla(F.entrada, .74, 1.80, 1.0, { suelo: 1 }),
  parada: new Tabla(F.parada, .34, 2.45, .80, { suelo: 1, tira: 1 }),
  pinchar: new Tabla(C(.56, [[0, { ...both([24, 12, 10, 46], 0), sp: [16, 0, 0], ...arms([14, 40, 0, 46]) }], [.16, { lR: [50, 6, 14, 18], fR: 8, lL: [18, 10, 14, 58], sp: [20, 10, 0], aL: [38, 50, 0, 40], aR: [-20, 56, 0, 30], hd: [10, 0, 0] }], [.3, { lR: [44, 6, 14, 30] }], [.55, { ...both([22, 10, 10, 42], 0), sp: [14, 0, 0], ...arms([14, 34, 0, 48]) }]]), 0, .55, .16),
  control: new Tabla(C(.46, [[0, { lR: [12, 6, 20, 24], lL: [8, 5, 8, 22], sp: [8, 0, 0], ...arms([10, 38, 0, 36]) }], [.14, { lR: [38, 6, 36, 44], fR: 10, lL: [6, 5, 8, 30], sp: [12, -4, 0], ...arms([14, 52, 0, 30]), hd: [16, 0, 0] }], [.45, { lR: [14, 5, 12, 28], fR: 0, lL: [8, 5, 8, 24], sp: [9, 0, 0], ...arms([8, 26, 0, 40]) }]]), 0, .45, .14),
  blocar: new Tabla(C(.96, [[0, { ...both([28, 14, 12, 56], 0), sp: [20, 0, 0], ...arms([26, 28, 0, 60]) }], [.28, { ...both([30, 12, 12, 60], 0), sp: [20, 0, 0], ...arms([74, 6, 6, 26]), hd: [-6, 0, 0] }], [.5, { ...both([34, 12, 12, 66], 0), sp: [30, 0, 0], ...arms([50, 8, 18, 82]) }], [.95, { ...both([16, 8, 12, 30], 0), sp: [10, 0, 0], ...arms([48, 8, 18, 86]) }]]), 0, .94, .28),
  porAlto: new Tabla(C(1.1, [[0, { ...both([40, 10, 10, 78], 0), sp: [24, 0, 0], ...arms([10, 24, 0, 60]), ai: 0 }], [.22, { ...both([0, 5, 6, 6], -40), sp: [-4, 0, 0], ...arms([140, 12, 0, 30]), ai: .05 }], [.42, { lL: [-6, 6, 6, 30], lR: [44, 8, 6, 84], fL: -34, sp: [-6, 0, 0], ...arms([168, 10, 4, 14]), hd: [-22, 0, 0], ai: .5 }], [.74, { ...both([34, 10, 10, 62], 0), sp: [16, 0, 0], ...arms([110, 10, 8, 50]), ai: 0 }], [1.08, { ...both([16, 8, 12, 30], 0), sp: [10, 0, 0], ...arms([48, 8, 18, 86]), hd: [0, 0, 0] }]]), 0, 1.06, .42),
  saque: new Tabla(C(.92, [[0, { ...both([10, 7, 10, 20], 0), sp: [2, 0, 0], ...arms([120, 10, 0, 60]) }], [.26, { ...both([14, 7, 10, 30], 0), sp: [-20, 0, 0], ...arms([172, 8, 0, 66]), hd: [-14, 0, 0] }], [.42, { ...both([-4, 6, 8, 10], -20), sp: [18, 0, 0], ...arms([150, 8, 0, 14]), hd: [0, 0, 0] }], [.56, { ...both([6, 6, 8, 20], -6), sp: [28, 0, 0], ...arms([92, 10, 0, 16]) }], [.91, { ...both([10, 6, 10, 20], 0), sp: [8, 0, 0], ...arms([20, 18, 0, 30]) }]]), 0, .90, .42),
  caida: new Tabla(C(1.7, [[0, { lL: [30, 6, 6, 70], lR: [-20, 6, 6, 40], sp: [26, 10, 0], ...arms([60, 40, 0, 40]), rt: [0, 10, 0], fl: .5 }], [.22, { lL: [-10, 8, 6, 60], lR: [-20, 8, 6, 74], sp: [10, 14, 0], ...arms([120, 34, 0, 50]), rt: [0, 62, 12], hd: [-24, 0, 0], fl: 0, ai: .04 }], [.42, { lL: [4, 10, 6, 40], lR: [-6, 10, 6, 66], sp: [4, 10, 0], ...arms([128, 40, 0, 70]), rt: [0, 84, 20], fl: 0, ai: 0, mo: .6 }], [.86, { lL: [14, 10, 6, 50], lR: [4, 10, 6, 70], sp: [10, 10, 0], ...arms([104, 40, 0, 84]), rt: [0, 82, 24], fl: 0 }], [1.22, { lL: [78, 12, 6, 104], lR: [6, 10, 6, 98], sp: [34, 0, 0], ...arms([50, 20, 0, 50]), rt: [0, 10, 0], fl: .7, hd: [-10, 0, 0], mo: 0 }], [1.55, { ...both([18, 7, 10, 36], 0), sp: [12, 0, 0], ...arms([10, 22, 0, 40]), rt: [0, 0, 0], fl: 1 }]]), 0, 1.6, 0, { suelo: 1 }),
  celebra: new Tabla(F.celebrar, 0, F.celebrar.dur, 0),
};
export const TIENE = [48, 8, 18, 86]; // brazos abrazando el balón (portero)

// ---------- esqueleto a mano: sin objetos por hueso ni memoria nueva en cada imagen ----------
const REP = new Float64Array(NB * 3), PADRE = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14];
{ const s = sp, p = (i, x, y) => { REP[i * 3] = x; REP[i * 3 + 1] = y; }; p(0, 0, s.hipsY); p(1, 0, s.spineY); p(2, 0, s.chestY); p(3, 0, s.headY); for (const [o, g] of [[4, 1], [7, -1]]) { p(o, g * s.shX, s.shY); p(o + 1, g * s.shX, s.shY - s.up); p(o + 2, g * s.shX, s.shY - s.up - s.fo); } for (const [o, g] of [[10, 1], [13, -1]]) { p(o, g * s.hipX, s.hipJ); p(o + 1, g * s.hipX, s.hipJ - s.thigh); p(o + 2, g * s.hipX, s.ank); } }
const WR = new Float64Array(NB * 9), PO = new Float64Array(NB * 3), TM = new Float64Array(9), SY = new Float64Array(NB);
const yxz = (o, x, y, z) => { const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); o[0] = cy * cz + sy * sx * sz; o[1] = -cy * sz + sy * sx * cz; o[2] = sy * cx; o[3] = cx * sz; o[4] = cx * cz; o[5] = -sx; o[6] = -sy * cz + cy * sx * sz; o[7] = sy * sz + cy * sx * cz; o[8] = cy * cx; };
const xzy = (o, x, y, z) => { const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); o[0] = cz * cy; o[1] = -sz; o[2] = cz * sy; o[3] = cx * sz * cy + sx * sy; o[4] = cx * cz; o[5] = cx * sz * sy - sx * cy; o[6] = sx * sz * cy - cx * sy; o[7] = sx * cz; o[8] = sx * sz * sy + cx * cy; };
const mul = (b, p, m) => { const o = b * 9, a = p * 9; for (let i = 0; i < 9; i += 3) { const x = WR[a + i], y = WR[a + i + 1], z = WR[a + i + 2]; WR[o + i] = x * m[0] + y * m[3] + z * m[6]; WR[o + i + 1] = x * m[1] + y * m[4] + z * m[7]; WR[o + i + 2] = x * m[2] + y * m[5] + z * m[8]; } };
const cuelga = (b, sy = 1) => { const p = PADRE[b], a = p * 9, x = REP[b * 3] - REP[p * 3], y = (REP[b * 3 + 1] - REP[p * 3 + 1]) * sy; for (let i = 0; i < 3; i++) PO[b * 3 + i] = PO[p * 3 + i] + WR[a + i * 3] * x + WR[a + i * 3 + 1] * y; };
const FZ = sp.foot[1] * .36, FL = sp.foot[1] * .9;
const APOYO = [[3, 0, sp.chin + sp.hh * .5 - sp.headY, sp.hh * .46], [2, 0, 0, .11], [10, 0, 0, .09], [13, 0, 0, .09], [11, 0, 0, .08], [14, 0, 0, .08], [6, 0, -sp.handC, .05], [9, 0, -sp.handC, .05], [4, 0, 0, .08], [7, 0, 0, .08]];
export const PUNTOS = { manoL: new Float64Array(3), manoR: new Float64Array(3), cabeza: 0 };
export function huesos(a, x, z, yaw, S, hs, suelo, out, o) {
  const k = sp.zu; yxz(TM, a[26] * RAD, yaw + a[25] * RAD, -a[27] * RAD); for (let i = 0; i < 9; i++) WR[i] = TM[i];
  PO[0] = Math.cos(yaw) * a[28] * k; PO[1] = sp.hipsY; PO[2] = -Math.sin(yaw) * a[28] * k; SY.fill(1);
  yxz(TM, a[19] / 2 * RAD, a[20] / 2 * RAD, -a[21] / 2 * RAD); mul(1, 0, TM); cuelga(1); mul(2, 1, TM); cuelga(2);
  yxz(TM, a[22] * RAD, a[23] * RAD, -a[24] * RAD); mul(3, 2, TM); cuelga(3);
  for (let q = 0; q < 2; q++) {
    const s = q ? -1 : 1, c = q * 4, b = 4 + q * 3, up = smooth(75, 160, a[c]) * smooth(60, 15, a[c + 1]), st = 1 + (sp.stretch - 1) * up * smooth(100, 20, a[c + 3]);
    xzy(TM, -a[c] * RAD, -s * a[c + 2] * RAD, s * (a[c + 1] + sp.clear * up) * RAD); mul(b, 2, TM); cuelga(b);
    yxz(TM, -a[c + 3] * RAD, 0, 0); mul(b + 1, b, TM); cuelga(b + 1, st); for (let i = 0; i < 9; i++) WR[(b + 2) * 9 + i] = WR[(b + 1) * 9 + i]; cuelga(b + 2, st); SY[b] = SY[b + 1] = st;
    const l = 10 + q * 3, d = 8 + c; xzy(TM, -a[d] * RAD, s * a[d + 2] * RAD, s * a[d + 1] * RAD); mul(l, 0, TM); cuelga(l); yxz(TM, a[d + 3] * RAD, 0, 0); mul(l + 1, l, TM); cuelga(l + 1); cuelga(l + 2);
    const f = (l + 2) * 9, pt = -a[16 + q] * RAD, fl = clamp(a[18]); yxz(TM, pt, 0, 0); mul(l + 2, l + 1, TM);
    if (fl > .001) { yxz(TM, pt, yaw + (a[25] + s * a[d + 2]) * RAD, 0); for (let i = 0; i < 9; i++) WR[f + i] += (TM[i] - WR[f + i]) * fl;
      if (fl < .999) { let y0 = WR[f + 1], y1 = WR[f + 4], y2 = WR[f + 7], n = 1 / Math.hypot(y0, y1, y2); y0 *= n; y1 *= n; y2 *= n; let z0 = WR[f + 2], z1 = WR[f + 5], z2 = WR[f + 8]; const e = z0 * y0 + z1 * y1 + z2 * y2; z0 -= e * y0; z1 -= e * y1; z2 -= e * y2; n = 1 / Math.hypot(z0, z1, z2); z0 *= n; z1 *= n; z2 *= n; WR[f + 1] = y0; WR[f + 4] = y1; WR[f + 7] = y2; WR[f + 2] = z0; WR[f + 5] = z1; WR[f + 8] = z2; WR[f] = y1 * z2 - y2 * z1; WR[f + 3] = y2 * z0 - y0 * z2; WR[f + 6] = y0 * z1 - y1 * z0; } }
  }
  let min = 1e9; for (const l of [12, 15]) { const i = l * 9 + 3, y = PO[l * 3 + 1] - WR[i + 1] * sp.ank; min = Math.min(min, y + WR[i + 2] * (FZ + FL), y + WR[i + 2] * (FZ - FL)); }
  if (suelo) for (let i = 0; i < APOYO.length; i++) { const q = APOYO[i]; min = Math.min(min, PO[q[0] * 3 + 1] + WR[q[0] * 9 + 4] * q[2] - q[3]); }
  const dy = a[30] * (.55 + .45 * k) - min;
  for (let b = 0; b < NB; b++) {
    const w = b * 9, p = b * 3, h = b === 3 ? hs : 1, rx = REP[p], ry = REP[p + 1], t = o + b * 12, e = SY[b];
    for (let i = 0; i < 3; i++) { const m0 = WR[w + i * 3] * h, m1 = WR[w + i * 3 + 1] * h * e, m2 = WR[w + i * 3 + 2] * h, q = t + i * 4; out[q] = m0 * S; out[q + 1] = m1 * S; out[q + 2] = m2 * S; out[q + 3] = (PO[p + i] - m0 * rx - m1 * ry + (i === 1 ? dy : 0)) * S + (i === 0 ? x : i === 2 ? z : 0); }
  }
  for (const [n, b] of [['manoL', 6], ['manoR', 9]]) { const v = PUNTOS[n], w = b * 9, p = b * 3, c = -sp.handC * 1.3; v[0] = (PO[p] + WR[w + 1] * c) * S + x; v[1] = (PO[p + 1] + WR[w + 4] * c + dy) * S; v[2] = (PO[p + 2] + WR[w + 7] * c) * S + z; }
  PUNTOS.cabeza = (PO[10] + dy) * S;
}
export const espejo = (a) => { for (let i = 0; i < 4; i++) { let t = a[i]; a[i] = a[4 + i]; a[4 + i] = t; t = a[8 + i]; a[8 + i] = a[12 + i]; a[12 + i] = t; } let t = a[16]; a[16] = a[17]; a[17] = t; t = a[31]; a[31] = a[32]; a[32] = t; for (const i of [20, 21, 23, 24, 25, 27, 28]) a[i] = -a[i]; };

// ---------- aspecto de cada jugador (inventado, fijo por persona) ----------
export const PIEL = ['#f3c9a5', '#e2ab80', '#c98a5e', '#8a5636', '#5a3522'], PELO = ['#1b1310', '#3a2618', '#5b3a1f', '#c9953e', '#8b3f1e', '#17120f'], PEI = ['corto', 'corto', 'tupe', 'rapado', 'rizos', 'corto', 'afro', 'mono', 'tupe', 'coleta', 'cresta', 'calvo'];
export const h32 = (n, k) => { n = Math.imul(n ^ (k * 0x9e3779b1), 0x85ebca6b); n ^= n >>> 13; return ((Math.imul(n, 0xc2b2ae35) >>> 0) % 9973) / 9973; };
const kitDe = (k) => ({ a: k.shirt, b: k.shirt2, c: k.shorts, d: k.socks, n: '#fff', pat: k.pattern === 'stripes' ? 'rayas' : k.pattern === 'hoops' ? 'aros' : 'liso', bota: ['#17181c', '#ffffff', '#ff5a1f', '#c8f03c'][0] });

export const VERT = `attribute float hueso; attribute vec3 tinte; uniform highp sampler2D tH; varying vec3 vT; vec4 hA, hB, hC;
void lee(){ int b=int(hueso+.5); int f=b/16; int c=(b-f*16)*3; hA=texelFetch(tH,ivec2(c,f),0); hB=texelFetch(tH,ivec2(c+1,f),0); hC=texelFetch(tH,ivec2(c+2,f),0); }
`;

