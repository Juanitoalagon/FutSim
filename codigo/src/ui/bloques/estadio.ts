/**
 * El estadio en 3D, hecho a medida del aforo: con 3.000 es una tribuna y una valla; con 60.000, un cuenco con dos
 * anillos y cubierta. Lo usan el partido y la pantalla del club, así que cuando lo amplías también lo ves al jugar.
 */
import * as THREE from 'three';
import type { Clima } from '../../core/weather';

export const L = 105, W = 68;
const FONT = '"Barlow Condensed","Arial Narrow",system-ui,sans-serif';
export interface EstadioOp {
  aforo: number;
  /** Colores del club (asientos y afición). */
  casa: [string, string];
  fuera?: [string, string];
  noche: boolean;
  /** Parte de los asientos con gente (0-1). */
  lleno: number;
  /** 0 ahorro · 1 normal */
  detalle: number;
  /** Ha nevado: cubiertas blancas. */
  nieve?: boolean;
  /** Texto del videomarcador (si lo hay). */
  marcador?: string;
}
type Lado = 'N' | 'S' | 'E' | 'O';
interface Grada { f1: number; f2: number; techo: boolean }
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Qué se construye con cada aforo. Todo crece poco a poco: cada ampliación se nota. */
export function planEstadio(aforo: number): Record<Lado, Grada> & { esquinas: boolean; pantallas: number } {
  const k = aforo / 1000, r = Math.round;
  return {
    N: { f1: r(cl(4 + k * 0.62, 4, 15)), f2: k >= 38 ? r(cl(4 + (k - 38) * 0.3, 4, 12)) : 0, techo: k >= 4 },
    S: { f1: r(cl(1.5 + k * 0.62, 2, 15)), f2: k >= 48 ? r(cl(4 + (k - 48) * 0.3, 4, 12)) : 0, techo: k >= 16 },
    E: { f1: k < 3 ? 0 : r(cl((k - 1.5) * 0.62, 2, 15)), f2: k >= 58 ? r(cl(4 + (k - 48) * 0.3, 4, 12)) : 0, techo: k >= 30 },
    O: { f1: k < 5 ? 0 : r(cl((k - 3) * 0.62, 2, 15)), f2: k >= 66 ? r(cl(4 + (k - 48) * 0.3, 4, 12)) : 0, techo: k >= 34 },
    esquinas: k >= 24, pantallas: k >= 12 ? (k >= 30 ? 2 : 1) : 0,
  };
}

/* ---------------- mallas sueltas con color por vértice ---------------- */
type P3 = [number, number, number];
export class Pieza {
  p: number[] = []; n: number[] = []; c: number[] = []; i: number[] = [];
  private col = new THREE.Color();
  /** Cuadrilátero a-b-c-d en sentido antihorario visto de frente. */
  quad(a: P3, b: P3, c: P3, d: P3, color: string | THREE.Color, luz = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    const o = this.p.length / 3, C = this.col.set(color);
    for (const q of [a, b, c, d]) { this.p.push(...q); this.n.push(nx, ny, nz); this.c.push(C.r * luz, C.g * luz, C.b * luz); }
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  /** Caja con centro en x,z y base en y. `giro` en radianes. */
  caja(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, giro = 0, abajo = false) {
    const c = Math.cos(giro), s = Math.sin(giro), h = (a: number, b: number, d: number): P3 => [x + a * c + d * s, y + b, z - a * s + d * c], X = sx / 2, Z = sz / 2;
    this.quad(h(-X, 0, Z), h(X, 0, Z), h(X, sy, Z), h(-X, sy, Z), color);
    this.quad(h(X, 0, -Z), h(-X, 0, -Z), h(-X, sy, -Z), h(X, sy, -Z), color);
    this.quad(h(X, 0, Z), h(X, 0, -Z), h(X, sy, -Z), h(X, sy, Z), color);
    this.quad(h(-X, 0, -Z), h(-X, 0, Z), h(-X, sy, Z), h(-X, sy, -Z), color);
    this.quad(h(-X, sy, Z), h(X, sy, Z), h(X, sy, -Z), h(-X, sy, -Z), color);
    if (abajo) this.quad(h(-X, 0, -Z), h(X, 0, -Z), h(X, 0, Z), h(-X, 0, Z), color);
  }
  malla(mat: THREE.Material): THREE.Mesh {
    const g = new THREE.BufferGeometry(), f = (a: number[]) => new THREE.Float32BufferAttribute(a, 3);
    g.setAttribute('position', f(this.p)); g.setAttribute('normal', f(this.n)); g.setAttribute('color', f(this.c)); g.setIndex(this.i);
    return new THREE.Mesh(g, mat);
  }
}
export const lienzo = (w: number, h: number, f: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const azar = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------------- la gente ---------------- */
let cuerpo: THREE.BufferGeometry | null = null;
/** Una persona en dos cajas; el atributo `piel` dice qué parte no lleva el color de la ropa. */
function persona(): THREE.BufferGeometry {
  if (cuerpo) return cuerpo;
  const b = new Pieza(), cara = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => b.caja(x, y, z, sx, sy, sz, c);
  cara(0, 0, 0, 0.62, 0.62, 0.36, '#ffffff'); cara(0, 0.64, 0.02, 0.34, 0.36, 0.32, '#ffffff');
  const g = b.malla(new THREE.MeshBasicMaterial()).geometry, n = g.attributes.position!.count, piel = new Float32Array(n);
  for (let i = n / 2; i < n; i++) piel[i] = 1;
  g.setAttribute('piel', new THREE.BufferAttribute(piel, 1));
  g.deleteAttribute('color');
  cuerpo = g;
  return g;
}
export interface Gente { uT: { value: number }; uF: { value: number } }
export function matGente(u: Gente, noche: boolean): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: noche ? '#c4cbd6' : '#ffffff' });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = u.uT; s.uniforms.uF = u.uF;
    s.vertexShader = 'attribute float piel; attribute vec3 tono; uniform float uT; uniform float uF; varying float vP; varying vec3 vTono;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vP = piel; vTono = tono; vec3 transformed = position; float fa = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
      transformed.y += max(0., sin(uT * (7. + fa * 3.) + fa * 6.28)) * uF * .75 + max(0., sin(uT * (1.1 + fa) + fa * 40.) - .93) * 1.6;`);
    s.fragmentShader = 'varying float vP; varying vec3 vTono;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (vP > .5) diffuseColor.rgb = vTono * diffuse;');
  };
  return m;
}
const PIELES = ['#f3c9a5', '#e2ab80', '#c98a5e', '#8a5636', '#5a3522', '#f0d2b6'];
export function grupoGente(lista: { x: number; y: number; z: number; g: number; c: string; e?: number }[], mat: THREE.Material, rnd: () => number): THREE.InstancedMesh {
  const M = new THREE.InstancedMesh(persona().clone(), mat, lista.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color(), t = new Float32Array(lista.length * 3);
  lista.forEach((p, i) => {
    const s = (p.e ?? 1) * (0.93 + rnd() * 0.16);
    M.setMatrixAt(i, m.compose(v.set(p.x, p.y, p.z), q.setFromAxisAngle(up, p.g), e.set(s, s, s)));
    M.setColorAt(i, c.set(p.c)); c.set(PIELES[Math.floor(rnd() * PIELES.length)]!).toArray(t, i * 3);
  });
  M.geometry.setAttribute('tono', new THREE.InstancedBufferAttribute(t, 3));
  M.computeBoundingSphere();
  return M;
}

/* ---------------- césped ---------------- */
let grano: THREE.DataTexture | null = null;
export function cesped(detalle: number, noche: boolean, clima: Clima = 'sol'): THREE.Mesh {
  const M = 9, s = detalle ? 17 : 11;
  const map = lienzo(Math.round((L + 2 * M) * s), Math.round((W + 2 * M) * s), (x) => {
    x.scale(s, s); x.translate(M, M);
    x.fillStyle = '#2d7434'; x.fillRect(-M, -M, L + 2 * M, W + 2 * M);
    for (let i = 0; i < 20; i++) { x.fillStyle = i % 2 ? '#409a45' : '#33843a'; x.fillRect((i * L) / 20 - (i ? 0.02 : 2), -2, L / 20 + (i === 19 || !i ? 2 : 0.04), W + 4); }
    // segada también a lo ancho, muy suave: así no parece una alfombra pintada
    for (let i = 0; i < 12; i++) if (i % 2) { x.fillStyle = 'rgba(255,255,190,0.045)'; x.fillRect(-2, (i * W) / 12, L + 4, W / 12); }
    const R = azar(7);
    for (let i = 0; i < 9000; i++) { x.fillStyle = R() > 0.5 ? 'rgba(210,255,170,0.035)' : 'rgba(0,30,0,0.045)'; const q = 0.15 + R() * 0.5; x.beginPath(); x.ellipse(R() * (L + 10) - 5, R() * (W + 10) - 5, q * 1.7, q * 0.6, R() * 0.5, 0, 7); x.fill(); }
    // manchas grandes y muy suaves: el césped nunca es de un solo verde
    for (let i = 0; i < 60; i++) { const a = R() * L, b = R() * W, q = 4 + R() * 9, d = x.createRadialGradient(a, b, 0, a, b, q); d.addColorStop(0, R() > 0.5 ? 'rgba(235,255,170,0.055)' : 'rgba(0,40,20,0.075)'); d.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = d; x.fillRect(a - q, b - q, q * 2, q * 2); }
    // gastado: áreas pequeñas, punto de penalti, centro y las bandas de los asistentes
    const gasta = (a: number, b: number, rx: number, ry: number, k: number) => { for (let i = 0; i < 46 * k; i++) { const t = R() * 6.28, d = Math.sqrt(R()); x.fillStyle = `rgba(150,140,82,${0.05 + R() * 0.07})`; x.beginPath(); x.ellipse(a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry, 0.3 + R() * 0.7, 0.2 + R() * 0.4, R() * 3, 0, 7); x.fill(); } };
    for (const d of [0, 1]) { gasta(d ? L - 1.4 : 1.4, W / 2, 1.8, 4.6, 1.5); gasta(d ? L - 11 : 11, W / 2, 1.3, 1.3, 0.5); }
    gasta(L / 2, W / 2, 2.2, 2.2, 0.5); gasta(L * 0.75, -1.5, L / 4, 0.5, 0.8); gasta(L * 0.25, W + 1.5, L / 4, 0.5, 0.8);
    if (clima === 'diluvio') for (let i = 0; i < 26; i++) { // charcos, sobre todo donde está más pisado
      const a = i < 10 ? (i % 2 ? L - 2 - R() * 9 : 2 + R() * 9) : R() * L, b = i < 10 ? W / 2 + (R() - 0.5) * 14 : R() * W;
      for (let j = 0; j < 7; j++) { x.fillStyle = 'rgba(176,196,204,0.13)'; x.beginPath(); x.ellipse(a + (R() - 0.5) * 2.4, b + (R() - 0.5) * 1.6, 0.6 + R() * 1.6, 0.4 + R() * 0.8, R(), 0, 7); x.fill(); }
    }
    if (clima === 'nieve') { // nevado, con las líneas barridas para que se vean
      x.fillStyle = 'rgba(236,242,246,0.84)'; x.fillRect(-M, -M, L + 2 * M, W + 2 * M);
      for (let i = 0; i < 170; i++) { const a = R() * (L + 14) - 7, b = R() * (W + 14) - 7, q = 2 + R() * 6, d = x.createRadialGradient(a, b, 0, a, b, q); d.addColorStop(0, i % 3 ? 'rgba(252,254,255,0.5)' : 'rgba(84,128,92,0.2)'); d.addColorStop(1, 'rgba(230,240,240,0)'); x.fillStyle = d; x.fillRect(a - q, b - q, q * 2, q * 2); }
      for (let i = 0; i < 5200; i++) { x.fillStyle = R() > 0.45 ? 'rgba(255,255,255,0.5)' : 'rgba(96,136,102,0.2)'; x.fillRect(R() * (L + 14) - 7, R() * (W + 14) - 7, 0.12 + R() * 0.4, 0.1 + R() * 0.22); }
    }
    const lineas = () => { x.strokeRect(0, 0, L, W);
    const A = (a: number, b: number, q: number, c: number, d: number) => { x.beginPath(); x.arc(a, b, q, c, d); x.stroke(); }, dot = (a: number, b: number) => { x.beginPath(); x.arc(a, b, 0.22, 0, 7); x.fill(); };
    x.beginPath(); x.moveTo(L / 2, 0); x.lineTo(L / 2, W); x.stroke(); A(L / 2, W / 2, 9.15, 0, 7); dot(L / 2, W / 2);
    for (const d of [0, 1]) {
      const X = (v: number) => (d ? L - v : v), t = Math.acos(5.5 / 9.15);
      for (const [p, h] of [[16.5, 20.16], [5.5, 9.16]] as const) x.strokeRect(d ? L - p : 0, W / 2 - h, p, h * 2);
      dot(X(11), W / 2); A(X(11), W / 2, 9.15, d ? Math.PI - t : -t, d ? Math.PI + t : t);
      A(X(0), 0, 1, d ? Math.PI / 2 : 0, d ? Math.PI : Math.PI / 2); A(X(0), W, 1, d ? Math.PI : -Math.PI / 2, d ? Math.PI * 1.5 : 0);
      // zona técnica
      const x0 = L / 2 + (d ? 5 : -19), g0 = x.lineWidth; x.setLineDash([0.7, 0.5]); x.lineWidth = g0 * 0.76; x.strokeRect(x0 - 0.5, -3.1, 15, 2.3); x.setLineDash([]); x.lineWidth = g0;
    }
    };
    if (clima === 'nieve') { x.strokeStyle = x.fillStyle = 'rgba(58,132,64,0.85)'; x.lineWidth = 0.75; lineas(); }
    x.strokeStyle = x.fillStyle = 'rgba(255,255,255,0.93)'; x.lineWidth = clima === 'nieve' ? 0.24 : 0.17; lineas();
  });
  if (!grano) { const N = 128, d = new Uint8Array(N * N * 4), R = azar(99); for (let i = 0; i < N * N; i++) { const v = 128 + (R() + R() - 1) * 100; d.set([v, v, v, 255], i * 4); } grano = new THREE.DataTexture(d, N, N); grano.wrapS = grano.wrapT = THREE.RepeatWrapping; grano.magFilter = THREE.LinearFilter; grano.minFilter = THREE.LinearMipmapLinearFilter; grano.generateMipmaps = true; grano.needsUpdate = true; }
  const mat = new THREE.MeshBasicMaterial({ map, color: noche ? '#c3cfc6' : '#ffffff' });
  // de cerca se ven las briznas: un grano fino repetido que se pierde con la distancia
  if (detalle) mat.onBeforeCompile = (sh) => { sh.uniforms.uG = { value: grano }; sh.fragmentShader = 'uniform sampler2D uG;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float gr = texture2D(uG, vMapUv * vec2(95., 66.)).r * .6 + texture2D(uG, vMapUv * vec2(27., 19.)).r * .4; diffuseColor.rgb *= .80 + .40 * gr;'); };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(L + 2 * M, W + 2 * M), mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

const MARCAS: [string, string, string][] = [['FUTSIM', '#f4f6f4', '#16202a'], ['NORTE ENERGÍA', '#17324f', '#ffd64a'], ['COLA RÍO', '#b0252c', '#ffffff'], ['BANCO SUR', '#0f6b52', '#ffffff'], ['CAFÉ PLAZA', '#f2c531', '#1b1d1f'], ['MOTOR UNO', '#1b1e27', '#8fd3ff'], ['AEROLÍNEAS LUZ', '#3a63c8', '#ffffff'], ['TELEFONÍA ECO', '#e7eef0', '#c2275a']];

export interface Estadio {
  grupo: THREE.Group;
  /** Un grupo por lado y por esquina: el que queda delante de la cámara se quita. */
  lados: Record<string, THREE.Group>;
  gente: Gente;
  /** Pone el texto del videomarcador. */
  marca: (t: string) => void;
  /** Avanza la publicidad y la grada. */
  mueve: (t: number, fiesta: number) => void;
  altura: number;
}

/** Punto a `d` metros de la línea, en un tramo del contorno (recto o esquina). `u` de 0 a 1. */
type Tramo = { lado: string; curva?: boolean; largo: (d: number) => number; en: (u: number, d: number) => [number, number, number] };
const TRAMOS: Record<string, Tramo> = {
  N: { lado: 'N', largo: () => L, en: (u, d) => [-L / 2 + u * L, -W / 2 - d, 0] },
  E: { lado: 'E', largo: () => W, en: (u, d) => [L / 2 + d, -W / 2 + u * W, -Math.PI / 2] },
  S: { lado: 'S', largo: () => L, en: (u, d) => [L / 2 - u * L, W / 2 + d, Math.PI] },
  O: { lado: 'O', largo: () => W, en: (u, d) => [-L / 2 - d, W / 2 - u * W, Math.PI / 2] },
};
([['NE', 1, -1, -Math.PI / 2], ['SE', 1, 1, 0], ['SO', -1, 1, Math.PI / 2], ['NO', -1, -1, Math.PI]] as const).forEach(([k, sx, sz, a0]) => {
  TRAMOS[k] = { lado: k, curva: true, largo: (d) => (d * Math.PI) / 2, en: (u, d) => { const a = a0 + (u * Math.PI) / 2; return [(sx * L) / 2 + Math.cos(a) * d, (sz * W) / 2 + Math.sin(a) * d, -a - Math.PI / 2]; } };
});

export function hacerEstadio(o: EstadioOp): Estadio {
  const P = planEstadio(o.aforo), grupo = new THREE.Group(), R = azar(5 + Math.round(o.aforo / 500));
  const lados: Record<string, THREE.Group> = {};
  for (const k of Object.keys(TRAMOS)) grupo.add((lados[k] = new THREE.Group()));
  const gente: Gente = { uT: { value: 0 }, uF: { value: 0 } }, mg = matGente(gente, o.noche);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const D0 = 7.2, PR = 0.98, hormigon = o.noche ? '#59626b' : '#a9b0b2', asiento = o.casa[0], asiento2 = o.casa[1];
  const afic = [o.casa[0], o.casa[0], o.casa[0], o.casa[1], '#e9e4da', '#2b3440', '#7d8790', '#b98f6b'], visita = o.fuera ? [o.fuera[0], o.fuera[0], o.fuera[1], '#e9e4da', '#2b3440'] : afic;
  let altura = 0;

  const grada = (k: string, G: Grada) => {
    const T = TRAMOS[k]!, curva = !!T.curva, b = new Pieza(), pers: Parameters<typeof grupoGente>[0] = [], bloques: Parameters<typeof grupoGente>[0][] = [];
    const seg = curva ? 6 : 1, pt = (u: number, d: number, y: number): P3 => { const [x, z] = T.en(u, d); return [x, y, z]; };
    const tira = (d0: number, y0: number, d1: number, y1: number, c: string, luz = 1) => { for (let i = 0; i < seg; i++) { const a = i / seg, e = (i + 1) / seg; b.quad(pt(a, d0, y0), pt(e, d0, y0), pt(e, d1, y1), pt(a, d1, y1), c, luz); } };
    const anillo = (filas: number, d0: number, y0: number, alto: number, seg2: boolean) => {
      // murete de delante, con el color del club
      tira(d0, seg2 ? y0 - 1.5 : 0, d0, y0, seg2 ? asiento2 : hormigon, seg2 ? 0.95 : 0.8);
      for (let f = 0; f < filas; f++) {
        const d = d0 + f * PR, y = y0 + f * alto, l = 0.86 + 0.14 * (1 - f / 16);
        tira(d, y, d + PR, y, hormigon, l * 0.82);
        if (f) tira(d, y - alto, d, y, f % 5 === 4 ? asiento2 : asiento, l * (f % 2 ? 0.9 : 0.8));
        const n = Math.floor(T.largo(d + 0.5) / 1.02);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n, m = u * T.largo(d);
          if (!curva && Math.abs(((m + 0.1) % 15) - 7.5) < 0.62) continue; // escaleras
          if (R() > o.lleno * (1 - f * 0.008)) continue;
          const [x, z, g] = T.en(u, d + 0.42 + (R() - 0.5) * 0.12), away = o.fuera && (k === 'E' ? u > 0.62 : k === 'SE');
          (curva ? pers : (bloques[Math.floor(u * 4)] ??= [])).push({ x: x + (R() - 0.5) * 0.16, y, z, g, c: (away ? visita : afic)[Math.floor(R() * (away ? visita : afic).length)]!, e: 1.12 });
        }
        // escaleras
        if (!curva) for (let m = 7.5; m < T.largo(d); m += 15) { const u0 = (m - 0.6) / T.largo(d), u1 = (m + 0.6) / T.largo(d); if (f) b.quad(pt(u0, d - 0.02, y - alto), pt(u1, d - 0.02, y - alto), pt(u1, d - 0.02, y), pt(u0, d - 0.02, y), '#d8d2bd', 0.75); }
      }
      return [d0 + filas * PR, y0 + (filas - 1) * alto] as const;
    };
    let [d, y] = anillo(G.f1, D0, 1.25, 0.56, false);
    if (G.f2) { tira(d - 1.6, y + 2.9, d + 0.4, y + 2.9, hormigon, 0.5); tira(d, y, d, y + 3, '#39424a', 0.7); [d, y] = anillo(G.f2, d - 1.4, y + 3.9, 0.74, true); }
    // pared de atrás y remate
    const cima = y + (G.techo ? 5.4 : 1.6), n = Math.max(1, Math.round(T.largo(d) / 7));
    tira(d, y, d, y + 1.6, hormigon, 0.7);
    for (let i = 0; i < n; i++) { // fachada por paños, con ventanales y una franja del club
      const a = i / n, e = (i + 1) / n, q = (u0: number, u1: number, h0: number, h1: number, c: string, sal = 0) => b.quad(pt(u1, d + 0.3 + sal, h0), pt(u0, d + 0.3 + sal, h0), pt(u0, d + 0.3 + sal, h1), pt(u1, d + 0.3 + sal, h1), c);
      q(a, e, 0, cima, i % 2 ? '#b9c0c1' : '#aab2b4'); if (cima > 5) q(a + 0.12 / n, e - 0.12 / n, 1, Math.min(4, cima * 0.4), o.noche ? '#ffe2a0' : '#3d5566', 0.06); q(a, e, cima - 1.5, cima, asiento, 0.08);
    }
    if (!curva) for (const u of [0, 1]) { // laterales de la grada
      const w = (d0: number, y0: number, d1: number, y1: number) => { const q: [P3, P3, P3, P3] = [pt(u, d0, 0), pt(u, d1, 0), pt(u, d1, y1), pt(u, d0, y0)]; b.quad(...(u ? q : [q[1], q[0], q[3], q[2]] as typeof q), hormigon, 0.62); };
      w(D0, 1.25, D0 + G.f1 * PR, 1.25 + G.f1 * 0.56); if (G.f2) w(D0 + G.f1 * PR, y, d + 0.3, y + 1.2);
    }
    if (G.techo) {
      const fondo = (d - D0) * (G.f2 ? 0.8 : 0.72) + 2, d1 = d + 0.6, d2 = d1 - fondo, y1 = cima, y2 = cima + 1.5;
      tira(d2, y2, d1, y1, o.nieve ? (o.noche ? '#c3cdd4' : '#fbfdff') : o.noche ? '#7c868e' : '#dfe4e5'); tira(d2, y2 - 0.12, d1, y1 - 0.12, '#59636b', 0.8); tira(d2, y2 - 0.75, d2, y2 + 0.2, asiento);
      if (o.noche) tira(d2 + 0.15, y2 - 0.7, d2 + 0.9, y2 - 0.6, '#fffbe6', 3);
      // los extremos de la cubierta, rematados
      if (!curva) for (const u of [0, 1]) b.quad(pt(u, d2, y2 - 1), pt(u, d1, y1 - 1), pt(u, d1, y1 + 0.05), pt(u, d2, y2 + 0.05), asiento);
      if (!curva) for (let i = 0; i <= n; i += 2) { const [x, z] = T.en(i / n, d - 0.2); b.caja(x, y, z, 0.35, cima - y, 0.35, '#e9ecec'); }
      altura = Math.max(altura, y2);
    }
    altura = Math.max(altura, cima);
    const g = lados[T.lado]!; g.add(b.malla(mat));
    for (const l of [pers, ...bloques]) if (l?.length) g.add(grupoGente(l, mg, R));
  };
  for (const k of ['N', 'S', 'E', 'O'] as const) if (P[k].f1) grada(k, P[k]);
  if (P.esquinas) for (const [k, a, b] of [['NE', 'N', 'E'], ['SE', 'S', 'E'], ['SO', 'S', 'O'], ['NO', 'N', 'O']] as const) grada(k, { f1: Math.min(P[a].f1, P[b].f1), f2: Math.min(P[a].f2, P[b].f2), techo: P[a].techo && P[b].techo });

  /* vallas de publicidad: paneles luminosos que van pasando */
  const ads = lienzo(2048, 64, (x, w, h) => MARCAS.forEach(([t, b, c], i) => { const q = w / MARCAS.length; x.fillStyle = b; x.fillRect(i * q, 0, q - 2, h); x.fillStyle = c; x.font = `700 42px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, (i + 0.5) * q, h / 2 + 3, q - 24); }));
  ads.wrapS = THREE.RepeatWrapping;
  const placas: THREE.Texture[] = [];
  const valla = (len: number, x: number, z: number, ry: number) => {
    const t = ads.clone(); t.repeat.set(len / 62, 1); t.needsUpdate = true; placas.push(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.05), new THREE.MeshBasicMaterial({ map: t })), q = new THREE.Group(), c = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 0.25), new THREE.MeshLambertMaterial({ color: '#22282d' }));
    m.position.set(0, 0.56, 0.14); c.position.set(0, 0.55, 0); q.add(m, c); q.position.set(x, 0, z); q.rotation.y = ry; grupo.add(q);
  };
  valla(L + 6, 0, -W / 2 - 5.6, 0); valla(L + 6, 0, W / 2 + 5.6, Math.PI); valla(W + 6, -L / 2 - 5.9, 0, Math.PI / 2); valla(W + 6, L / 2 + 5.9, 0, -Math.PI / 2);

  /* banquillos con los suplentes, banderines, fotógrafos y torres de luz */
  const b = new Pieza(), sup: Parameters<typeof grupoGente>[0] = [], cristal = new THREE.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
  for (const d of [0, 1]) {
    const kit = d ? o.fuera ?? o.casa : o.casa, x0 = (d ? 5 : -19), z = -W / 2 - 4.35;
    b.caja(x0 + 7, 0, z - 0.1, 14.4, 0.16, 1.9, '#8d979c'); b.caja(x0 + 7, 0.16, z - 0.95, 14.4, 2.2, 0.12, '#3b454d'); for (const x of [x0 - 0.15, x0 + 14.15]) b.caja(x, 0.16, z - 0.2, 0.12, 2, 1.6, '#e6eaeb');
    for (let i = 0; i < 9; i++) { const x = x0 + 1.4 + i * 1.4; b.caja(x, 0.16, z - 0.35, 0.9, 0.5, 0.8, kit[0]); b.caja(x, 0.66, z - 0.75, 0.9, 0.9, 0.12, kit[0]); if (i !== 4) sup.push({ x, y: 0.55, z: z - 0.3, g: 0, c: i % 5 === 3 ? '#20262b' : d ? '#e8803a' : '#c9dc3c', e: 1.2 }); }
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 14.4, 8, 1, true, Math.PI / 2, Math.PI / 2.2), cristal); arco.rotation.z = Math.PI / 2; arco.rotation.y = 0; arco.position.set(x0 + 7, 0.75, z + 0.85); grupo.add(arco);
    for (const s of [-1, 1]) { const X = (s * L) / 2, Z = d ? W / 2 : -W / 2; b.caja(X, 0, Z, 0.09, 1.7, 0.09, '#f4f4f0'); b.quad([X, 1.7, Z], [X, 1.15, Z], [X - s * 0.85, 1.36, Z + 0.1], [X - s * 0.85, 1.48, Z + 0.1], '#ffd21f', 1.6); }
    for (let i = 0; i < 7; i++) { const s = d ? 1 : -1, zz = (i < 4 ? -1 : 1) * (7 + (i % 4) * 2.3 + R()); sup.push({ x: s * (L / 2 + 4.6), y: 0.05, z: zz, g: -s * Math.PI / 2, c: '#f28a2e', e: 1.1 }); b.caja(s * (L / 2 + 4), 0.55, zz, 0.7, 0.3, 0.3, '#15181b'); }
  }
  const lamp: P3[] = [];
  if (!P.N.techo || !P.S.techo || o.aforo < 30000) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (L / 2 + 10), z = sz * (W / 2 + 12), h = 17 + Math.min(12, o.aforo / 2500); b.caja(x, 0, z, 0.8, h, 0.8, '#7f8a92'); b.caja(x - sx * 0.2, h, z - sz * 0.3, 5, 3, 0.6, '#3a444c', Math.atan2(-sx, -sz) + Math.PI); lamp.push([x - sx * 0.6, h + 1.5, z - sz * 0.6]);
    altura = Math.max(altura, h * 0.7);
  }
  grupo.add(b.malla(mat), grupoGente(sup, mg, R));
  if (lamp.length) { // focos
    const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6, 2.5), new THREE.MeshBasicMaterial({ color: o.noche ? '#fffdf0' : '#dfe6ea', side: THREE.DoubleSide }), lamp.length), q = new THREE.Object3D();
    lamp.forEach((p, i) => { q.position.set(...p); q.lookAt(0, 0, 0); q.updateMatrix(); g.setMatrixAt(i, q.matrix); }); grupo.add(g);
  }

  /* videomarcador */
  const cm = document.createElement('canvas'); cm.width = 512; cm.height = 224;
  const tm = new THREE.CanvasTexture(cm); tm.colorSpace = THREE.SRGBColorSpace;
  let puesto = '';
  const marca = (t: string) => {
    if (t === puesto) return; puesto = t;
    const x = cm.getContext('2d')!, [a, r = '', c = '', min = ''] = t.split('|'); x.fillStyle = '#0b1217'; x.fillRect(0, 0, 512, 224); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (!r) { x.fillStyle = '#f4f6f4'; x.font = `700 74px ${FONT}`; x.fillText(a!, 256, 116, 480); } else {
      x.fillStyle = '#f4f6f4'; x.font = `700 78px ${FONT}`; x.fillText(a!, 92, 92, 150); x.fillText(c, 420, 92, 150); x.fillStyle = '#ffe45c'; x.font = `700 104px ${FONT}`; x.fillText(r, 256, 96, 136); x.fillStyle = '#8fd3a4'; x.font = `600 52px ${FONT}`; x.fillText(min, 256, 184, 200);
    }
    tm.needsUpdate = true;
  };
  marca(o.marcador ?? 'FUTSIM');
  for (let i = 0; i < P.pantallas; i++) {
    const s = i ? 1 : -1, G = s > 0 ? P.E : P.O, g = new THREE.Group(), alto = Math.max(9, 1.25 + G.f1 * 0.56 + (G.f2 ? 3.9 + G.f2 * 0.74 : 0) + (G.techo ? 8.4 : 3)), dd = D0 + (G.techo ? 3 : G.f1 * PR + 0.5);
    const c = new THREE.Mesh(new THREE.BoxGeometry(16.6, 7.8, 0.7), new THREE.MeshLambertMaterial({ color: '#1a2127' })), p = new THREE.Mesh(new THREE.PlaneGeometry(15.8, 6.9), new THREE.MeshBasicMaterial({ map: tm }));
    p.position.z = 0.38; g.add(c, p); if (!G.techo) for (const q of [-5, 5]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, alto, 0.5), new THREE.MeshLambertMaterial({ color: '#5d6870' })); m.position.set(q, -alto / 2 - 1, -0.4); g.add(m); }
    g.position.set(s * (L / 2 + dd), alto, 0); g.rotation.y = (-s * Math.PI) / 2; lados[s > 0 ? 'E' : 'O']!.add(g); altura = Math.max(altura, alto + 4);
  }

  return {
    grupo, lados, gente, marca, altura,
    mueve: (t, f) => { gente.uT.value = t; gente.uF.value += (f - gente.uF.value) * 0.06; const k = Math.floor(t / 9), u = cl((t % 9) - 8.2, 0, 0.8) / 0.8, off = (k + u * u * (3 - 2 * u)) / MARCAS.length; for (const q of placas) q.offset.x = off; },
  };
}

/** Porterías con su red. */
export function porterias(): { grupo: THREE.Group; red: (i: number, x: number) => void } {
  const g = new THREE.Group(), bl = new THREE.MeshLambertMaterial({ color: '#ffffff' }), redes: THREE.LineSegments[] = [], GH = 2.44;
  for (const d of [0, 1]) {
    const q = new THREE.Group();
    const tubo = (a: P3, c: P3, r: number) => { const A = new THREE.Vector3(...a), v = new THREE.Vector3(...c).sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 8), bl); m.position.copy(A).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); q.add(m); };
    tubo([0, 0, -3.66], [0, GH, -3.66], 0.1); tubo([0, 0, 3.66], [0, GH, 3.66], 0.1); tubo([0, GH, -3.66], [0, GH, 3.66], 0.1);
    for (const z of [-3.66, 3.66]) { tubo([0, GH, z], [0.8, GH, z], 0.04); tubo([0.8, GH, z], [2.2, 0, z], 0.04); }
    const P: number[] = [], B = 2.2, N = 26, mx = (a: number, b: number, t: number) => a + (b - a) * t;
    for (let i = 0; i <= N; i++) { const z = mx(-3.66, 3.66, i / N); P.push(0, GH, z, 0.8, GH, z, 0.8, GH, z, B, 0, z); }
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = mx(0.8, B, u), y = GH * (1 - u); P.push(x, y, -3.66, x, y, 3.66); for (const z of [-3.66, 3.66]) P.push(0, y, z, x, y, z); }
    for (const z of [-3.66, 3.66]) for (let i = 1; i < 5; i++) { const x = (i / 5) * 2.2; P.push(x, 0, z, x, x < 0.8 ? GH : GH * (1 - (x - 0.8) / 1.4), z); }
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }));
    q.add(net); redes.push(net); q.position.x = d ? L / 2 : -L / 2; q.scale.x = d ? 1 : -1; g.add(q);
  }
  return { grupo: g, red: (i, x) => { redes[i]!.scale.x = x; } };
}
