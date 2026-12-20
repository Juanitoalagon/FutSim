/**
 * Vista del partido en 3D sencillo: cámara en perspectiva sobre un campo horizontal,
 * gradas, porterías con red, jugadores con su equipación y un balón con sombra.
 * Todo con el canvas 2D (sin librerías), para que vaya fluido en el móvil.
 */
import type { Kit } from '../core/clubs';
import type { Anim } from '../core/engine';

export type CamMode = 'tv' | 'full' | 'behind';
export interface RPlayer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  team: 0 | 1;
  gk: boolean;
  num: number;
  name: string;
  anim: Anim | null;
  animT: number;
  run: number;
  label: boolean;
  sel: boolean;
  hair: number;
  skin: number;
}
export interface RState {
  players: RPlayer[];
  bx: number;
  by: number;
  bz: number;
  /** Dirección de ataque del equipo que sigue la cámara «detrás». */
  followDir: 1 | -1;
  speed: number;
  dt: number;
}

const L = 105, W = 68;
const SKINS = ['#f1c7a5', '#e0ac85', '#c68a62', '#9a6544', '#6e4630', '#4b2f22'];
const HAIRS = ['#1b1410', '#3a2618', '#5b3a1f', '#8a5a2b', '#c49a55', '#e3c27a', '#222', '#6b6b6b'];

type V3 = [number, number, number];

export class Renderer {
  ctx: CanvasRenderingContext2D;
  w = 0;
  h = 0;
  dpr = 1;
  mode: CamMode = 'tv';
  kits: [Kit, Kit];
  gkKits: [string, string];
  private cam: V3 = [52.5, -40, 30];
  private tgt: V3 = [52.5, 30, 0];
  private F = 600;
  private right: V3 = [1, 0, 0];
  private up: V3 = [0, 0, 1];
  private fwd: V3 = [0, 1, 0];
  private crowd: { p: V3; c: string }[] = [];
  private zoomOut = 0;
  private first = true;

  constructor(public canvas: HTMLCanvasElement, kits: [Kit, Kit]) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.kits = kits;
    this.gkKits = pickGkColors(kits);
    this.buildCrowd();
    this.resize();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(10, Math.round(r.width * this.dpr));
    this.h = Math.max(10, Math.round(r.height * this.dpr));
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.F = Math.max(this.h, this.w * 0.6) * 1.25;
  }

  private buildCrowd() {
    let s = 12345;
    const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const cols = [this.kits[0].shirt, this.kits[0].shirt2, '#e8e8e8', '#3a3a3a', '#b03030', '#2f4f8f', this.kits[1].shirt, '#d8c08a', '#5a7a4a'];
    const add = (x: number, y: number, z: number) => this.crowd.push({ p: [x, y, z], c: cols[Math.floor(rnd() * cols.length)]! });
    // grada del fondo (lado opuesto a la cámara de TV) y laterales de las porterías
    for (let i = 0; i < 1100; i++) {
      const t = rnd();
      const row = rnd();
      add(-8 + t * (L + 16), W + 9 + row * 20, 1 + row * 13);
    }
    for (let i = 0; i < 420; i++) {
      const row = rnd();
      add(-9 - row * 18, -6 + rnd() * (W + 12), 1 + row * 12);
      add(L + 9 + row * 18, -6 + rnd() * (W + 12), 1 + row * 12);
    }
    for (let i = 0; i < 700; i++) {
      const row = rnd();
      add(-8 + rnd() * (L + 16), -9 - row * 20, 1 + row * 13);
    }
  }

  /* ---------- cámara ---------- */
  private updateCamera(st: RState) {
    const fast = Math.min(1, Math.max(0, (st.speed - 2) / 14));
    this.zoomOut += (fast * 1 - this.zoomOut) * Math.min(1, st.dt * 1.5);
    const z = this.zoomOut;
    let c: V3, t: V3;
    const portrait = this.h > this.w * 0.75;
    if (this.mode === 'full') {
      c = [52.5, portrait ? -78 : -58, portrait ? 74 : 56];
      t = [52.5, 30, 0];
    } else if (this.mode === 'behind') {
      const d = st.followDir;
      const bx = clamp(st.bx, 6, L - 6);
      c = [bx - d * (24 + z * 12), W / 2 + (st.by - W / 2) * 0.45, 11 + z * 7];
      t = [bx + d * (14 + z * 6), W / 2 + (st.by - W / 2) * 0.7, 0];
    } else {
      // como la tele: cámara lejana con teleobjetivo (poca deformación)
      const fx = clamp(st.bx, 20 + z * 10, L - 20 - z * 10);
      const dist = (portrait ? 78 : 62) + z * 30;
      c = [fx, W / 2 - dist * 0.86, dist * 0.5];
      t = [fx, W / 2 + (st.by - W / 2) * 0.3 - 2, 0];
    }
    const base = Math.max(this.h, this.w * 0.6);
    this.F = base * (this.mode === 'tv' ? (portrait ? 1.6 : 1.55) : this.mode === 'behind' ? 1.3 : 1.2);
    // suavizado: más suave cuanto más rápido va el partido (así no marea)
    const rate = this.first ? 1 : 1 - Math.exp(-st.dt * (this.mode === 'full' ? 4 : 2.6 - fast * 1.2));
    this.first = false;
    for (let i = 0; i < 3; i++) {
      this.cam[i] = this.cam[i]! + (c[i]! - this.cam[i]!) * rate;
      this.tgt[i] = this.tgt[i]! + (t[i]! - this.tgt[i]!) * rate;
    }
    const f = norm(sub(this.tgt, this.cam));
    const r = norm(cross(f, [0, 0, 1]));
    const u = cross(r, f);
    this.fwd = f;
    this.right = r;
    this.up = u;
  }
  snapCamera() {
    this.first = true;
  }

  /** Mundo → pantalla. Devuelve [x, y, escala] o null si queda detrás de la cámara. */
  private proj(p: V3): [number, number, number] | null {
    const d = sub(p, this.cam);
    const zc = dot(d, this.fwd);
    if (zc < 0.5) return null;
    const s = this.F / zc;
    return [this.w / 2 + dot(d, this.right) * s, this.h / 2 - dot(d, this.up) * s, s];
  }
  /** Polígono en el suelo (o vertical) recortado contra el plano cercano. */
  private poly(pts: V3[], fill: string, stroke?: string) {
    const cam = pts.map((p) => {
      const d = sub(p, this.cam);
      return [dot(d, this.right), dot(d, this.up), dot(d, this.fwd)] as V3;
    });
    const near = 0.5;
    const out: V3[] = [];
    for (let i = 0; i < cam.length; i++) {
      const a = cam[i]!, b = cam[(i + 1) % cam.length]!;
      const ain = a[2] >= near, bin = b[2] >= near;
      if (ain) out.push(a);
      if (ain !== bin) {
        const t = (near - a[2]) / (b[2] - a[2]);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]);
      }
    }
    if (out.length < 3) return;
    const ctx = this.ctx;
    ctx.beginPath();
    out.forEach((q, i) => {
      const s = this.F / q[2];
      const x = this.w / 2 + q[0] * s, y = this.h / 2 - q[1] * s;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  private line(pts: V3[], color: string, width: number, closed = false) {
    const ctx = this.ctx;
    ctx.beginPath();
    let started = false;
    for (const p of pts) {
      const q = this.proj(p);
      if (!q) {
        started = false;
        continue;
      }
      if (!started) ctx.moveTo(q[0], q[1]);
      else ctx.lineTo(q[0], q[1]);
      started = true;
    }
    if (closed && started) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  /* ---------- escena ---------- */
  draw(st: RState) {
    this.updateCamera(st);
    const ctx = this.ctx;
    // cielo
    const sky = ctx.createLinearGradient(0, 0, 0, this.h);
    sky.addColorStop(0, '#1d2a3a');
    sky.addColorStop(1, '#2c3d2c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.w, this.h);
    // gradas
    const stand = '#2a2f38', stand2 = '#22262e';
    this.poly([[-10, W + 7, 0], [L + 10, W + 7, 0], [L + 10, W + 30, 16], [-10, W + 30, 16]], stand);
    this.poly([[-10, -7, 0], [L + 10, -7, 0], [L + 10, -30, 16], [-10, -30, 16]], stand);
    this.poly([[-7, -8, 0], [-7, W + 8, 0], [-29, W + 8, 15], [-29, -8, 15]], stand2);
    this.poly([[L + 7, -8, 0], [L + 7, W + 8, 0], [L + 29, W + 8, 15], [L + 29, -8, 15]], stand2);
    this.drawCrowd();
    // césped exterior y vallas publicitarias
    this.poly([[-7, -7, 0], [L + 7, -7, 0], [L + 7, W + 7, 0], [-7, W + 7, 0]], '#2c6a32');
    // franjas
    const n = 18;
    for (let i = 0; i < n; i++) {
      const x0 = (L / n) * i, x1 = (L / n) * (i + 1);
      this.poly([[x0, 0, 0], [x1, 0, 0], [x1, W, 0], [x0, W, 0]], i % 2 ? '#3b8a3e' : '#347d37');
    }
    this.boards();
    this.lines();
    this.goal(0);
    this.goal(L);
    // jugadores y balón por profundidad
    const items: { d: number; f: () => void }[] = [];
    for (const p of st.players) {
      const d = dot(sub([p.x, p.y, 0], this.cam), this.fwd);
      items.push({ d, f: () => this.player(p, st) });
    }
    const bd = dot(sub([st.bx, st.by, st.bz], this.cam), this.fwd);
    items.push({ d: bd - 0.05, f: () => this.ball(st) });
    items.sort((a, b) => b.d - a.d);
    for (const it of items) it.f();
  }

  private drawCrowd() {
    const ctx = this.ctx;
    for (const c of this.crowd) {
      const q = this.proj(c.p);
      if (!q || q[0] < -5 || q[0] > this.w + 5 || q[1] < -5 || q[1] > this.h + 5) continue;
      const s = Math.max(1, q[2] * 0.55);
      ctx.fillStyle = c.c;
      ctx.fillRect(q[0] - s / 2, q[1] - s, s, s * 1.4);
    }
  }

  private boards() {
    const k0 = this.kits[0];
    const cols = [k0.shirt, '#1a1a1a', k0.shirt2 === k0.shirt ? '#c9a227' : k0.shirt2, '#f2f2f2'];
    const seg = 10.5;
    for (let i = 0; i < 10; i++) {
      const x0 = i * seg, x1 = x0 + seg;
      this.poly([[x0, W + 3, 0], [x1, W + 3, 0], [x1, W + 3, 0.9], [x0, W + 3, 0.9]], cols[i % cols.length]!);
      this.poly([[x0, -3, 0], [x1, -3, 0], [x1, -3, 0.9], [x0, -3, 0.9]], cols[(i + 2) % cols.length]!);
    }
  }

  private lines() {
    const c = 'rgba(255,255,255,0.85)';
    const lw = Math.max(1, 1.3 * this.dpr);
    this.line([[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]], c, lw, true);
    this.line([[L / 2, 0, 0], [L / 2, W, 0]], c, lw);
    const circ = (cx: number, cy: number, r: number, a0 = 0, a1 = Math.PI * 2) => {
      const pts: V3[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = a0 + ((a1 - a0) * i) / 40;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]);
      }
      return pts;
    };
    this.line(circ(L / 2, W / 2, 9.15), c, lw);
    for (const side of [0, 1]) {
      const x = side ? L : 0, d = side ? -1 : 1;
      this.line([[x, W / 2 - 20.16, 0], [x + d * 16.5, W / 2 - 20.16, 0], [x + d * 16.5, W / 2 + 20.16, 0], [x, W / 2 + 20.16, 0]], c, lw);
      this.line([[x, W / 2 - 9.16, 0], [x + d * 5.5, W / 2 - 9.16, 0], [x + d * 5.5, W / 2 + 9.16, 0], [x, W / 2 + 9.16, 0]], c, lw);
      const a = Math.acos(5.5 / 9.15);
      this.line(side ? circ(L - 11, W / 2, 9.15, Math.PI - a, Math.PI + a) : circ(11, W / 2, 9.15, -a, a), c, lw);
      const spot = this.proj([x + d * 11, W / 2, 0]);
      if (spot) {
        this.ctx.fillStyle = c;
        this.ctx.beginPath();
        this.ctx.arc(spot[0], spot[1], Math.max(1.2, spot[2] * 0.12), 0, 7);
        this.ctx.fill();
      }
    }
    const cs = this.proj([L / 2, W / 2, 0]);
    if (cs) {
      this.ctx.fillStyle = c;
      this.ctx.beginPath();
      this.ctx.arc(cs[0], cs[1], Math.max(1.2, cs[2] * 0.12), 0, 7);
      this.ctx.fill();
    }
  }

  private goal(x: number) {
    const d = x === 0 ? -1 : 1;
    const y0 = W / 2 - 3.66, y1 = W / 2 + 3.66, h = 2.44, depth = 2;
    const net = 'rgba(255,255,255,0.28)';
    // red
    this.poly([[x + d * depth, y0, 0], [x + d * depth, y1, 0], [x + d * depth, y1, h * 0.8], [x + d * depth, y0, h * 0.8]], 'rgba(230,230,230,0.12)');
    for (let i = 0; i <= 8; i++) {
      const y = y0 + ((y1 - y0) * i) / 8;
      this.line([[x, y, h], [x + d * depth, y, h * 0.8], [x + d * depth, y, 0]], net, 1);
    }
    for (let k = 1; k <= 4; k++) {
      const z = (h * 0.8 * k) / 5;
      this.line([[x + d * depth, y0, z], [x + d * depth, y1, z]], net, 1);
    }
    const lw = Math.max(2, (this.proj([x, W / 2, 0])?.[2] ?? 6) * 0.12);
    this.line([[x, y0, 0], [x, y0, h], [x, y1, h], [x, y1, 0]], '#fafafa', lw);
  }

  private ball(st: RState) {
    const ctx = this.ctx;
    const sh = this.proj([st.bx, st.by, 0]);
    if (sh) {
      ctx.fillStyle = `rgba(0,0,0,${Math.max(0.12, 0.35 - st.bz * 0.03)})`;
      ctx.beginPath();
      ctx.ellipse(sh[0], sh[1], Math.max(2, sh[2] * 0.16), Math.max(1, sh[2] * 0.07), 0, 0, 7);
      ctx.fill();
    }
    const q = this.proj([st.bx, st.by, st.bz + 0.11]);
    if (!q) return;
    const r = Math.max(2.4 * this.dpr, q[2] * 0.13);
    ctx.fillStyle = '#fbfbfb';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = Math.max(1, r * 0.18);
    ctx.beginPath();
    ctx.arc(q[0], q[1], r, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(q[0] + r * 0.2, q[1] - r * 0.15, r * 0.32, 0, 7);
    ctx.fill();
  }

  private player(p: RPlayer, st: RState) {
    const ctx = this.ctx;
    const base = this.proj([p.x, p.y, 0]);
    if (!base) return;
    const s = base[2];
    if (base[0] < -50 || base[0] > this.w + 50) return;
    const kit = this.kits[p.team];
    const shirt = p.gk ? this.gkKits[p.team] : kit.shirt;
    const shirt2 = p.gk ? shade(this.gkKits[p.team], -30) : kit.shirt2;
    const shorts = p.gk ? shade(this.gkKits[p.team], -45) : kit.shorts;
    const socks = p.gk ? shade(this.gkKits[p.team], -45) : kit.socks;
    const skin = SKINS[p.skin % SKINS.length]!;
    const hair = HAIRS[p.hair % HAIRS.length]!;
    const x = base[0], y = base[1];
    // sombra
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.38, s * 0.13, 0, 0, 7);
    ctx.fill();
    // dirección de carrera en pantalla
    const vs = dot([p.vx, p.vy, 0], this.right);
    const face = vs >= 0 ? 1 : -1;
    const speed = Math.hypot(p.vx, p.vy);
    const ph = p.run;
    const swing = Math.min(1, speed / 6) * Math.sin(ph);
    const m = s; // píxeles por metro
    const lw = Math.max(1.2, m * 0.15);
    // tumbado (entrada, caída, estirada)
    if (p.anim === 'slide' || p.anim === 'fall' || p.anim === 'dive') {
      const lift = p.anim === 'dive' ? 0.6 * m : 0.15 * m;
      const len = 1.75 * m;
      const dx = face * len;
      ctx.lineCap = 'round';
      ctx.strokeStyle = socks;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - dx * 0.5, y - lift);
      ctx.lineTo(x - dx * 0.05, y - lift - 0.05 * m);
      ctx.stroke();
      ctx.strokeStyle = shorts;
      ctx.lineWidth = lw * 1.6;
      ctx.beginPath();
      ctx.moveTo(x - dx * 0.08, y - lift - 0.06 * m);
      ctx.lineTo(x + dx * 0.05, y - lift - 0.08 * m);
      ctx.stroke();
      ctx.strokeStyle = shirt;
      ctx.lineWidth = lw * 2.2;
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.05, y - lift - 0.08 * m);
      ctx.lineTo(x + dx * 0.32, y - lift - 0.12 * m);
      ctx.stroke();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(x + dx * 0.43, y - lift - 0.14 * m, 0.13 * m, 0, 7);
      ctx.fill();
      if (p.anim === 'dive') {
        ctx.strokeStyle = shirt;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x + dx * 0.3, y - lift - 0.12 * m);
        ctx.lineTo(x + dx * 0.62, y - lift - 0.3 * m);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
      return;
    }
    const jump = p.anim === 'head' ? 0.45 * m * Math.sin(Math.min(1, (0.5 - p.animT) / 0.5) * Math.PI) : p.anim === 'celebrate' ? Math.abs(Math.sin(p.animT * 6)) * 0.3 * m : 0;
    const fy = y - jump;
    const hip = fy - 0.92 * m, sho = fy - 1.42 * m, head = fy - 1.63 * m;
    ctx.lineCap = 'round';
    // piernas
    const kick = p.anim === 'kick' ? 0.45 : 0;
    const legA = (swing * 0.28 + kick) * m * face, legB = -swing * 0.28 * m * face;
    for (const [dxl, back] of [[legB, true], [legA, false]] as [number, boolean][]) {
      ctx.strokeStyle = skin;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x + (back ? -0.06 : 0.06) * m * face, hip + 0.2 * m);
      ctx.lineTo(x + dxl * 0.6, fy - 0.45 * m);
      ctx.stroke();
      ctx.strokeStyle = socks;
      ctx.beginPath();
      ctx.moveTo(x + dxl * 0.6, fy - 0.45 * m);
      ctx.lineTo(x + dxl, fy - 0.04 * m);
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.fillRect(x + dxl - 0.09 * m, fy - 0.08 * m, 0.2 * m, 0.08 * m);
    }
    // pantalón
    ctx.fillStyle = shorts;
    ctx.fillRect(x - 0.2 * m, hip, 0.4 * m, 0.27 * m);
    // camiseta (con su dibujo)
    const tw = 0.44 * m, th = hip - sho + 0.04 * m;
    ctx.fillStyle = shirt;
    ctx.fillRect(x - tw / 2, sho, tw, th);
    const pattern = p.gk ? 'solid' : kit.pattern;
    if (pattern === 'stripes') {
      ctx.fillStyle = shirt2;
      for (let k = -1; k <= 1; k++) ctx.fillRect(x + k * tw * 0.33 - tw * 0.07, sho, tw * 0.14, th);
    } else if (pattern === 'hoops') {
      ctx.fillStyle = shirt2;
      for (let k = 0; k < 3; k++) ctx.fillRect(x - tw / 2, sho + th * (0.15 + k * 0.3), tw, th * 0.13);
    } else if (pattern === 'sash') {
      ctx.strokeStyle = shirt2;
      ctx.lineWidth = tw * 0.22;
      ctx.beginPath();
      ctx.moveTo(x - tw / 2, sho + th * 0.1);
      ctx.lineTo(x + tw / 2, sho + th * 0.95);
      ctx.stroke();
    } else if (pattern === 'halves') {
      ctx.fillStyle = shirt2;
      ctx.fillRect(x, sho, tw / 2, th);
    }
    // brazos
    const armUp = p.anim === 'celebrate' || p.anim === 'throw';
    for (const side of [-1, 1]) {
      const ax = x + side * tw * 0.5;
      const sw = armUp ? 0 : -swing * side * 0.22 * m * face;
      ctx.strokeStyle = shirt;
      ctx.lineWidth = lw * 0.95;
      ctx.beginPath();
      ctx.moveTo(ax, sho + 0.06 * m);
      const ex = ax + side * 0.08 * m + sw * 0.6, ey = armUp ? sho - 0.2 * m : sho + 0.26 * m;
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = p.gk ? '#f2f2f2' : skin;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + sw * 0.4 + (armUp ? side * 0.05 * m : 0), armUp ? sho - 0.48 * m : ey + 0.24 * m);
      ctx.stroke();
    }
    // cabeza
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x, head, 0.13 * m, 0, 7);
    ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x - face * 0.015 * m, head - 0.03 * m, 0.135 * m, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.lineCap = 'butt';
    // marcas
    if (p.sel) {
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = Math.max(1.5, m * 0.07);
      ctx.beginPath();
      ctx.ellipse(x, y, m * 0.55, m * 0.2, 0, 0, 7);
      ctx.stroke();
    }
    if (p.label && m > 3) {
      const fs = Math.max(9 * this.dpr, Math.min(14 * this.dpr, m * 0.42));
      ctx.font = `700 ${fs}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      const txt = `${p.num} ${p.name}`;
      ctx.strokeText(txt, x, head - 0.3 * m);
      ctx.fillStyle = '#fff';
      ctx.fillText(txt, x, head - 0.3 * m);
    }
  }
}

function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function dot(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a: V3, b: V3): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a: V3): V3 {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
}
function clamp(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}
export function shade(hex: string, amt: number): string {
  const c = (i: number) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + amt));
  return `rgb(${c(1)},${c(3)},${c(5)})`;
}
function dist(a: string, b: string) {
  const p = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const x = p(a), y = p(b);
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!);
}
/** Porteros con colores que no se confundan con ninguno de los dos equipos. */
function pickGkColors(k: [Kit, Kit]): [string, string] {
  const opts = ['#2bb24c', '#f2c12e', '#111111', '#ff7a1a', '#8e44ad', '#16a3b8', '#e84393'];
  const used = [k[0].shirt, k[1].shirt, k[0].shirt2, k[1].shirt2];
  const ok = opts.filter((o) => used.every((u) => dist(o, u) > 120));
  return [ok[0] ?? '#2bb24c', ok[1] ?? '#f2c12e'];
}
