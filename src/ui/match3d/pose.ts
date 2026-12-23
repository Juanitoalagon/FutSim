/**
 * Animación de los jugadores: ciclos de andar, trotar y esprintar (ángulos de cadera y rodilla
 * de la marcha humana) y gestos (golpeo, cabezazo, segada, estirada, saque de banda, celebración).
 * Los ángulos van en grados. Todo es cálculo propio: no hay capturas ni modelos de terceros.
 */
import type { Bone } from 'three';
import { Quaternion, Vector3 } from 'three';

export const J = {
  lean: 0, side: 1, twist: 2, headX: 3, headY: 4,
  hipL: 5, hipR: 6, abdL: 7, abdR: 8, kneeL: 9, kneeR: 10, footL: 11, footR: 12,
  swL: 13, swR: 14, abL: 15, abR: 16, elL: 17, elR: 18,
  y: 19, pitch: 20, roll: 21, ground: 22,
} as const;
export const NJ = 23;
export type Pose = Float32Array;
export const newPose = (): Pose => new Float32Array(NJ);

const RUN_HIP = [34, 27, 14, 0, -12, -10, 8, 30, 46, 50, 45, 39];
const RUN_KNEE = [18, 38, 42, 30, 17, 32, 72, 98, 102, 78, 40, 18];
const RUN_FOOT = [-5, -12, -14, -4, 18, 26, 18, 6, 0, -2, -4, -6];
const WALK_HIP = [27, 24, 17, 9, 1, -7, -11, -5, 9, 21, 28, 28];
const WALK_KNEE = [4, 15, 18, 12, 6, 5, 14, 38, 58, 50, 22, 5];
const WALK_FOOT = [-2, 6, 2, -5, -9, -6, 12, 16, 4, -2, -4, -4];
function per(t: number[], u: number): number {
  const n = t.length;
  const x = (((u % 1) + 1) % 1) * n;
  const i = Math.floor(x), f = x - i;
  const a = t[(i + n - 1) % n]!, b = t[i % n]!, c = t[(i + 1) % n]!, d = t[(i + 2) % n]!;
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };

/** Metros por ciclo completo (dos pasos) según la velocidad: evita que patinen los pies. */
export function stride(v: number): number {
  return v < 2.2 ? 0.95 + v * 0.38 : 1.2 + v * 0.42;
}

/** Correr / andar / estar parado. phase en ciclos. */
export function locomotion(p: Pose, phase: number, v: number, time: number, seed: number) {
  p.fill(0);
  const run = smooth((v - 1.8) / 1.6), spr = smooth((v - 4.5) / 3.5), mov = smooth(v / 0.9);
  const leg = (u: number): [number, number, number] => {
    const h = mix(per(WALK_HIP, u), per(RUN_HIP, u) * mix(0.72, 1.12, spr), run) * mov;
    const k = mix(per(WALK_KNEE, u), per(RUN_KNEE, u) * mix(0.8, 1.12, spr), run) * mov;
    const f = mix(per(WALK_FOOT, u), per(RUN_FOOT, u), run) * mov;
    return [h, k, f];
  };
  const [hl, kl, fl] = leg(phase), [hr, kr, fr] = leg(phase + 0.5);
  const idle = 1 - mov;
  const sway = Math.sin(time * 1.1 + seed) * idle;
  p[J.hipL] = hl + 4 * idle; p[J.kneeL] = kl + 7 * idle; p[J.footL] = fl - 2 * idle;
  p[J.hipR] = hr + 3 * idle; p[J.kneeR] = kr + 6 * idle; p[J.footR] = fr - 2 * idle;
  p[J.abdL] = 5 * idle + 2; p[J.abdR] = 5 * idle + 2;
  const s = Math.sin((phase + 0.02) * Math.PI * 2 + Math.PI / 2);
  const amp = mix(20, mix(34, 52, spr), run) * mov;
  p[J.swL] = -s * amp - 8 * run + sway * 2; p[J.swR] = s * amp - 8 * run - sway * 2;
  p[J.abL] = mix(8, 15, run); p[J.abR] = mix(8, 15, run);
  p[J.elL] = mix(14, mix(72, 92, spr), run) - s * 10 * run; p[J.elR] = mix(14, mix(72, 92, spr), run) + s * 10 * run;
  p[J.lean] = mix(2, mix(7, 14, spr), run) * mov + 2 * idle;
  p[J.twist] = s * mix(5, 11, run) * mov;
  p[J.side] = sway * 1.2;
  p[J.headX] = -p[J.lean]! * 0.6;
  p[J.y] = Math.abs(Math.sin((phase * 2 + 0.17) * Math.PI)) * 0.045 * run;
  p[J.ground] = 1;
}

type Key = [number, Partial<Record<keyof typeof J, number>>];
/** Interpola fotogramas clave; lo que un fotograma no dice, se queda como estaba en la base. */
function keys(p: Pose, ks: Key[], t: number, w = 1) {
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1]![0]) i++;
  const a = ks[i]!, b = ks[Math.min(ks.length - 1, i + 1)]!;
  const f = b[0] > a[0] ? smooth((t - a[0]) / (b[0] - a[0])) : 0;
  const names = new Set([...Object.keys(a[1]), ...Object.keys(b[1])]) as Set<keyof typeof J>;
  for (const k of names) {
    const j = J[k], base = p[j]!;
    const v = mix(a[1][k] ?? base, b[1][k] ?? base, f);
    p[j] = mix(base, v, w);
  }
}
const KICK: Key[] = [
  [-0.42, {}],
  [-0.2, { hipR: -38, kneeR: 88, footR: 25, hipL: 14, kneeL: 18, lean: 2, twist: -20, swL: 50, abL: 42, elL: 30, swR: -35, abR: 28, elR: 40 }],
  [-0.06, { hipR: 4, kneeR: 78, footR: 28, hipL: 8, kneeL: 22, lean: 8, twist: -4, swL: 20, abL: 48, elL: 28, swR: -20, abR: 32, elR: 35 }],
  [0.03, { hipR: 38, kneeR: 14, footR: 26, hipL: 0, kneeL: 20, lean: 10, twist: 12, swL: -20, abL: 45, elL: 30, swR: 10, abR: 34, elR: 35 }],
  [0.16, { hipR: 72, kneeR: 12, footR: 15, hipL: -8, kneeL: 12, lean: 4, twist: 22, swL: -42, abL: 40, elL: 30, swR: 28, abR: 30, elR: 35 }],
  [0.42, {}],
];
const PASS: Key[] = [
  [-0.3, {}],
  [-0.13, { hipR: -24, kneeR: 48, footR: -4, abdR: 14, hipL: 10, kneeL: 18, twist: -12, swL: 26, abL: 26 }],
  [0.02, { hipR: 24, kneeR: 14, footR: -6, abdR: 10, hipL: 2, kneeL: 16, twist: 8, swL: -14, abL: 26 }],
  [0.14, { hipR: 42, kneeR: 12, footR: -4, abdR: 4, hipL: -4, kneeL: 12, twist: 14, swL: -22, abL: 22 }],
  [0.32, {}],
];
const HEAD: Key[] = [
  [-0.5, {}],
  [-0.36, { hipL: 42, hipR: 42, kneeL: 62, kneeR: 62, footL: -14, footR: -14, lean: 24, swL: -45, swR: -45, elL: 40, elR: 40 }],
  [-0.2, { hipL: 0, hipR: -6, kneeL: 22, kneeR: 34, footL: 35, footR: 35, lean: -14, headX: -14, swL: 80, swR: 80, abL: 45, abR: 45, elL: 70, elR: 70, ground: 0 }],
  [0, { hipL: 14, hipR: 6, kneeL: 48, kneeR: 58, footL: 30, footR: 30, lean: 18, headX: 14, swL: 25, swR: 25, abL: 55, abR: 55, elL: 70, elR: 70, ground: 0 }],
  [0.24, { hipL: 22, hipR: 18, kneeL: 30, kneeR: 34, lean: 16, abL: 40, abR: 40, ground: 1 }],
  [0.45, {}],
];
const SLIDE: Key[] = [
  [0, {}],
  [0.16, { pitch: -58, y: -0.66, hipL: 62, kneeL: 10, footL: -8, hipR: 34, kneeR: 104, lean: 10, swL: -58, abL: 40, elL: 20, swR: 20, abR: 60, elR: 40, headX: 30, ground: 0 }],
  [0.62, { pitch: -62, y: -0.7, hipL: 60, kneeL: 14, footL: -5, hipR: 38, kneeR: 108, lean: 14, swL: -62, abL: 44, elL: 20, swR: 10, abR: 60, elR: 40, headX: 30, ground: 0 }],
  [1.0, { pitch: 0, y: -0.25, hipL: 70, kneeL: 90, hipR: 20, kneeR: 90, lean: 30, ground: 0 }],
  [1.25, {}],
];
const FALL: Key[] = [
  [0, {}],
  [0.28, { pitch: 62, y: -0.55, hipL: 20, hipR: 10, kneeL: 50, kneeR: 70, swL: 110, swR: 100, elL: 50, elR: 50, abL: 30, abR: 30, ground: 0, headX: -20 }],
  [0.42, { pitch: 80, y: -0.76, hipL: 14, hipR: 6, kneeL: 30, kneeR: 60, swL: 125, swR: 115, elL: 80, elR: 80, abL: 34, abR: 34, ground: 0, headX: -25 }],
  [0.85, { pitch: 80, y: -0.76, hipL: 10, hipR: 30, kneeL: 30, kneeR: 80, swL: 110, swR: 100, elL: 90, elR: 90, abL: 34, abR: 34, ground: 0, headX: -25 }],
  [1.25, { pitch: 20, y: -0.3, hipL: 80, kneeL: 95, hipR: 10, kneeR: 95, lean: 30, ground: 0 }],
  [1.5, {}],
];
const THROW: Key[] = [
  [-0.6, { swL: 165, swR: 165, elL: 55, elR: 55, abL: 8, abR: 8, lean: -4 }],
  [-0.2, { swL: 200, swR: 200, elL: 95, elR: 95, abL: 8, abR: 8, lean: -16, hipR: -14, kneeR: 18, hipL: 14 }],
  [0, { swL: 150, swR: 150, elL: 22, elR: 22, abL: 8, abR: 8, lean: 12, hipR: -18, kneeR: 24, hipL: 14 }],
  [0.22, { swL: 95, swR: 95, elL: 12, elR: 12, abL: 10, abR: 10, lean: 22, hipR: -20, kneeR: 26, hipL: 14 }],
  [0.5, {}],
];
const CATCH: Key[] = [
  [0, {}],
  [0.25, { swL: 95, swR: 95, elL: 40, elR: 40, abL: 6, abR: 6, lean: 6 }],
  [0.7, { swL: 62, swR: 62, elL: 95, elR: 95, abL: 4, abR: 4, lean: 10 }],
  [1, {}],
];

export interface Act { kind: string; t: number; dur: number; side: number; var: number }

/** Aplica el gesto (t en segundos: 0 = contacto o inicio). */
export function applyAct(p: Pose, a: Act) {
  const t = a.t;
  switch (a.kind) {
    case 'kick': keys(p, KICK, t); break;
    case 'pass': keys(p, PASS, t); break;
    case 'head': {
      keys(p, HEAD, t);
      if (t > -0.3 && t < 0.3) p[J.y] = 0.5 * (1 - (t / 0.3) * (t / 0.3));
      break;
    }
    case 'slide': keys(p, SLIDE, t); break;
    case 'fall': keys(p, FALL, a.dur > 1.5 ? Math.min(t, Math.max(0.5, t - (a.dur - 1.5))) : t); break;
    case 'throw': keys(p, THROW, t); break;
    case 'catch': keys(p, CATCH, t); break;
    case 'dive': {
      // vuelo lateral: impulso, cuerpo estirado y caída
      const u = cl(t / Math.max(0.35, a.dur - 0.7));
      const lie = t - Math.max(0.35, a.dur - 0.7);
      const up = lie > 0.55 ? 1 - smooth((lie - 0.55) / 0.5) : 1;
      const w = smooth(u * 1.5) * up;
      const s = a.side;
      keys(p, [[0, { hipL: 40, hipR: 40, kneeL: 60, kneeR: 60, lean: 20, swL: 40, swR: 40, elL: 50, elR: 50, ground: 1 }], [0.18, { hipL: 10, hipR: 10, kneeL: 20, kneeR: 28, lean: 0, swL: 150, swR: 150, elL: 18, elR: 18, abL: 14, abR: 14, ground: 0 }]], t);
      if (up < 1) for (const j of [J.swL, J.swR]) p[j] = mix(30, 150, up);
      p[J.roll] = -s * 82 * w;
      p[J.abdL] = 10; p[J.abdR] = 14;
      const h = a.var; // altura a la que va el balón
      const fly = Math.sin(cl(u) * Math.PI * 0.75);
      p[J.y] = lie > 0 ? mix(-0.02 - 0.76 * w, 0, 1 - w) : mix(0, -0.62 + h * 0.75, w) * (0.35 + 0.65 * fly) ;
      if (lie > 0) p[J.y] = Math.max(-0.78 * w, (-0.62 + h * 0.75) * 0.8 - lie * 3.2) * w;
      p[J.ground] = w > 0.1 ? 0 : 1;
      break;
    }
    case 'celebrate': {
      const b = Math.sin(t * 7);
      if (a.var % 3 === 0) { p[J.swL] = 20; p[J.swR] = 20; p[J.abL] = 118 + b * 8; p[J.abR] = 118 - b * 8; p[J.elL] = 12; p[J.elR] = 12; p[J.lean] = -4; p[J.headX] = -12; }
      else if (a.var % 3 === 1) { p[J.swR] = 165; p[J.elR] = 20 + b * 25; p[J.abR] = 12; p[J.headX] = -10; }
      else { p[J.swL] = 20; p[J.swR] = 20; p[J.abL] = 78; p[J.abR] = 78; p[J.elL] = 6; p[J.elR] = 6; p[J.lean] = 6; p[J.roll] = b * 5; }
      break;
    }
    default:
  }
}

/** Portero en guardia. */
export function readyStance(p: Pose, w: number) {
  if (w <= 0) return;
  keys(p, [[0, { hipL: 34, hipR: 34, kneeL: 44, kneeR: 44, footL: -10, footR: -10, abdL: 12, abdR: 12, lean: 24, headX: -18, swL: 22, swR: 22, abL: 28, abR: 28, elL: 58, elR: 58 }]], 0, w);
}
export function holdBall(p: Pose, w: number) {
  if (w <= 0) return;
  keys(p, [[0, { swL: 40, swR: 40, abL: 2, abR: 2, elL: 98, elR: 98 }]], 0, w);
}
export function blend(out: Pose, a: Pose, b: Pose, k: number) {
  for (let i = 0; i < NJ; i++) out[i] = mix(a[i]!, b[i]!, k);
}

const D = Math.PI / 180;
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const AL = new Vector3(Math.SQRT1_2, Math.SQRT1_2, 0), AR = new Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0);
const q1 = new Quaternion(), q2 = new Quaternion();
const set = (b: Bone, ax: Vector3, a: number) => b.quaternion.setFromAxisAngle(ax, a * D);
const mul = (b: Bone, ax: Vector3, a: number) => b.quaternion.multiply(q1.setFromAxisAngle(ax, a * D));
const L1 = 0.435, L2 = 0.41;

/** Pasa la postura a los huesos. B: huesos en el orden del modelo. */
export function poseBones(B: Bone[], p: Pose, hipsRest: Vector3) {
  const h = B[0]!;
  h.quaternion.setFromAxisAngle(Z, p[J.roll]! * D).multiply(q2.setFromAxisAngle(X, p[J.pitch]! * D)).multiply(q1.setFromAxisAngle(Y, -p[J.twist]! * 0.5 * D));
  // la pelvis se apoya en el pie más bajo: los pies ni flotan ni se hunden
  const ext = (hip: number, knee: number) => L1 * Math.cos(hip * D) + L2 * Math.cos((hip - knee) * D);
  const low = Math.max(ext(p[J.hipL]!, p[J.kneeL]!), ext(p[J.hipR]!, p[J.kneeR]!)) - (L1 + L2);
  h.position.copy(hipsRest);
  h.position.y += low * p[J.ground]! + p[J.y]!;
  set(B[1]!, X, p[J.lean]! * 0.5); mul(B[1]!, Z, p[J.side]!); mul(B[1]!, Y, p[J.twist]! * 0.7);
  set(B[2]!, X, p[J.lean]! * 0.5); mul(B[2]!, Y, p[J.twist]! * 0.8);
  set(B[3]!, X, p[J.headX]! * 0.4);
  set(B[4]!, X, p[J.headX]! * 0.6); mul(B[4]!, Y, p[J.headY]!);
  // brazos: el modelo está con los brazos a 45°
  set(B[5]!, Z, p[J.abL]! - 45); B[5]!.quaternion.premultiply(q1.setFromAxisAngle(X, -p[J.swL]! * D));
  set(B[8]!, Z, 45 - p[J.abR]!); B[8]!.quaternion.premultiply(q1.setFromAxisAngle(X, -p[J.swR]! * D));
  set(B[6]!, AL, -p[J.elL]!);
  set(B[9]!, AR, -p[J.elR]!);
  set(B[11]!, X, -p[J.hipL]!); mul(B[11]!, Z, p[J.abdL]!);
  set(B[14]!, X, -p[J.hipR]!); mul(B[14]!, Z, -p[J.abdR]!);
  set(B[12]!, X, p[J.kneeL]!);
  set(B[15]!, X, p[J.kneeR]!);
  // el pie se queda plano cuando apoya
  const fl = p[J.hipL]! - p[J.kneeL]!, fr = p[J.hipR]! - p[J.kneeR]!;
  set(B[13]!, X, p[J.footL]! + Math.max(-25, Math.min(35, fl * (p[J.kneeL]! < 45 ? 0.75 : 0.1))));
  set(B[16]!, X, p[J.footR]! + Math.max(-25, Math.min(35, fr * (p[J.kneeR]! < 45 ? 0.75 : 0.1))));
}
