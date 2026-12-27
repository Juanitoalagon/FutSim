/**
 * El partido visto desde arriba: chapas con el número, el balón a escala y las líneas que explican la jugada
 * (pases, desmarques, línea defensiva y fuera de juego), con el campo metido en su estadio: vallas, banquillos y grada.
 * Va unas décimas por detrás del motor, así que sabe adónde va cada balón y cada carrera.
 */
import { flightAt, type Match } from '../core/engine';
import { gkKitsOf, type Kit } from '../core/clubs';

/** Encuadres: siguiendo el balón, campo entero, campo de pie y de cerca (repeticiones). */
export type BoardCam = `top${string}`;
export const isBoard = (c: string): c is BoardCam => c.startsWith('top');
/** `back`: unir la defensa (nunca, solo cuando te atacan, siempre). */
export interface BoardShow { passes: boolean; runs?: boolean; back: 'no' | 'def' | 'si'; offside: boolean; allNames: boolean }
export const SHOW0: BoardShow = { passes: true, runs: false, back: 'def', offside: true, allNames: false };

const L = 105, W = 68, STEP = 0.2;
/** Metros que se pintan alrededor del césped (vallas y grada). */
const M = 17;
const ADS = ['FUTSIM', 'NORTE ENERGÍA', 'COLA RÍO', 'BANCO SUR', 'AEROLÍNEAS LUZ', 'CAFÉ PLAZA', 'MOTOR UNO', 'TELEFONÍA ECO'];
interface Frame {
  n: number;
  /** x, y, orientación x, y, carrera (0/1), destino x, y */
  px: Float32Array;
  on: Uint8Array;
  ball: [number, number, number];
  state: string;
  owner: number;
  fl: Match['flight'];
  ft: number;
  dead: string | null;
  taker: number;
  danger: number;
  poss: 0 | 1;
  off: number;
}
interface Act { kind: string; pid: number; n0: number; dx: number; dy: number; dur: number }
interface Chip { x: number; y: number; v: number; head: number; ox: number; oy: number; run: number; rx: number; ry: number; seen: boolean; al: number }
interface Trace { pts: number[]; shot: boolean; team: number; until: number; fl: object }

const K = 7;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const lum = (h: string) => { const [r, g, b] = rgb(h); return r * 0.299 + g * 0.587 + b * 0.114; };
const far = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const FONT = "'Barlow Condensed', 'Arial Narrow', system-ui, sans-serif";

export class BoardView {
  readonly is2d = true;
  private vista = 'top';
  /** Las cámaras que solo existen en 3D se ven aquí como la más parecida. */
  get cam() { return this.vista; }
  set cam(c: string) { this.vista = ['top', 'topfull', 'topup', 'topzoom', 'orbit'].includes(c) ? c : c === 'toplat' || c === 'topotra' || c === 'topcen' ? 'topfull' : 'top'; }
  labels = true;
  show: BoardShow = SHOW0;
  owner = -1;
  orbit = { a: 0, r: 0, h: 0, x: 0, z: 0 };
  private g: CanvasRenderingContext2D;
  private match: Match;
  private frames: Frame[] = [];
  private acts: Act[] = [];
  private lastAnimT: number[] = [];
  private chips: Chip[] = [];
  /** Los que acaban de salir (cambio o roja): se van andando y se desvanecen fuera. */
  private gone: { k: number; x: number; y: number; to: number; t: number }[] = [];
  /** Gesto que se rotula en el campo (caño, bicicleta, pared…). */
  private tag: { k: number; text: string; n: number } | null = null;
  private traces: Trace[] = [];
  private refs = [{ x: 44, y: 40 }, { x: 72, y: -1.4 }, { x: 33, y: 69.4 }];
  private bx = L / 2;
  private by = W / 2;
  private bz = 0;
  private err: [number, number] = [0, 0];
  private mode = '';
  private cx = L / 2;
  private cy = W / 2;
  private s = 5;
  private snap = true;
  private dpr = 1;
  private w = 640;
  private h = 360;
  private grass: HTMLCanvasElement | null = null;
  private grassKey = '';
  private gs = 1;
  private sprites = new Map<string, HTMLCanvasElement>();
  private kits: [Kit, Kit, Kit, Kit];
  private net = [-99, -99];
  private offA = 0;
  /** Lo alto que va el balón (0-1), suavizado. */
  private high = 0;
  /** Fuera de juego que se está enseñando: dónde estaba la línea y quién la pasaba. */
  private offs: { x: number; pid: number; until: number; fl: object } | null = null;
  private backA = [0, 0];
  private zoom = 1;
  private time = 0;

  constructor(readonly canvas: HTMLCanvasElement, match: Match, private opts: { me: 0 | 1; night: boolean }) {
    this.g = canvas.getContext('2d', { alpha: false })!;
    this.match = match;
    const [H, A] = match.teams;
    const [gh, ga] = gkKitsOf(H.kit, A.kit);
    this.kits = [H.kit, A.kit, gh, ga];
    this.reset(match);
    this.resize();
    // el tipo de letra puede llegar después: se rehacen los números
    document.fonts?.ready.then(() => this.sprites.clear()).catch(() => {});
  }

  get lastN() { return this.frames[this.frames.length - 1]!.n; }
  get firstN() { return this.frames[0]!.n; }
  snapCamera() { this.snap = true; }
  measure(_ms: number) { /* el lienzo 2D va sobrado */ }
  screenOf(_pid: number): [number, number] | null { return null; }
  dispose() { this.sprites.clear(); this.grass = null; }

  resize() {
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.w = this.canvas.clientWidth || 640;
    this.h = this.canvas.clientHeight || 360;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.snap = true;
  }

  reset(match: Match) {
    this.match = match;
    this.frames = [];
    this.acts = [];
    this.gone = [];
    this.tag = null;
    this.traces = [];
    this.mode = '';
    this.err = [0, 0];
    this.offs = null;
    this.net = [-99, -99];
    this.lastAnimT = match.P.map((p) => p.animT);
    while (this.chips.length < match.P.length) this.chips.push({ x: 0, y: 0, v: 0, head: 0, ox: 0, oy: 0, run: 0, rx: 0, ry: 0, seen: false, al: 1 });
    for (const c of this.chips) { c.run = 0; c.seen = false; c.al = 1; c.ox = c.oy = 0; }
    this.push();
    this.snap = true;
  }

  push() {
    const m = this.match, N = m.P.length;
    while (this.chips.length < N) this.chips.push({ x: 0, y: 0, v: 0, head: 0, ox: 0, oy: 0, run: 0, rx: 0, ry: 0, seen: false, al: 1 });
    const px = new Float32Array(N * K), on = new Uint8Array(N);
    const f = m.ball === 'flight' ? m.flight : null;
    for (const p of m.P) {
      px.set([p.x, p.y, p.fx, p.fy, p.run > 0 && m.ball !== 'dead' && p.team === m.possTeam ? 1 : 0, p.runX, p.runY], p.i * K);
      on[p.i] = p.on ? 1 : 0;
      if (p.anim && p.on && p.animT > (this.lastAnimT[p.i] ?? 0) + 1e-6 && p.anim !== 'run') {
        let dx = p.fx, dy = p.fy;
        if (f && f.from === p.i) { dx = f.ex - f.sx; dy = f.ey - f.sy; } else if (p.anim === 'dive' && f) { dx = (f.gx ?? p.x) - p.x; dy = (f.gy ?? p.y) - p.y; }
        const q = Math.hypot(dx, dy) || 1;
        this.acts.push({ kind: p.anim, pid: p.i, n0: m.stepN, dx: dx / q, dy: dy / q, dur: p.animT / STEP });
      }
      this.lastAnimT[p.i] = p.anim ? p.animT : 0;
    }
    this.frames.push({
      n: m.stepN, px, on, ball: [m.bx, m.by, m.bz], state: m.ball, owner: m.owner, fl: f, ft: f ? f.t : 0,
      dead: m.ball === 'dead' && m.dead ? m.dead.kind : null, taker: m.dead?.taker ?? -1, danger: m.danger, poss: m.possTeam, off: m.absX(m.possTeam, m.offsideLine(m.possTeam)),
    });
    if (m.flash && m.flash.n === m.stepN) { this.tag = { k: m.flash.pid, text: m.flash.text, n: m.stepN }; }
    if (this.frames.length > 40) this.frames.shift();
    if (this.acts.length > 40) this.acts = this.acts.filter((a) => a.n0 > m.stepN - 40);
  }

  /* ---------------- césped ---------------- */
  private drawGrass(s0: number, up: boolean) {
    // el dibujo se hace una vez y luego se escala con la cámara (con un tope para no gastar memoria)
    const s = Math.min(s0, 21 / this.dpr);
    const key = `${s.toFixed(1)}|${up}|${this.dpr}`;
    if (key === this.grassKey) return;
    this.grassKey = key;
    this.gs = s;
    const c = document.createElement('canvas'), k = s * this.dpr;
    const PW = up ? W : L, PH = up ? L : W;
    c.width = Math.ceil((PW + 2 * M) * k);
    c.height = Math.ceil((PH + 2 * M) * k);
    const g = c.getContext('2d')!;
    const night = this.opts.night;
    const [a, b, edge, floor] = night ? ['#2c7a3d', '#2f8443', '#256a35', '#20262b'] : ['#3b9147', '#419c4f', '#338040', '#6d7579'], tiempo = this.match.clima;
    let r = 7;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    // a partir de aquí se dibuja en metros, tumbado; de pie se gira
    g.scale(k, k);
    if (up) { g.translate(M, M + L); g.rotate(-Math.PI / 2); } else g.translate(M, M);

    /* grada: filas de asientos con gente de los dos colores */
    g.fillStyle = floor;
    g.fillRect(-M, -M, L + 2 * M, W + 2 * M);
    const [H, A] = this.match.teams;
    const seat = night ? '#2d363d' : '#8a949a';
    const crowd = [H.kit.shirt, H.kit.shirt, H.kit.shirt2, '#e9e4da', '#2b3440', '#b98f6b', '#59636e'];
    const away = [A.kit.shirt, A.kit.shirt, A.kit.shirt2, '#e9e4da', '#2b3440'];
    const Z = 6.6, rows = 8, gap = 1.25;
    const stand = (x: number, y: number, guest: boolean) => {
      g.fillStyle = seat;
      g.fillRect(x - 0.42, y - 0.42, 0.84, 0.84);
      if (rnd() < 0.9) {
        const list = guest ? away : crowd;
        g.globalAlpha = night ? 0.72 : 0.92;
        g.fillStyle = list[Math.floor(rnd() * list.length)]!;
        g.beginPath(); g.arc(x + (rnd() - 0.5) * 0.24, y + (rnd() - 0.5) * 0.24, 0.4, 0, 7); g.fill();
        g.globalAlpha = 1;
      }
    };
    for (let q = 0; q < rows; q++) {
      const d = Z + 0.7 + q * gap;
      for (let x = -d; x <= L + d; x += 1.02) {
        if (Math.abs(((x + 200) % 17.5) - 8) < 0.7) continue; // escaleras
        const guest = x > L - 14;
        stand(x, -d, guest);
        stand(x, W + d, false);
      }
      for (let y = -d + 1; y <= W + d - 1; y += 1.02) {
        if (Math.abs(((y + 200) % 17) - 8) < 0.7) continue;
        stand(-d, y, false);
        stand(L + d, y, y < 16);
      }
    }
    // la grada se va oscureciendo hacia fuera
    for (let q = 0; q < rows; q++) { const d = Z + q * gap; g.strokeStyle = `rgba(4,8,10,${0.05 + q * 0.05})`; g.lineWidth = gap; g.strokeRect(-d - gap / 2, -d - gap / 2, L + 2 * d + gap, W + 2 * d + gap); }

    /* césped */
    g.fillStyle = '#12181b';
    g.fillRect(-Z, -Z, L + 2 * Z, W + 2 * Z);
    const E = 4.1;
    g.fillStyle = edge;
    g.fillRect(-E, -E, L + 2 * E, W + 2 * E);
    for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * L) / 20 - (i ? 0.02 : 1.6), -1.6, L / 20 + (i === 19 || !i ? 1.6 : 0.04), W + 3.2); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)'; g.fillRect(rnd() * (L + 6) - 3, rnd() * (W + 6) - 3, 0.25 + rnd() * 1.1, 0.12 + rnd() * 0.3); }

    if (tiempo === 'lluvia' || tiempo === 'diluvio') { g.fillStyle = tiempo === 'lluvia' ? 'rgba(10,34,40,0.16)' : 'rgba(10,30,40,0.26)'; g.fillRect(-E, -E, L + 2 * E, W + 2 * E); }
    if (tiempo === 'nieve') { g.fillStyle = 'rgba(232,240,244,0.44)'; g.fillRect(-E, -E, L + 2 * E, W + 2 * E); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(250,253,255,0.07)'; g.beginPath(); g.ellipse(rnd() * L, rnd() * W, 0.6 + rnd() * 2.2, 0.4 + rnd(), rnd() * 3, 0, 7); g.fill(); } }

    /* vallas de publicidad (marcas inventadas) y banquillos */
    const tone = [[H.kit.shirt, '#ffffff'], ['#f3f5f2', '#16202a'], ['#17324f', '#ffd64a'], ['#b0252c', '#ffffff'], ['#0f6b52', '#ffffff'], ['#f2c531', '#1b1d1f']];
    const BH = 1.5;
    const ad = (x: number, y: number, w: number, rot: number, i: number) => {
      const [bg, ink] = tone[i % tone.length]!;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(-w / 2, -BH / 2 + 0.3, w, BH);
      g.fillStyle = bg!;
      g.fillRect(-w / 2 + 0.06, -BH / 2, w - 0.12, BH);
      g.fillStyle = far(bg!, ink!) > 110 ? ink! : '#101518';
      g.font = `700 1.35px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ADS[i % ADS.length]!, 0, 0.1, w - 0.8);
      g.restore();
    };
    const e = E + BH / 2 + 0.1;
    for (let i = 0; i < 10; i++) {
      const w = L / 10, x = (i + 0.5) * w;
      ad(x, W + e, w, up ? Math.PI : 0, i);
      if (i < 3 || i > 6) ad(x, -e, w, up ? Math.PI : 0, i + 3);
    }
    for (let i = 0; i < 6; i++) { const w = W / 6, y = (i + 0.5) * w; ad(-e, y, w, up ? Math.PI / 2 : -Math.PI / 2, i + 1); ad(L + e, y, w, up ? Math.PI / 2 : Math.PI / 2, i + 4); }
    for (const d of [0, 1]) {
      // banquillo: techo, asientos con los suplentes y zona técnica
      const kit = d ? A.kit : H.kit, x0 = d ? L / 2 + 5 : L / 2 - 19;
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 0.12;
      g.setLineDash([0.7, 0.5]);
      g.strokeRect(x0 - 0.6, -E + 0.1, 15.2, E - 1.5);
      g.setLineDash([]);
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.fillRect(x0 + 0.2, -E - 2.1, 14, 2.3);
      g.fillStyle = night ? '#4a5660' : '#c9d2d6';
      g.fillRect(x0, -E - 2.3, 14, 2.2);
      g.fillStyle = 'rgba(20,28,33,0.55)';
      g.fillRect(x0 + 0.3, -E - 1.6, 13.4, 1.4);
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 4 === 3 ? '#20262b' : kit.shirt; g.beginPath(); g.arc(x0 + 1.3 + i * 1.42, -E - 0.9, 0.52, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 0.1; g.stroke(); }
    }

    /* líneas */
    g.strokeStyle = g.fillStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = Math.max(0.15, 1.1 / s);
    g.strokeRect(0, 0, L, W);
    g.beginPath(); g.moveTo(L / 2, 0); g.lineTo(L / 2, W); g.stroke();
    const arc = (x: number, y: number, q: number, a0: number, a1: number) => { g.beginPath(); g.arc(x, y, q, a0, a1); g.stroke(); };
    arc(L / 2, W / 2, 9.15, 0, 7);
    const dot = (x: number, y: number) => { g.beginPath(); g.arc(x, y, Math.max(0.2, 1.3 / s), 0, 7); g.fill(); };
    dot(L / 2, W / 2);
    for (const d of [0, 1]) {
      const X = (v: number) => (d ? L - v : v);
      const box = (depth: number, half: number) => g.strokeRect(d ? L - depth : 0, W / 2 - half, depth, half * 2);
      box(16.5, 20.16);
      box(5.5, 9.16);
      dot(X(11), W / 2);
      const t = Math.acos(5.5 / 9.15);
      arc(X(11), W / 2, 9.15, d ? Math.PI - t : -t, d ? Math.PI + t : t);
      arc(X(0), 0, 1, d ? Math.PI / 2 : 0, d ? Math.PI : Math.PI / 2);
      arc(X(0), W, 1, d ? Math.PI : -Math.PI / 2, d ? Math.PI * 1.5 : 0);
      for (const y of [0, W]) { g.fillStyle = '#f2c531'; g.beginPath(); g.moveTo(X(0), y); g.lineTo(X(1.1), y + (y ? 1 : -1) * 0.35); g.lineTo(X(0.15), y + (y ? 1 : -1) * 0.9); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; }
    }
    this.grass = c;
  }

  /* ---------------- chapas ---------------- */
  private sprite(pid: number, R0: number): HTMLCanvasElement {
    const R = Math.ceil(R0);
    const p = this.match.P[pid]!;
    const kit = this.kits[(p.pos === 'GK' ? 2 : 0) + p.team]!;
    const num = p.info.shirt || '';
    const key = `${kit.shirt}${kit.shirt2}${kit.pattern}${num}${R}|${this.dpr}`;
    const old = this.sprites.get(key);
    if (old) return old;
    if (this.sprites.size > 160) this.sprites.clear();
    const c = document.createElement('canvas'), k = this.dpr, S = Math.ceil((R + 3) * 2 * k);
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    g.scale(k, k);
    g.translate(R + 3, R + 3);
    g.save();
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.clip();
    g.fillStyle = kit.shirt;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.fillStyle = kit.shirt2;
    const q = R / 3.5;
    if (kit.pattern === 'stripes') for (const x of [-3, -1, 1, 3]) g.fillRect(x * q - q / 2 - 0.2, -R, q + 0.4, R * 2);
    if (kit.pattern === 'hoops') for (const y of [-3, -1, 1, 3]) g.fillRect(-R, y * q - q / 2 - 0.2, R * 2, q + 0.4);
    if (kit.pattern === 'halves') g.fillRect(0, -R, R, R * 2);
    if (kit.pattern === 'sash') { g.rotate(-Math.PI / 4); g.fillRect(-R * 2, -R * 0.3, R * 4, R * 0.6); g.rotate(Math.PI / 4); }
    // un poco de volumen: luz arriba, sombra abajo
    const v = g.createLinearGradient(0, -R, 0, R);
    v.addColorStop(0, 'rgba(255,255,255,0.24)');
    v.addColorStop(0.45, 'rgba(255,255,255,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.24)');
    g.fillStyle = v;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.restore();
    const dark = lum(kit.shirt) < 120;
    g.lineWidth = Math.max(1.4, R * 0.15);
    g.strokeStyle = dark ? '#ffffff' : '#10201a';
    g.beginPath();
    g.arc(0, 0, R - g.lineWidth / 2 + 0.4, 0, 7);
    g.stroke();
    // el número lleva contorno para que se lea sobre rayas
    const busy = kit.pattern !== 'solid' && far(kit.shirt, kit.shirt2) > 90;
    const mix = busy ? (lum(kit.shirt) + lum(kit.shirt2)) / 2 : lum(kit.shirt);
    const ink = mix > 135 ? '#0c1512' : '#ffffff';
    g.font = `700 ${Math.round(R * 1.28)}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(2, R * (busy ? 0.42 : 0.2));
    g.strokeStyle = ink === '#ffffff' ? 'rgba(8,14,12,0.85)' : 'rgba(255,255,255,0.9)';
    const ty = R * 0.08;
    if (busy || (mix > 90 && mix < 190)) g.strokeText(String(num), 0, ty);
    g.fillStyle = ink;
    g.fillText(String(num), 0, ty);
    this.sprites.set(key, c);
    return c;
  }

  /* ---------------- dibujo ---------------- */
  render(n: number, dt: number, real = dt) {
    const F = this.frames;
    this.time += real;
    let i = F.length - 1;
    while (i > 0 && F[i]!.n > n) i--;
    const a = F[i]!, b = F[Math.min(F.length - 1, i + 1)]!;
    const u = b.n > a.n ? Math.max(0, Math.min(1, (n - a.n) / (b.n - a.n))) : 0;
    const p0 = F[Math.max(0, i - 1)]!, p3 = F[Math.min(F.length - 1, i + 2)]!;
    const cr = (k: number, j: number) => {
      const q0 = p0.px[k * K + j]!, q1 = a.px[k * K + j]!, q2 = b.px[k * K + j]!, q3 = p3.px[k * K + j]!;
      if (Math.abs(q2 - q1) > 4) return u < 0.5 ? q1 : q2;
      return q1 + 0.5 * u * (q2 - q0 + u * (2 * q0 - 5 * q1 + 4 * q2 - q3 + u * (3 * (q1 - q2) + q3 - q0)));
    };
    this.owner = a.state === 'owned' ? a.owner : -1;
    const vis: number[] = [];
    const ez = (r: number) => (this.snap ? 1 : 1 - Math.exp(-real * r));
    for (let k = 0; k < a.on.length; k++) {
      const c = this.chips[k]!;
      if (!(u < 0.5 ? a.on[k] : b.on[k])) {
        // sale por la línea más cercana, andando deprisa
        if (c.seen && !this.snap) this.gone.push({ k, x: c.x, y: c.y, to: c.y < W / 2 ? -3.4 : W + 3.4, t: 0 });
        c.seen = false;
        continue;
      }
      vis.push(k);
      const x = cr(k, 0), y = cr(k, 1);
      if (dt > 1e-4 && c.seen) {
        const v = Math.hypot(x - c.x, y - c.y) / dt;
        if (v < 14) c.v += (v - c.v) * Math.min(1, dt * 7);
      } else if (!c.seen) { c.v = 0; c.al = this.snap ? 1 : 0; }
      c.al += (1 - c.al) * (this.snap ? 1 : Math.min(1, real * 2.2));
      c.x = x;
      c.y = y;
      const want = Math.atan2(cr(k, 3), cr(k, 2));
      let d = want - c.head;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      c.head += c.seen ? d * Math.min(1, dt * 9) : d;
      c.seen = true;
      const running = a.px[k * K + 4]! > 0;
      c.run += ((running ? 1 : 0) - c.run) * ez(running ? 7 : 4);
      if (running) { c.rx = a.px[k * K + 5]!; c.ry = a.px[k * K + 6]!; }
    }
    this.moveBall(a, b, u, n, dt);
    this.moveCamera(real, a);
    this.moveRefs(dt);
    this.paint(vis, a, n, dt, real);
    this.cae(real);
    this.snap = false;
  }

  private moveBall(a: Frame, b: Frame, u: number, n: number, dt: number) {
    let x: number, y: number, z: number, mode: string;
    if (a.fl) {
      const t = (a.ft + u * STEP) / a.fl.T;
      [x, y, z] = flightAt(a.fl, Math.min(1, t));
      if (t > 1) { const w = Math.min(1, ((t - 1) * a.fl.T) / Math.max(0.02, STEP - (a.fl.T - a.ft))); x += (b.ball[0] - x) * w; y += (b.ball[1] - y) * w; z += (b.ball[2] - z) * w; }
      mode = 'flight';
    } else {
      [x, y, z] = [0, 1, 2].map((j) => a.ball[j]! + (b.ball[j]! - a.ball[j]!) * u) as [number, number, number];
      mode = a.state;
      if (Math.hypot(b.ball[0] - a.ball[0], b.ball[1] - a.ball[1]) > 7) { [x, y, z] = b.ball; mode = 'jump'; }
    }
    const own = a.state === 'owned' && b.state === 'owned' && a.owner === b.owner ? a.owner : -1;
    if (own >= 0) {
      const c = this.chips[own]!, r = this.radius() / this.s;
      // conducción: pegado al borde de la chapa, un poco más lejos cuanto más corre
      // (si la ha echado por delante —caño, autopase—, donde esté de verdad)
      const lead = Math.max(0, Math.hypot(x - c.x, y - c.y) - 1);
      const ahead = r + 0.25 + Math.min(0.55, c.v * 0.07) + lead;
      x = c.x + Math.cos(c.head) * ahead;
      y = c.y + Math.sin(c.head) * ahead;
      z = 0;
      mode = `o${own}`;
    }
    if (this.snap || mode === 'jump') this.err = [0, 0];
    else if (mode !== this.mode) {
      this.err = [this.bx - x, this.by - y];
      if (Math.hypot(...this.err) > 4.5) this.err = [0, 0];
    }
    this.mode = mode;
    const e = Math.exp(-dt * 11);
    this.err = [this.err[0] * e, this.err[1] * e];
    this.bx = x + this.err[0];
    this.by = y + this.err[1];
    this.bz = Math.max(0, z);
    if ((this.bx < -0.6 || this.bx > L + 0.6) && Math.abs(this.by - W / 2) < 3.66 && this.bz < 2.5) { const d = this.bx > 0 ? 1 : 0; if (n - this.net[d]! > 30) this.net[d] = n; }
  }

  private moveRefs(dt: number) {
    const m = this.match, d0 = m.dir(0);
    const line = (t: 0 | 1) => m.absX(t, m.offsideLine(t));
    const T = [
      [this.bx * 0.86 + 7 - Math.sign(this.bx - L / 2) * 4, W / 2 + (this.by - W / 2) * 0.55 + (this.bx > L / 2 ? 9 : -9)],
      [Math.max(L / 2, Math.min(L, line(d0 === 1 ? 0 : 1))), -1.4],
      [Math.min(L / 2, Math.max(0, line(d0 === 1 ? 1 : 0))), W + 1.4],
    ];
    this.refs.forEach((r, i) => {
      const dx = T[i]![0]! - r.x, dy = T[i]![1]! - r.y, d = Math.hypot(dx, dy);
      if (this.snap || d > 45) { r.x = T[i]![0]!; r.y = T[i]![1]!; return; }
      const v = Math.min(i ? 6 : 5.4, Math.max(0, d - 0.8) * 0.7) * dt;
      if (d > 0.01) { r.x += (dx / d) * v; r.y += (dy / d) * v; }
    });
  }

  private radius() {
    return Math.max(7.5, Math.min(this.cam === 'topzoom' ? 16 : 14.5, this.s * 1.32));
  }
  private tC = 0;
  /** Lluvia o nieve por encima de todo. */
  private cae(real: number) {
    const c = this.match.clima; if (c === 'sol' || c === 'nubes') return;
    const g = this.g, w = this.w, h = this.h, t = (this.tC += real), n = Math.round((w * h) / (c === 'diluvio' ? 1500 : 2600)), f = (x: number) => x - Math.floor(x);
    if (c === 'nieve') { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); for (let i = 0; i < n * 0.7; i++) { const a = f(i * 0.6180339), b = f(i * 0.4142135), x = f(a + t * 0.02 + Math.sin(t + i) * 0.006) * w, y = f(b + t * (0.07 + a * 0.06)) * h, r = 0.8 + f(i * 0.7320508) * 1.3; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); return; }
    const l = c === 'diluvio' ? 15 : 10; g.strokeStyle = 'rgba(214,232,244,0.34)'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < n; i++) { const a = f(i * 0.6180339), b = f(i * 0.4142135), x = f(a + t * 0.16) * (w + 20) - 10, y = f(b + t * (1.5 + a * 0.5)) * (h + 30) - 15; g.moveTo(x, y); g.lineTo(x + l * 0.2, y + l); } g.stroke();
  }
  private moveCamera(dt: number, a: Frame) {
    const up = this.cam === 'topup', cam = this.cam === 'orbit' ? 'topfull' : this.cam;
    const PW = up ? W : L, PH = up ? L : W, H = this.h;
    // lo que se deja ver del estadio alrededor
    const fit = Math.min(this.w / (PW + 12), H / (PH + 12));
    let base = fit;
    if (cam === 'top') base = Math.max(fit, Math.min(H / (PH + 8), this.w / 58));
    if (cam === 'topup') base = Math.max(fit, Math.min(this.w / (PW + 6), H / 60));
    if (cam === 'topzoom') base = Math.max(fit, Math.min(H / (PH + 8), this.w / 58)) * 1.7;
    this.drawGrass(base * (cam === 'top' ? 1.1 : 1), up);
    // cerca del área la cámara se acerca un poco (y corta algo de la banda contraria)
    const deep = cam === 'top' || cam === 'topup' ? Math.max(0, Math.min(1, (Math.abs(this.bx - L / 2) - 24) / 14)) : 0;
    const kz = this.snap ? 1 : 1 - Math.exp(-dt * 1.3);
    this.zoom += (1 + deep * 0.2 - this.zoom) * kz;
    const s = (this.s = base * this.zoom);
    // se adelanta un poco hacia donde ataca el equipo con balón
    const lead = cam === 'topzoom' ? 0 : this.match.dir(a.poss) * 5;
    const vw = (up ? H : this.w) / s, vh = (up ? this.w : H) / s;
    const cl = (v: number, view: number, size: number) => (view >= size + 17 ? size / 2 : Math.max(view / 2 - 8.5, Math.min(size - view / 2 + 8.5, v)));
    const tx = cl(this.bx + lead, vw, L), ty = cl(this.by, vh, W);
    const k = this.snap ? 1 : 1 - Math.exp(-dt * (cam === 'topzoom' ? 3.2 : 1.9));
    this.cx += (tx - this.cx) * k;
    this.cy += (ty - this.cy) * k;
  }
  /** De metros a puntos de pantalla. */
  private X(x: number, y: number) { return this.cam === 'topup' ? this.w / 2 + (y - this.cy) * this.s : this.w / 2 + (x - this.cx) * this.s; }
  private Y(x: number, y: number) { const m = this.h / 2; return this.cam === 'topup' ? m - (x - this.cx) * this.s : m + (y - this.cy) * this.s; }

  private paint(vis: number[], a: Frame, n: number, dt: number, real: number) {
    const g = this.g, m = this.match, R = this.radius(), up = this.cam === 'topup', s = this.s;
    const X = (x: number, y: number) => this.X(x, y), Y = (x: number, y: number) => this.Y(x, y);
    const snap = this.snap;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = this.opts.night ? '#14191d' : '#454c50';
    g.fillRect(0, 0, this.w, this.h);
    if (this.grass) {
      const q = s / this.gs / this.dpr;
      g.drawImage(this.grass, up ? X(L, 0) - M * s : X(0, 0) - M * s, up ? Y(L, 0) - M * s : Y(0, 0) - M * s, this.grass.width * q, this.grass.height * q);
    }
    this.goals(n);

    const col = (t: number) => { const k = this.kits[t]!; const c = lum(k.shirt) < 70 ? (lum(k.shirt2) > 90 ? k.shirt2 : '#cfd8d3') : k.shirt; return far(c, '#3b9147') < 85 ? '#eef4ef' : c; };
    const path = (pts: number[][], w: number, c: string, al: number, dash: number[] = []) => {
      g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]!, p[1]!), Y(p[0]!, p[1]!)) : g.moveTo(X(p[0]!, p[1]!), Y(p[0]!, p[1]!)))); g.stroke();
      g.setLineDash([]); g.globalAlpha = 1;
    };
    const live = !a.dead && this.cam !== 'orbit';

    /* --- la defensa unida: cuando te atacan (o siempre, o nunca) --- */
    if (this.cam !== 'orbit') {
      const def = (1 - a.poss) as 0 | 1;
      for (const t of [0, 1] as const) {
        const near = Math.abs(this.bx - m.absX(t, 0)) < 58;
        const on = live && (this.show.back === 'si' ? true : this.show.back === 'def' && t === this.opts.me && t === def && near);
        this.backA[t]! += ((on ? 1 : 0) - this.backA[t]!) * (snap ? 1 : 1 - Math.exp(-real * 3));
        if (this.backA[t]! < 0.03) continue;
        const back = vis.filter((k) => m.P[k]!.team === t && ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(m.P[k]!.pos)).map((k) => this.chips[k]!).sort((p, q) => p.y - q.y);
        if (back.length > 2) path(back.map((c) => [c.x, c.y]), Math.max(1.6, s * 0.34), col(t), (t === def ? 0.5 : 0.24) * this.backA[t]!);
      }
      /* --- marcaje al hombre de los tuyos: un hilo fino entre los dos --- */
      const w = m.man[this.opts.me];
      if (w && live && this.show.back !== 'no' && a.poss !== this.opts.me && a.on[w.by] && a.on[w.to]) {
        const p = this.chips[w.by]!, q = this.chips[w.to]!;
        if (Math.hypot(p.x - q.x, p.y - q.y) < 14) path([[p.x + p.ox, p.y + p.oy], [q.x + q.ox, q.y + q.oy]], 1.8, '#ffd866', 0.7, [3, 4]);
      }
      /* --- fuera de juego: solo si el pase va a uno que está adelantado --- */
      const F = a.fl;
      if (F && F.outcome === 'offside' && F.to >= 0 && this.offs?.fl !== F) this.offs = { x: a.off, pid: F.to, until: this.time + 2.6, fl: F };
      const show = !!this.offs && this.show.offside && this.time < this.offs.until;
      this.offA += ((show ? 1 : 0) - this.offA) * (snap ? 1 : 1 - Math.exp(-real * 7));
      if (this.offs && this.offA > 0.03) {
        const c = this.chips[this.offs.pid]!, ahead = m.dir(m.P[this.offs.pid]!.team);
        g.globalAlpha = 0.16 * this.offA;
        g.fillStyle = '#ffe45c';
        const x1 = this.offs.x, x2 = x1 + ahead * Math.max(1.5, (c.x - x1) * ahead + 1);
        g.beginPath(); g.moveTo(X(x1, 0), Y(x1, 0)); g.lineTo(X(x2, 0), Y(x2, 0)); g.lineTo(X(x2, W), Y(x2, W)); g.lineTo(X(x1, W), Y(x1, W)); g.fill();
        g.globalAlpha = 1;
        path([[x1, 0], [x1, W]], 2, '#ffe45c', 0.9 * this.offA, [7, 5]);
        g.globalAlpha = this.offA; g.strokeStyle = '#ffe45c'; g.lineWidth = 2.4; g.beginPath(); g.arc(X(c.x + c.ox, c.y + c.oy), Y(c.x + c.ox, c.y + c.oy), R + 5, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
    }

    /* --- desmarques --- */
    if (this.show.runs) for (const k of vis) {
      const c = this.chips[k]!;
      if (c.run < 0.04) continue;
      const dx = c.rx - c.x, dy = c.ry - c.y, d = Math.hypot(dx, dy);
      if (d < 3) continue;
      const mine = m.P[k]!.team === this.opts.me;
      const r0 = R / s + 0.5;
      const p = [c.x + (dx / d) * r0, c.y + (dy / d) * r0], q = [c.rx, c.ry];
      path([p, q], 2, mine ? '#ffffff' : '#ffb4a8', 0.75 * c.run, [5, 5]);
      const sx = X(q[0]!, q[1]!), sy = Y(q[0]!, q[1]!), an = Math.atan2(sy - Y(p[0]!, p[1]!), sx - X(p[0]!, p[1]!));
      g.globalAlpha = 0.85 * c.run;
      g.fillStyle = mine ? '#ffffff' : '#ffb4a8';
      g.beginPath();
      g.moveTo(sx + Math.cos(an) * 6, sy + Math.sin(an) * 6);
      g.lineTo(sx + Math.cos(an + 2.5) * 6, sy + Math.sin(an + 2.5) * 6);
      g.lineTo(sx + Math.cos(an - 2.5) * 6, sy + Math.sin(an - 2.5) * 6);
      g.fill();
      g.globalAlpha = 1;
    }

    /* --- pase o tiro en marcha: por dónde va y adónde --- */
    if (this.show.passes && this.cam !== 'orbit') {
      if (a.fl && a.fl.kind !== 'clear') {
        let t = this.traces[this.traces.length - 1];
        if (!t || t.fl !== a.fl) { t = { pts: [], shot: a.fl.kind === 'shot', team: m.P[a.fl.from]!.team, until: 0, fl: a.fl }; this.traces.push(t); }
        if (dt > 0 || !t.pts.length) t.pts.push(this.bx, this.by, this.bz);
        t.until = this.time + (t.shot ? 1.3 : 0.7);
        const sent = a.fl.kind === 'shot' ? null : [a.fl.ex, a.fl.ey];
        if (sent && Math.hypot(sent[0]! - this.bx, sent[1]! - this.by) > 2) {
          path([[this.bx, this.by], sent], 1.6, '#ffffff', 0.4, [2, 6]);
          g.globalAlpha = 0.6; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(sent[0]!, sent[1]!), Y(sent[0]!, sent[1]!), 5, 0, 7); g.stroke(); g.globalAlpha = 1;
        }
      }
      this.traces = this.traces.filter((t) => t.until > this.time).slice(-4);
      for (const t of this.traces) {
        const al = Math.min(1, (t.until - this.time) / 0.6), N = t.pts.length;
        g.strokeStyle = t.shot ? '#ffd23c' : '#ffffff';
        g.lineCap = 'round';
        for (let j = 0; j + 5 < N; j += 3) {
          const q = j / N;
          g.globalAlpha = al * (0.12 + 0.6 * q);
          g.lineWidth = (t.shot ? 3.4 : 2.2) * (0.5 + 0.5 * q);
          g.beginPath();
          g.moveTo(X(t.pts[j]!, t.pts[j + 1]!), Y(t.pts[j]!, t.pts[j + 1]!));
          g.lineTo(X(t.pts[j + 3]!, t.pts[j + 4]!), Y(t.pts[j + 3]!, t.pts[j + 4]!));
          g.stroke();
        }
        g.globalAlpha = 1;
      }
    }

    /* --- árbitros --- */
    this.refs.forEach((r, i) => {
      if (this.cam === 'orbit') return;
      const x = X(r.x, r.y), y = Y(r.x, r.y), q = R * (i ? 0.58 : 0.74);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(x + 1.5, y + 2, q, 0, 7); g.fill();
      const v = g.createLinearGradient(x, y - q, x, y + q); v.addColorStop(0, '#3a3f49'); v.addColorStop(1, '#0e1013');
      g.fillStyle = v; g.strokeStyle = '#f5df3a'; g.lineWidth = Math.max(1.4, q * 0.17); g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.stroke();
      if (!i) { // silbato
        g.fillStyle = '#f5df3a'; g.beginPath(); g.arc(x - q * 0.12, y + q * 0.12, q * 0.34, 0, 7); g.fill(); g.fillRect(x - q * 0.12, y - q * 0.22, q * 0.62, q * 0.26);
        g.fillStyle = '#17181c'; g.beginPath(); g.arc(x - q * 0.12, y + q * 0.12, q * 0.13, 0, 7); g.fill();
      } else { // banderín a cuadros
        const a = x - q * 0.42, b = y - q * 0.48, e = q * 0.4; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, q * 0.12); g.beginPath(); g.moveTo(a, b); g.lineTo(a, y + q * 0.6); g.stroke();
        for (const [c, f] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) { g.fillStyle = (c + f) % 2 ? '#e2342b' : '#ffd21f'; g.fillRect(a + c * e, b + f * e * 0.8, e, e * 0.8); }
      }
    });

    /* --- chapas: si se amontonan se apartan un poco para que se lean --- */
    const D = (R * 1.62) / s;
    const tx = vis.map(() => 0), ty = vis.map(() => 0);
    for (let it = 0; it < 3; it++) for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const p = this.chips[vis[i]!]!, q = this.chips[vis[j]!]!;
      let dx = q.x + tx[j]! - p.x - tx[i]!, dy = q.y + ty[j]! - p.y - ty[i]!;
      if (Math.abs(dx) > D || Math.abs(dy) > D) continue;
      let d = Math.hypot(dx, dy);
      if (d >= D) continue;
      if (d < 0.05) { dx = 0; dy = 0.05; d = 0.05; }
      const w = ((D - d) / d) * 0.5;
      // el que lleva el balón no se mueve de su sitio
      const pi = vis[i] === this.owner ? 0 : vis[j] === this.owner ? 2 : 1;
      tx[i] = tx[i]! - dx * w * pi; ty[i] = ty[i]! - dy * w * pi;
      tx[j] = tx[j]! + dx * w * (2 - pi); ty[j] = ty[j]! + dy * w * (2 - pi);
    }
    const ease = snap ? 1 : 1 - Math.exp(-Math.max(dt, 0) * 6);
    vis.forEach((k, i) => { const c = this.chips[k]!; c.ox += (tx[i]! - c.ox) * ease; c.oy += (ty[i]! - c.oy) * ease; });
    this.gone = this.gone.filter((q) => {
      q.t += dt;
      const d = q.to - q.y;
      q.y += Math.sign(d) * Math.min(Math.abs(d), 4.6 * dt);
      const al = Math.min(1, Math.abs(q.to - q.y) / 2.4);
      const c = this.chips[q.k]!;
      c.x = q.x; c.y = q.y; c.ox = c.oy = 0; c.al = al; c.head = d > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (al > 0.02) this.chip(q.k, R, n);
      return al > 0.02 && q.t < 14;
    });
    const order = vis.slice().sort((p, q) => (p === this.owner ? 1 : 0) - (q === this.owner ? 1 : 0) || this.chips[p]!.y - this.chips[q]!.y);
    for (const k of order) this.chip(k, R, n);
    this.ball(R, real);

    /* --- el gesto, con su nombre: caño, bicicleta, pared… --- */
    if (this.tag && this.tag.k >= 0 && this.labels && this.cam !== 'orbit') {
      const t = (n - this.tag.n) * STEP, c = this.chips[this.tag.k]!;
      if (t > 1.2 || !c.seen) { if (t > 1.2) this.tag = null; } else if (t > 0) {
        const al = Math.min(1, t / 0.12, (1.2 - t) / 0.3), x = X(c.x + c.ox, c.y + c.oy), y = Y(c.x + c.ox, c.y + c.oy) - R - 10 - Math.min(1, t / 0.2) * 6;
        g.font = `700 12px ${FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const w = g.measureText(this.tag.text).width / 2 + 5;
        g.globalAlpha = al;
        g.fillStyle = m.P[this.tag.k]!.team === this.opts.me ? '#b7ee4e' : '#ffd866';
        g.beginPath(); g.roundRect(x - w, y - 8, w * 2, 16, 8); g.fill();
        g.fillStyle = '#11190a';
        g.fillText(this.tag.text, x, y + 0.5);
        g.globalAlpha = 1;
      }
    }

    /* --- nombres --- */
    if (this.labels || this.show.allNames) {
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.lineJoin = 'round';
      const boxes: [number, number, number, number][] = [];
      for (const k of order.slice().reverse()) {
        const own = k === this.owner && this.labels && this.cam !== 'orbit';
        if (!own && !this.show.allNames) continue;
        const c = this.chips[k]!, x = X(c.x + c.ox, c.y + c.oy), y = Y(c.x + c.ox, c.y + c.oy) + R + 2.5;
        const t = m.P[k]!.info.short.replace(/^[A-ZÁÉÍÓÚÑ]\.\s*/u, '');
        g.font = `${own ? 700 : 600} ${own ? 12.5 : 10.5}px ${FONT}`;
        const tw = g.measureText(t).width / 2 + 1, th = own ? 13 : 10;
        if (!own && boxes.some((q) => x - tw < q[2] && x + tw > q[0] && y < q[3] && y + th > q[1])) continue;
        boxes.push([x - tw, y, x + tw, y + th]);
        g.lineWidth = 3;
        g.strokeStyle = 'rgba(6,18,10,0.78)';
        g.strokeText(t, x, y);
        g.fillStyle = '#ffffff';
        g.fillText(t, x, y);
      }
    }
  }

  private goals(n: number) {
    const g = this.g, s = this.s;
    for (const d of [0, 1]) {
      const gx = d ? L : 0, dir = d ? 1 : -1;
      const k = n - this.net[d]!, shake = k >= 0 && k < 14 ? Math.sin(k * 2.2) * Math.exp(-k * 0.28) * 0.7 : 0;
      const P = (x: number, y: number) => [this.X(gx + dir * x, W / 2 + y), this.Y(gx + dir * x, W / 2 + y)] as [number, number];
      const back = 2.3 + shake;
      const c = [P(0, -3.66), P(back, -3.4), P(back, 3.4), P(0, 3.66)];
      g.fillStyle = 'rgba(12,22,16,0.34)';
      g.beginPath(); c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.6)';
      g.lineWidth = 0.8;
      g.beginPath();
      for (let i = 1; i < 9; i++) { const y = -3.6 + i * 0.8; g.moveTo(...P(0, y)); g.lineTo(...P(back + shake * Math.sin(i), y * 0.94)); }
      for (let i = 1; i < 3; i++) { g.moveTo(...P(i * 0.7, -3.55)); g.lineTo(...P(i * 0.7, 3.55)); }
      g.stroke();
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(3, s * 0.46);
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(...P(0, -3.66)); g.lineTo(...P(0, 3.66)); g.stroke();
      g.lineWidth = Math.max(1.5, s * 0.22);
      g.beginPath(); c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
      for (const q of [-3.66, 3.66]) { const [px, py] = P(0, q); g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, Math.max(2.6, s * 0.36), 0, 7); g.fill(); g.stroke(); }
    }
  }

  private chip(k: number, R: number, n: number) {
    const g = this.g, c = this.chips[k]!, p = this.match.P[k]!;
    const up = this.cam === 'topup';
    let jump = 0, lx = 0, ly = 0, down = 0, party = 0;
    for (const a of this.acts) {
      if (a.pid !== k) continue;
      const t = (n - a.n0) * STEP;
      if (t < 0) continue;
      const bell = (T: number) => (t < T ? Math.sin((t / T) * Math.PI) : 0);
      if (a.kind === 'kick' || a.kind === 'throw') { const w = bell(0.3) * 0.7; lx += a.dx * w; ly += a.dy * w; }
      if (a.kind === 'head') jump = Math.max(jump, bell(0.7));
      if (a.kind === 'catch') jump = Math.max(jump, bell(0.5) * 0.5);
      if (a.kind === 'dive' || a.kind === 'slide') { const w = Math.min(1, t / 0.2) * (t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) / 0.5)); lx += a.dx * w * 0.6; ly += a.dy * w * 0.6; }
      if (a.kind === 'fall') down = Math.max(down, t < 0.15 ? t / 0.15 : t < Math.max(1.4, a.dur * STEP) ? 1 : 0);
      if (a.kind === 'celebrate' && t < a.dur * STEP) party = 1;
    }
    if (party) jump = Math.max(jump, 0.35);
    const wx = c.x + c.ox + lx, wy = c.y + c.oy + ly;
    const x = this.X(wx, wy), y = this.Y(wx, wy);
    const z = 1 + jump * 0.12;
    if (c.al < 0.98) { g.save(); g.globalAlpha = c.al; const sp = this.sprite(k, R), q = (sp.width / this.dpr) * (R / Math.ceil(R)); g.drawImage(sp, x - q / 2, y - q / 2, q, q); g.restore(); return; }
    // sombra
    g.fillStyle = 'rgba(0,0,0,0.30)';
    g.beginPath();
    g.ellipse(x + 1.5 + jump * 2, y + 2.5 + jump * 3, R, R * 0.96, 0, 0, 7);
    g.fill();
    // hacia dónde mira
    const an = up ? c.head - Math.PI / 2 : c.head;
    g.save();
    g.translate(x, y);
    g.rotate(an);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath();
    g.moveTo(R + 4.6, 0); g.lineTo(R - 1, -R * 0.42); g.lineTo(R - 1, R * 0.42);
    g.fill();
    g.rotate(-an);
    if (down) g.globalAlpha = 1 - down * 0.45;
    const sp = this.sprite(k, R), q = (sp.width / this.dpr) * z * (R / Math.ceil(R));
    g.drawImage(sp, -q / 2, -q / 2, q, q);
    g.globalAlpha = 1;
    if (p.yellow > 0 && !p.sentOff) { g.fillStyle = '#ffd400'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 0.8; g.fillRect(R * 0.55, -R * 1.12, R * 0.42, R * 0.6); g.strokeRect(R * 0.55, -R * 1.12, R * 0.42, R * 0.6); }
    // la cruz, solo si de verdad se ha lesionado (una entrada no lo es)
    if (p.injured) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-R * 0.75, -R * 0.8, R * 0.38, 0, 7); g.fill(); g.fillStyle = '#d8232f'; g.fillRect(-R * 0.75 - R * 0.24, -R * 0.8 - R * 0.08, R * 0.48, R * 0.16); g.fillRect(-R * 0.75 - R * 0.08, -R * 0.8 - R * 0.24, R * 0.16, R * 0.48); }
    g.restore();
  }

  /** Balón plano: siempre sobre el césped. Si va por alto, solo se ve algo más grande y con la sombra más separada. */
  private ball(R: number, real: number) {
    if (this.cam === 'orbit') return;
    const up = this.mode === 'flight' ? Math.min(1, Math.max(0, this.bz - 0.8) / 6) : 0;
    this.high += (up - this.high) * (this.snap ? 1 : 1 - Math.exp(-real * 7));
    const g = this.g, r = Math.max(3.5, R * 0.36) * (1 + this.high * 0.34);
    const x = this.X(this.bx, this.by), y = this.Y(this.bx, this.by), d = 1 + this.high * 5;
    g.fillStyle = `rgba(0,0,0,${0.38 - this.high * 0.16})`;
    g.beginPath();
    g.arc(x + d, y + d * 1.2, r * 0.98, 0, 7);
    g.fill();
    g.fillStyle = this.match.clima === 'nieve' ? '#ff7a1c' : '#ffffff';
    g.strokeStyle = '#0c1210';
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#1b2430';
    g.beginPath();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5, px = x + Math.cos(a) * r * 0.42, py = y + Math.sin(a) * r * 0.42; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.fill();
  }
}
