// @ts-nocheck
// animaciones.js — biblioteca de movimientos. Cada clip son poses clave en grados.
// Brazos  aL/aR: [adelante, abrir, girar hacia dentro, codo]
// Piernas lL/lR: [adelante, abrir, punta hacia fuera, rodilla]   fL/fR: punta del pie arriba(+)/abajo(-)
// sp: tronco [adelante, giro, lado]  hd: cabeza [baja, gira, ladea]  rt: cuerpo entero [giro, vuelco, ladeo]
// mv: [desplazamiento lateral]  ai: altura del salto  fl: pies planos (1) o sueltos (0)  mo: boca  br: cejas
import { track } from './personajes';

const CH = { aL: [0, 4], aR: [4, 4], lL: [8, 4], lR: [12, 4], fL: [16, 1], fR: [17, 1], fl: [18, 1], sp: [19, 3], hd: [22, 3], rt: [25, 3], mv: [28, 1], z: [29, 1], ai: [30, 1], wL: [31, 1], wR: [32, 1], mo: [33, 1], br: [34, 1] };
const REST = new Float32Array(35); REST.set([4, 14, 0, 18, 4, 14, 0, 18, 2, 5, 10, 4, 2, 5, 10, 4, 0, 0, 1]);
const arr = (v) => (Array.isArray(v) ? v : [v]);

export class Clip {
  constructor(nombre, dur, keys, op = {}) {
    Object.assign(this, { nombre, dur }, op); const K = Array.from({ length: 35 }, () => new Map());
    for (const [t, pose] of keys) for (const c in pose) { const [o, n] = CH[c]; arr(pose[c]).forEach((v, i) => { if (i < n && v !== null && v !== undefined) K[o + i].set(+t.toFixed(4), v); }); }
    const f = (m, i, per) => { if (!m.size) return () => REST[i]; const e = [...m].sort((a, b) => a[0] - b[0]); return track(e.map((q) => q[0]), e.map((q) => q[1]), per); };
    this.z = K[29].size ? f(K[29], 29, 0) : () => 0; this.zEnd = this.z(dur);
    this.f = K.map((m, i) => (i === 29 ? () => 0 : f(m, i, dur)));
  }
  sample(t, out) { for (let i = 0; i < 35; i++) out[i] = this.f[i](t); return out; }
}

// ciclo de zancada: tabla de una pierna; la otra va medio ciclo después
const RUN = [[0, 40, 16, 8], [.12, 27, 36, 0], [.28, 2, 28, 0], [.42, -30, 14, -30], [.55, -32, 72, -45], [.70, 12, 112, -25], [.85, 58, 86, 2]];
export const WALK = [[0, 26, 4, 16], [.12, 20, 16, 0], [.30, 2, 8, 0], [.48, -20, 8, -16], [.62, -18, 46, -32], [.77, 14, 58, -8], [.90, 28, 24, 10]];
export function ciclo(t0, T, n = 1, { tab = RUN, amp = 1, abre = 4, S = 2.5, z0 = 0, brazo = 52, codo = 88, lean = 14, vuelo = .06, brazos = true, giro = 13 } = {}) {
  const K = [];
  for (let c = 0; c < n; c++) {
    for (const [p, s, k, f] of tab) { K.push([t0 + (c + p) * T, { lR: [s * amp, abre, 5, k], fR: f }]); const q = c + ((p + .5) % 1); K.push([t0 + q * T, { lL: [s * amp, abre, 5, k], fL: f }]); }
    for (let i = 0; i < 4; i++) {
      const co = Math.cos((i / 4 + .06) * 2 * Math.PI), t = t0 + (c + i / 4) * T, o = { sp: [lean, -giro * co, 2 * Math.sin(i * Math.PI / 2)], rt: [giro * .45 * co, 0, 0], hd: [-lean * .55, giro * .55 * co, 0] };
      if (brazos) { o.aL = [4 + brazo * co, 10, 10, codo + 14 * co]; o.aR = [4 - brazo * co, 10, 10, codo - 14 * co]; }
      K.push([t, o]);
    }
    if (vuelo) for (const [p, a] of [[.02, 0], [.36, 0], [.47, vuelo], [.52, 0], [.86, 0], [.97, vuelo]]) K.push([t0 + (c + p) * T, { ai: a }]);
  }
  K.push([t0, { z: z0 }], [t0 + n * T, { z: z0 + n * S }]);
  return K;
}
const both = (l, f) => ({ lL: l, lR: l, ...(f !== undefined ? { fL: f, fR: f } : {}) });
const arms = (a) => ({ aL: a, aR: a });

export const GESTOS = {
  chut: new Clip('Chut', 2.35, [
  ...ciclo(0, .6), ...ciclo(1.7, .65, 1, { S: 2.4, z0: 4.35 }),
  [.72, { lR: [6, 4, 5, 32], fR: 0, lL: [30, 6, 5, 92] }],
  [.86, { lL: [34, 3, 4, 20], fL: 6, lR: [-38, 12, 12, 66], fR: -42, sp: [-3, -22, -4], rt: [-14, 0, 0], aL: [18, 84, 0, 22], aR: [-34, 34, 0, 42], ai: 0, hd: [20, 8, 0], z: 3.15 }],
  [.98, { lL: [12, 3, 4, 30], fL: 0, lR: [-30, 16, 12, 108], sp: [2, -25, -5], aL: [16, 95, 0, 14], aR: [-42, 30, 0, 40], hd: [24, 10, 0], br: -1 }],
  [1.08, { lL: [-3, 3, 4, 24], lR: [24, 5, 0, 20], fR: -46, sp: [15, 6, 0], rt: [12, 0, 0], aL: [32, 60, 30, 34], aR: [-46, 42, 0, 25], hd: [22, -4, 0], mo: 0, z: 3.42 }],
  [1.22, { lL: [-14, 2, 4, 10], fL: -26, lR: [90, -6, 0, 10], fR: -32, sp: [-9, 22, 0], rt: [20, 0, 0], aL: [58, 26, 42, 44], aR: [-54, 46, 0, 18], ai: .05, hd: [2, -8, 0], mo: .5 }],
  [1.45, { lR: [58, 0, 3, 46], fR: 6, lL: [-24, 3, 4, 34], fL: -30, sp: [8, 8, 0], rt: [6, 0, 0], ai: 0, aL: [40, 14, 12, 80], aR: [-30, 20, 0, 60], hd: [-4, 0, 0], z: 3.85, mo: .2, br: 0 }],
]),
  entrada: new Clip('Entrada', 2.5, [
  ...ciclo(0, .6), ...ciclo(1.88, .62, 1, { S: 2.4, z0: 5.1 }),
  [.60, { fl: 1 }],
  [.76, { lR: [46, 4, 0, 26], lL: [-8, 8, 0, 60], fL: -20, sp: [2, 12, 0], rt: [6, -14, 0], aL: [-20, 30, 0, 50], aR: [30, 50, 0, 50], ai: 0, hd: [10, -6, 0], fl: .5, z: 3.1 }],
  [.94, { lR: [54, 3, 0, 6], fR: 12, lL: [42, 26, 84, 122], fL: -10, sp: [30, 14, 0], rt: [14, -50, 8], aL: [-58, 34, 0, 12], aR: [36, 84, 0, 30], hd: [14, -14, 0], fl: 0, br: -1, mo: .3, z: 3.75 }],
  [1.36, { lR: [58, 3, 0, 4], fR: 14, lL: [44, 28, 86, 124], fL: -10, sp: [34, 12, 0], rt: [12, -52, 10], aL: [-60, 34, 0, 16], aR: [50, 78, 0, 38], hd: [12, -12, 0], fl: 0, z: 4.75 }],
  [1.62, { lR: [44, 6, 0, 78], fR: 0, lL: [66, 14, 20, 112], fL: 0, sp: [40, 4, 0], rt: [6, -14, 4], aL: [-24, 30, 0, 40], aR: [40, 40, 0, 60], hd: [-10, 0, 0], fl: .7, br: 0, mo: 0, z: 4.95 }],
  [1.75, { lR: [52, 5, 0, 60], lL: [-6, 5, 0, 50], fL: -10, sp: [28, 0, 0], rt: [2, 0, 0], fl: 1, z: 5.02 }],
]),
  cabezazo: new Clip('Cabezazo', 2, [
  [0, { ...both([22, 8, 9, 40], 0), sp: [12, 0, 0], ...arms([8, 26, 0, 56]), hd: [-14, 0, 0], ai: 0 }],
  [.36, { ...both([46, 9, 9, 88], 0), sp: [32, 0, 0], ...arms([-48, 20, 0, 44]), hd: [-34, 0, 0], ai: 0 }],
  [.54, { ...both([0, 5, 4, 5], -42), sp: [-4, 0, 0], ...arms([62, 36, 0, 62]), hd: [-22, 0, 0], ai: .02 }],
  [.76, { lL: [-22, 6, 4, 62], lR: [-14, 6, 4, 48], fL: -34, fR: -34, sp: [-24, 0, 0], ...arms([26, 72, 0, 64]), hd: [-20, 0, 0], ai: .46, br: -1, mo: 0 }],
  [.88, { lL: [22, 6, 4, 26], lR: [28, 6, 4, 34], fL: -24, fR: -24, sp: [26, 0, 0], ...arms([-34, 56, 0, 50]), hd: [20, 0, 0], ai: .44, mo: .4 }],
  [1.12, { ...both([36, 9, 9, 62], 2), sp: [26, 0, 0], ...arms([10, 50, 0, 40]), hd: [-10, 0, 0], ai: 0 }],
  [1.5, { ...both([22, 8, 9, 40], 0), sp: [12, 0, 0], ...arms([8, 26, 0, 56]), hd: [-8, 0, 0], ai: 0, br: 0, mo: 0 }],
]),
  parada: new Clip('Parada', 3.2, [
  [0, { ...both([32, 18, 12, 60], 0), sp: [24, 0, 0], ...arms([26, 34, 0, 62]), hd: [-18, 0, 0], rt: [0, 0, 0], mv: 0, ai: 0, fl: 1 }],
  [.32, { lL: [40, 28, 12, 78], lR: [14, 24, 12, 34], sp: [24, 8, 12], ...arms([18, 30, 0, 74]), rt: [0, 0, 8], mv: .14, ai: 0, fl: 1 }],
  [.54, { lL: [30, 6, 10, 46], lR: [-6, 34, 10, 12], fL: -20, fR: -34, sp: [6, 6, 16], aL: [118, 26, 0, 26], aR: [112, 6, 10, 40], rt: [0, 0, 36], hd: [-8, 12, -8], mv: .5, ai: .06, fl: .2, br: -1 }],
  [.80, { lL: [6, 0, 4, 22], lR: [18, 16, 6, 44], fL: -35, fR: -35, sp: [-6, 4, 8], aL: [168, 6, 0, 6], aR: [158, 0, 14, 10], rt: [0, 0, 80], hd: [-10, 0, -14], mv: 1.15, ai: .42, fl: 0, mo: .5 }],
  [1.10, { lL: [16, 0, 4, 34], lR: [34, 14, 6, 60], sp: [4, 0, 4], aL: [150, 6, 0, 20], aR: [140, 0, 14, 26], rt: [6, 0, 90], hd: [0, 0, -6], mv: 1.5, ai: 0, fl: 0, mo: .2 }],
  [1.55, { lL: [50, 4, 4, 78], lR: [60, 12, 6, 92], sp: [26, 0, 0], aL: [86, 6, 10, 74], aR: [84, 6, 10, 80], rt: [14, 0, 84], hd: [10, 0, 0], mv: 1.55, ai: 0, fl: 0, mo: 0 }],
  [2.05, { lL: [84, 12, 6, 104], lR: [4, 10, 6, 96], sp: [22, 0, 0], aL: [50, 8, 16, 88], aR: [50, 8, 16, 88], rt: [8, 0, 10], hd: [-6, 0, 0], mv: 1.3, fl: .8 }],
  [2.4, { lL: [40, 12, 10, 58], lR: [20, 12, 10, 42], sp: [16, 0, 0], aL: [48, 8, 16, 84], aR: [48, 8, 16, 84], rt: [0, 0, 0], mv: .95, fl: 1, br: 0 }],
  [2.62, { lL: [34, 22, 10, 62], lR: [22, 4, 10, 60], mv: .62 }], [2.82, { lL: [24, 6, 10, 52], lR: [34, 24, 10, 56], mv: .32 }], [3.02, { lL: [34, 20, 10, 62], lR: [28, 10, 10, 60], mv: .1, ...arms([34, 24, 6, 70]) }],
]),
  celebrar: new Clip('Celebrar', 1.9, [
  [0, { ...both([20, 8, 8, 38], 0), sp: [10, 0, 0], ...arms([14, 24, 0, 80]), hd: [-6, 0, 0], ai: 0, mo: .7, br: 1 }],
  [.30, { ...both([46, 9, 8, 90], 0), sp: [30, -10, 0], aL: [-30, 22, 0, 50], aR: [-46, 20, 0, 60], hd: [-26, 0, 0], ai: 0, mo: .4 }],
  [.46, { ...both([2, 5, 4, 6], -42), sp: [-4, 0, 0], aL: [40, 40, 0, 80], aR: [110, 20, 0, 70], ai: .02 }],
  [.70, { lL: [44, 10, 4, 100], lR: [-14, 8, 4, 56], fL: -30, fR: -34, sp: [-12, 14, 0], aL: [30, 42, 10, 112], aR: [172, 6, 0, 8], hd: [-14, 0, 0], ai: .58, mo: 1 }],
  [1.0, { ...both([38, 9, 8, 68], 2), sp: [22, 6, 0], aL: [24, 34, 0, 90], aR: [150, 10, 0, 40], hd: [-14, 0, 0], ai: 0, mo: 1 }],
  [1.22, { ...both([26, 9, 8, 50], 0), sp: [16, 10, 0], aL: [20, 30, 0, 84], aR: [54, 14, 0, 128], hd: [-4, 0, 0], ai: 0, mo: 1 }],
  [1.42, { ...both([16, 8, 8, 30], 0), sp: [4, 0, 0], aL: [18, 28, 0, 84], aR: [118, 10, 0, 90], hd: [-12, 0, 0], mo: .9 }],
  [1.62, { ...both([28, 9, 8, 52], 0), sp: [16, 8, 0], aL: [16, 26, 0, 84], aR: [48, 14, 0, 128], hd: [-4, 0, 0], mo: 1 }],
]),
};
