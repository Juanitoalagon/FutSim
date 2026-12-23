/**
 * Vista del partido en 3D. El motor calcula 5 posiciones por segundo; la vista va unas décimas por
 * detrás para saber qué viene y poder preparar cada gesto (armar la pierna, saltar a tiempo) y
 * mover a todos con curvas suaves.
 */
import {
  ACESFilmicToneMapping, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer, Quaternion,
} from 'three';
import { flightAt, type Match } from '../../core/engine';
import { gkKitsOf, type Kit } from '../../core/clubs';
import { LAG } from '../../core/director';
import { Footballer, HIPS, lookOf, type KitLook } from './players';
import { applyAct, blend, holdBall, J, locomotion, newPose, poseBones, readyStance, stride, type Act, type Pose } from './pose';
import { buildStadium, type Stadium } from './stadium';

export type Cam = 'tv' | 'behind' | 'full' | 'goal' | 'orbit';
export interface ViewOpts {
  capacity: number;
  night: boolean;
  seed: number;
  me: 0 | 1;
  quality?: 'auto' | 'alta' | 'baja';
}

interface Frame {
  n: number;
  px: Float32Array; // x, y, fx, fy por jugador
  on: Uint8Array;
  ball: [number, number, number];
  state: string;
  owner: number;
  hands: boolean;
  fl: Match['flight'];
  ft: number;
  dead: string | null;
  taker: number;
  danger: number;
  reset: boolean;
}
interface Playing extends Act { n0: number; pid: number; dx: number; dy: number }
interface Body {
  f: Footballer | null;
  pid: number;
  phase: number;
  head: number; // rumbo
  look: number;
  v: number;
  pose: Pose;
  x: number;
  z: number;
  ready: number;
  hold: number;
}

const STEP = 0.2;

const dist2 = (a: string, b: string) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!);
};
function ballTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  const im = g.createImageData(512, 256);
  // paneles: 12 centros (icosaedro) → pentágonos oscuros y costuras
  const f = (1 + Math.sqrt(5)) / 2, P: Vector3[] = [];
  for (const [a, b] of [[1, f], [-1, f], [1, -f], [-1, -f]] as const) P.push(new Vector3(0, a, b).normalize(), new Vector3(a, b, 0).normalize(), new Vector3(b, 0, a).normalize());
  for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
    const th = (y / 256) * Math.PI, ph = (x / 512) * Math.PI * 2;
    const v = new Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
    const d = P.map((p) => p.dot(v)).sort((a, b) => b - a);
    let col = [246, 247, 249];
    if (d[0]! > 0.935) col = [26, 32, 46];
    else if (d[0]! - d[1]! < 0.012) col = [176, 182, 190];
    else if (d[0]! > 0.915) col = [255, 122, 40];
    im.data.set([...col, 255], (y * 512 + x) * 4);
  }
  g.putImageData(im, 0, 0);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export class MatchView {
  readonly is2d = false;
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(26, 16 / 9, 1, 700);
  cam: string = 'tv';
  labels = true;
  private stadium: Stadium;
  private bodies: Body[] = [];
  private refs: Body[] = [];
  private frames: Frame[] = [];
  private acts: Playing[] = [];
  private lastAnimT: number[] = [];
  private ball = new Group();
  private ballMesh: Mesh;
  private ballShadow: Mesh;
  private ring: Mesh;
  private bp = new Vector3();
  private err = new Vector3();
  private bmode = '';
  /** Velocidad del balón a lo largo del campo (suavizada). */
  private bv = 0;
  private time = 0;
  private tgt = new Vector3(0, 0, 0);
  private zoom = 1;
  private snap = true;
  private excite = 0;
  private lastNet = -99;
  private pr = 1;
  private slow = 0;
  private fast = 0;
  private blobs: Mesh[] = [];
  private kits: [KitLook, KitLook, KitLook, KitLook];
  private tmp = newPose();
  private tmp2 = newPose();
  private high: boolean;
  private shadowsOn = true;
  /** Dueño del balón en pantalla (para el nombre). */
  owner = -1;
  orbit = { a: 0, r: 60, h: 14, x: 0, z: 0 };

  constructor(readonly canvas: HTMLCanvasElement, private match: Match, private opts: ViewOpts) {
    this.high = opts.quality !== 'baja';
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.pr = Math.min(window.devicePixelRatio || 1, this.high ? 2 : 1.25);
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const [H, A] = match.teams;
    this.stadium = buildStadium(this.scene, { colors: [H.kit.shirt, H.kit.shirt2], homeName: H.name, awayName: A.name, capacity: opts.capacity, night: opts.night, seed: opts.seed, aniso, high: this.high });
    const sun = this.stadium.sun;
    sun.castShadow = true;
    sun.shadow.mapSize.set(this.high ? 2048 : 1024, this.high ? 2048 : 1024);
    const sc = sun.shadow.camera;
    sc.left = -46; sc.right = 46; sc.top = 40; sc.bottom = -40; sc.near = 10; sc.far = 160;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.intensity = 0.72;
    const look = (k: Kit): KitLook => ({ ...k });
    const [gkH, gkA] = gkKitsOf(H.kit, A.kit);
    this.kits = [look(H.kit), look(A.kit), { ...gkH, gk: true }, { ...gkA, gk: true }];
    // balón
    const mat = new MeshStandardMaterial({ map: ballTexture(), roughness: 0.4 });
    this.ballMesh = new Mesh(new SphereGeometry(0.135, 20, 14), mat);
    this.ballMesh.castShadow = true;
    this.ball.add(this.ballMesh);
    this.scene.add(this.ball);
    const blob = this.blobTex();
    const blobMat = new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -3 });
    this.ballShadow = new Mesh(new PlaneGeometry(0.5, 0.5), blobMat);
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.ballShadow);
    this.ring = new Mesh(new RingGeometry(0.42, 0.52, 36), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    this.ring.rotation.x = -Math.PI / 2;
    this.scene.add(this.ring);
    const softMat = new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: 0.42, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let i = 0; i < 25; i++) {
      const m = new Mesh(this.ballShadow.geometry, softMat);
      m.rotation.x = -Math.PI / 2;
      m.scale.setScalar(2.1);
      m.visible = false;
      this.blobs.push(m);
      this.scene.add(m);
    }
    // árbitro y asistentes
    const rk: KitLook = { shirt: dist2('#f2dd2e', H.kit.shirt) > 120 && dist2('#f2dd2e', A.kit.shirt) > 120 ? '#f2dd2e' : '#e8506e', shirt2: '#111111', shorts: '#15171b', socks: '#15171b', pattern: 'solid' };
    for (let i = 0; i < 3; i++) {
      const b = this.newBody(-1);
      b.f = new Footballer(rk, { ...lookOf(opts.seed * 31 + i * 977, 'ES'), boots: '#141414' }, 0, '', 180, 256, aniso);
      this.scene.add(b.f.group);
      this.refs.push(b);
    }
    this.refs[0]!.x = -8; this.refs[0]!.z = 6;
    this.refs[1]!.x = 20; this.refs[1]!.z = -34.8;
    this.refs[2]!.x = -20; this.refs[2]!.z = 34.8;
    this.reset(match);
    this.resize();
  }

  private blobTex() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(0,0,0,0.9)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new CanvasTexture(c);
  }
  private newBody(pid: number): Body {
    return { f: null, pid, phase: Math.abs(Math.sin(pid * 12.9898) * 43758.5453) % 1, head: 0, look: 0, v: 0, pose: newPose(), x: 0, z: 0, ready: 0, hold: 0 };
  }
  private make(pid: number): Footballer {
    const p = this.match.P[pid]!;
    const kit = this.kits[(p.pos === 'GK' ? 2 : 0) + p.team]!;
    const surname = p.info.short.replace(/^[A-ZÁÉÍÓÚÑ]\.\s*/u, '');
    const f = new Footballer(kit, lookOf(p.info.id, p.info.nat), p.info.shirt || 0, surname, p.info.height || 180, this.high ? 512 : 256, 4);
    this.scene.add(f.group);
    return f;
  }

  /** Empieza a dibujar desde el estado actual de ese partido (inicio, salto de reloj o repetición). */
  reset(match: Match) {
    this.match = match;
    this.frames = [];
    this.acts = [];
    this.lastAnimT = match.P.map((p) => p.animT);
    this.bmode = '';
    this.err.set(0, 0, 0);
    this.bv = 0;
    this.lastNet = -99;
    while (this.bodies.length < match.P.length) this.bodies.push(this.newBody(this.bodies.length));
    this.push();
    this.frames[0]!.reset = true;
    for (const b of this.bodies) {
      const p = match.P[b.pid]!;
      b.x = p.x - 52.5; b.z = p.y - 34; b.head = Math.atan2(match.bx - p.x, match.by - p.y); b.v = 0; b.ready = 0; b.hold = 0;
    }
    this.snap = true;
  }
  get lastN() { return this.frames[this.frames.length - 1]!.n; }
  get firstN() { return this.frames[0]!.n; }

  /** Guarda el instante que acaba de calcular el motor. */
  push() {
    const m = this.match, N = m.P.length;
    const px = new Float32Array(N * 4), on = new Uint8Array(N);
    const f = m.flight && m.ball === 'flight' ? m.flight : null;
    for (const p of m.P) {
      px.set([p.x, p.y, p.fx, p.fy], p.i * 4);
      on[p.i] = p.on ? 1 : 0;
      const prev = this.lastAnimT[p.i] ?? 0;
      if (p.anim && p.animT > prev + 1e-6 && p.on) {
        let kind: string = p.anim, n0 = m.stepN, dx = 0, dy = 0, side = 1, vr = p.i;
        if (f && f.from === p.i && f.t < 0.21) { dx = f.ex - f.sx; dy = f.ey - f.sy; }
        if (kind === 'kick') {
          const L = Math.hypot(dx, dy);
          if (!f || f.from !== p.i) kind = 'pass';
          else if (f.kind === 'pass' && L < 24 && f.peak < 2) kind = 'pass';
        }
        if (kind === 'head' && f && f.from !== p.i) n0 += (f.T - f.t) / STEP;
        if (kind === 'dive') {
          const gx = f?.gx ?? p.x, gy = f?.gy ?? p.y + 1, bx = m.bx - p.x, by = m.by - p.y;
          side = ((gx - p.x) * by - (gy - p.y) * bx) >= 0 ? 1 : -1;
          vr = f ? Math.max(0.15, Math.min(2.3, f.ez)) : 0.4;
        }
        const dup = this.acts.some((a) => a.pid === p.i && a.kind === kind && Math.abs(a.n0 - n0) < 3);
        if (!dup && kind !== 'run') this.acts.push({ kind, pid: p.i, n0, t: 0, dur: p.animT, side, var: vr, dx, dy });
      }
      this.lastAnimT[p.i] = p.anim ? p.animT : 0;
    }
    const o = m.owner >= 0 ? m.P[m.owner] : undefined;
    const ownBox = o && o.pos === 'GK' && (o.team === 0) === (m.dir(0) === 1) ? o.x < 17 : !!o && o.pos === 'GK' && o.x > 88;
    this.frames.push({ n: m.stepN, px, on, ball: [m.bx, m.by, m.bz], state: m.ball, owner: m.owner, hands: !!ownBox && m.bz > 0.3, fl: f, ft: f ? f.t : 0, dead: m.ball === 'dead' && m.dead ? m.dead.kind : null, taker: m.dead?.taker ?? -1, danger: m.danger, reset: false });
    if (this.frames.length > 40) this.frames.shift();
    if (this.acts.length > 60) this.acts = this.acts.filter((a) => a.n0 > m.stepN - 60);
  }

  resize() {
    const w = this.canvas.clientWidth || 640, h = this.canvas.clientHeight || 360;
    this.renderer.setPixelRatio(this.pr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  snapCamera() { this.snap = true; }

  /** Dibuja el instante n (en pasos del motor, con decimales). dt: segundos de partido transcurridos en pantalla. */
  render(n: number, dt: number, real = dt) {
    const F = this.frames;
    this.time += real;
    let i = F.length - 1;
    while (i > 0 && F[i]!.n > n) i--;
    const a = F[i]!, b = F[Math.min(F.length - 1, i + 1)]!;
    const u = b.n > a.n ? Math.max(0, Math.min(1, (n - a.n) / (b.n - a.n))) : 0;
    const p0 = F[Math.max(0, i - 1)]!, p3 = F[Math.min(F.length - 1, i + 2)]!;
    const cr = (k: number, j: number) => {
      const q0 = p0.px[k * 4 + j]!, q1 = a.px[k * 4 + j]!, q2 = b.px[k * 4 + j]!, q3 = p3.px[k * 4 + j]!;
      if (Math.abs(q2 - q1) > 4) return u < 0.5 ? q1 : q2;
      return q1 + 0.5 * u * (q2 - q0 + u * (2 * q0 - 5 * q1 + 4 * q2 - q3 + u * (3 * (q1 - q2) + q3 - q0)));
    };
    /* --- balón: primero, para que todos lo miren --- */
    const owner = b.state === 'owned' ? b.owner : a.state === 'owned' && u < 0.6 ? a.owner : -1;
    this.owner = a.state === 'owned' ? a.owner : -1;
    /* --- jugadores --- */
    const bx0 = this.bp.x, bz0 = this.bp.z;
    let blobI = 0;
    for (const bd of this.bodies) {
      const k = bd.pid;
      const vis = !!(u < 0.5 ? a.on[k] : b.on[k]);
      if (!vis) {
        if (bd.f) bd.f.group.visible = false;
        continue;
      }
      if (!bd.f) bd.f = this.make(k);
      const x = cr(k, 0) - 52.5, z = cr(k, 1) - 34;
      let vx = 0, vz = 0;
      if (dt > 1e-4 && !this.snap) { vx = (x - bd.x) / dt; vz = (z - bd.z) / dt; if (Math.hypot(vx, vz) > 14) { vx = 0; vz = 0; } }
      const P = this.match.P[k]!;
      const isOwner = owner === k;
      let want: number | null = null;
      if (isOwner) want = Math.atan2(cr(k, 2), cr(k, 3));
      this.animate(bd, x, z, vx, vz, dt, n, want, bx0, bz0, P.pos === 'GK', a, b, u, isOwner);
      if (!this.shadowsOn) {
        const m = this.blobs[blobI++];
        if (m) { m.visible = true; m.position.set(x, 0.015, z); }
      }
    }
    for (; blobI < this.blobs.length; blobI++) this.blobs[blobI]!.visible = false;
    this.moveBall(a, b, u, n, dt, owner);
    this.moveRefs(dt, a);
    const ob = this.owner >= 0 ? this.bodies[this.owner]! : null;
    this.ring.visible = this.labels && !!ob;
    if (ob) {
      this.ring.position.set(ob.x, 0.02, ob.z);
      (this.ring.material as MeshBasicMaterial).color.set(this.match.P[ob.pid]!.team === this.opts.me ? '#ffffff' : '#ff6a5a');
    }
    this.excite += ((a.danger > 0.6 ? 0.45 : 0.05) - this.excite) * Math.min(1, real * 1.5);
    const cel = this.acts.some((x) => x.kind === 'celebrate' && n > x.n0 && n < x.n0 + 40);
    if (cel) this.excite = 1;
    this.stadium.update(this.time, this.excite);
    this.moveCamera(real, a);
    this.renderer.render(this.scene, this.camera);
    this.snap = false;
  }

  private animate(bd: Body, x: number, z: number, vx: number, vz: number, dt: number, n: number, want: number | null, bx: number, bz: number, gk: boolean, a: Frame, b: Frame, u: number, isOwner: boolean) {
    const sp = Math.hypot(vx, vz);
    bd.v += (sp - bd.v) * Math.min(1, dt * 14 + (dt === 0 ? 0 : 0.02));
    const v = bd.v;
    bd.x = x;
    bd.z = z;
    const toBall = Math.atan2(bx - x, bz - z);
    // gesto en curso
    let act: Playing | null = null;
    for (const c of this.acts) {
      if (c.pid !== bd.pid) continue;
      const t = (n - c.n0) * STEP;
      const [lo, hi] = c.kind === 'kick' ? [-0.42, 0.42] : c.kind === 'pass' ? [-0.3, 0.32] : c.kind === 'head' ? [-0.5, 0.45] : c.kind === 'throw' ? [-0.6, 0.5] : c.kind === 'slide' ? [0, 1.25] : c.kind === 'dive' ? [0, c.dur + 1.0] : c.kind === 'fall' ? [0, Math.max(1.5, c.dur)] : c.kind === 'catch' ? [0, 1] : [0, c.dur];
      if (t < lo || t > hi) continue;
      if (!act || c.kind !== 'celebrate') { c.t = t; act = c; }
    }
    let dir = want ?? (v > 1.4 ? Math.atan2(vx, vz) : toBall);
    // hacia atrás o de lado mirando el balón: solo a poca velocidad
    if (want === null && v < (gk ? 4.5 : 3)) dir = toBall;
    if (act && (act.kind === 'kick' || act.kind === 'pass' || act.kind === 'throw') && Math.hypot(act.dx, act.dy) > 0.5) dir = Math.atan2(act.dx, act.dy) + (act.kind === 'kick' ? 0.12 : 0);
    if (act && (act.kind === 'dive' || act.kind === 'catch')) dir = toBall;
    if (act && (act.kind === 'slide' || act.kind === 'fall')) dir = bd.head;
    if (this.snap) bd.head = dir;
    let d = dir - bd.head;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const rate = (act ? 12 : v > 4 ? 7 : 8) * dt;
    bd.head += d * Math.min(1, rate);
    // marcha: hacia delante, atrás o de lado
    const fwd = (vx * Math.sin(bd.head) + vz * Math.cos(bd.head)), lat = vx * Math.cos(bd.head) - vz * Math.sin(bd.head);
    const sgn = fwd < -0.3 ? -1 : 1;
    bd.phase += (sgn * v * dt) / stride(v);
    const p = bd.pose;
    locomotion(p, bd.phase, v, this.time, bd.pid * 1.7);
    if (Math.abs(lat) > Math.abs(fwd) && v > 0.4) {
      const s = Math.sin(bd.phase * Math.PI * 2) * Math.min(1, v / 3) * 16;
      p[J.hipL] = p[J.hipL]! * 0.4; p[J.hipR] = p[J.hipR]! * 0.4;
      p[J.abdL] = 9 + s * Math.sign(lat); p[J.abdR] = 9 + s * Math.sign(lat);
    }
    if (gk) {
      const near = a.danger > 0.5 && Math.hypot(bx - x, bz - z) < 40 && v < 3.5 && !a.hands;
      bd.ready += ((near ? 1 : 0) - bd.ready) * Math.min(1, dt * 5);
      if (bd.ready > 0.02) { this.tmp.set(p); readyStance(this.tmp, 1); blend(p, p, this.tmp, bd.ready * (v > 1 ? 0.6 : 0.9)); }
    }
    const holds = isOwner && (a.hands || b.hands);
    bd.hold += ((holds ? 1 : 0) - bd.hold) * Math.min(1, dt * 9);
    if (bd.hold > 0.02) holdBall(p, bd.hold);
    // saque de banda: balón arriba esperando
    if (!act && a.dead === 'throw' && a.taker === bd.pid && a.ball[2] > 1.5) applyAct(p, { kind: 'throw', t: -0.6, dur: 1, side: 1, var: 0 });
    if (act) {
      if (act.kind === 'kick' || act.kind === 'pass') {
        // pierna de apoyo quieta: el gesto manda sobre la carrera
        this.tmp2.set(p);
        const w = Math.max(0, 1 - Math.abs(act.t) / 0.42);
        for (const j of [J.hipL, J.kneeL, J.footL]) p[j] = p[j]! * (1 - w * 0.6);
      }
      applyAct(p, act);
    }
    // mira al balón con la cabeza
    let ly = toBall - bd.head;
    ly = (Math.atan2(Math.sin(ly), Math.cos(ly)) * 180) / Math.PI;
    const wantLook = Math.abs(ly) > 130 ? 0 : Math.max(-68, Math.min(68, ly));
    bd.look += (wantLook - bd.look) * Math.min(1, dt * 6);
    p[J.headY] = bd.look;
    const g = bd.f!.group;
    g.visible = true;
    g.position.set(x, 0, z);
    g.rotation.y = bd.head;
    poseBones(bd.f!.bones, p, HIPS);
    void u;
  }

  private moveBall(a: Frame, b: Frame, u: number, n: number, dt: number, owner: number) {
    const R = 0.135;
    let x: number, y: number, z: number, mode: string;
    const same = a.fl && a.fl === b.fl;
    if (same) {
      const t = (a.ft + (b.ft - a.ft) * u) / a.fl!.T;
      const q = flightAt(a.fl!, Math.min(1, t));
      [x, z, y] = q;
      mode = `f${a.n - a.ft}`;
      mode = 'flight';
    } else if (a.fl) {
      const t = Math.min(1, (a.ft + u * STEP) / a.fl.T);
      const q = flightAt(a.fl, t);
      const over = Math.max(0, (a.ft + u * STEP - a.fl.T) / STEP);
      const w = over / Math.max(0.01, 1 - Math.min(0.99, (a.fl.T - a.ft) / STEP));
      const k = Math.min(1, w);
      x = q[0] + (b.ball[0] - q[0]) * k; z = q[1] + (b.ball[1] - q[1]) * k; y = q[2] + (b.ball[2] - q[2]) * k;
      mode = 'flight';
    } else {
      x = a.ball[0] + (b.ball[0] - a.ball[0]) * u; z = a.ball[1] + (b.ball[1] - a.ball[1]) * u; y = a.ball[2] + (b.ball[2] - a.ball[2]) * u;
      mode = a.state;
      if (Math.hypot(b.ball[0] - a.ball[0], b.ball[1] - a.ball[1]) > 7) { x = b.ball[0]; z = b.ball[1]; y = b.ball[2]; mode = 'jump'; }
    }
    x -= 52.5; z -= 34;
    if (owner >= 0 && a.state === 'owned' && b.state === 'owned' && a.owner === b.owner) {
      const bd = this.bodies[owner]!;
      const s = Math.sin(bd.head), c = Math.cos(bd.head);
      if (a.hands || b.hands) {
        x = bd.x + s * 0.36; z = bd.z + c * 0.36; y = 1.16;
        mode = 'hands';
      } else {
        // conducción: toque y a por ella
        const ph = ((bd.phase % 1) + 1) % 1;
        const ahead = 0.42 + Math.min(1.0, bd.v * 0.13) * 4 * ph * (1 - ph) * 0.8;
        x = bd.x + s * ahead + c * -0.1; z = bd.z + c * ahead - s * -0.1; y = 0;
        mode = 'foot' + owner;
      }
    }
    if (a.dead === 'throw' && a.taker >= 0 && a.ball[2] > 1.5) {
      const bd = this.bodies[a.taker]!;
      x = bd.x - Math.sin(bd.head) * 0.12; z = bd.z - Math.cos(bd.head) * 0.12; y = 2.02;
      mode = 'throwhold';
    }
    y = Math.max(0, y) + R;
    if (this.snap || mode === 'jump') this.err.set(0, 0, 0);
    else if (mode !== this.bmode) {
      this.err.set(this.bp.x - x, this.bp.y - y, this.bp.z - z);
      if (this.err.length() > 3) this.err.set(0, 0, 0);
    }
    this.bmode = mode;
    this.err.multiplyScalar(Math.exp(-dt * 13));
    const nx = x + this.err.x, ny = Math.max(R, y + this.err.y), nz = z + this.err.z;
    // giro: rueda por el suelo o con efecto en el aire
    const dx = nx - this.bp.x, dz = nz - this.bp.z, d = Math.hypot(dx, dz);
    if (d > 1e-4 && d < 5) this.ballMesh.quaternion.premultiply(new Quaternion().setFromAxisAngle(new Vector3(dz / d, 0, -dx / d), (d / R) * (ny > R + 0.1 ? 0.35 : 1)));
    if (dt > 1e-4 && d < 5) this.bv += (dx / dt - this.bv) * Math.min(1, dt * 5);
    this.bp.set(nx, ny, nz);
    this.ball.position.copy(this.bp);
    this.ballShadow.position.set(nx, 0.014, nz);
    this.ballShadow.scale.setScalar(1 + ny * 0.08);
    (this.ballShadow.material as MeshBasicMaterial).opacity = 0.5 / (1 + ny * 0.25);
    // la red se mueve al entrar
    if (Math.abs(nx) > 53.6 && Math.abs(nx) < 55.5 && Math.abs(nz) < 3.7 && ny < 2.5 && n - this.lastNet > 30) {
      this.lastNet = n;
      this.stadium.nets.shake(nx > 0 ? 1 : 0, 0.75);
    }
  }

  private moveRefs(dt: number, a: Frame) {
    const B = this.bp;
    const line = (tm: 0 | 1) => this.match.absX(tm, this.match.offsideLine(tm)) - 52.5;
    const d0 = this.match.dir(0);
    const lineR = d0 === 1 ? line(0) : line(1), lineL = d0 === 1 ? line(1) : line(0);
    const T: [number, number][] = [
      [Math.max(-44, Math.min(44, B.x * 0.86 - Math.sign(B.x || 1) * 5)), Math.max(-26, Math.min(26, B.z * 0.55 + (B.x > 0 ? 9 : -9)))],
      [Math.max(0, Math.min(52.5, Math.max(lineR, 0))), -34.9],
      [Math.min(0, Math.max(-52.5, Math.min(lineL, 0))), 34.9],
    ];
    this.refs.forEach((b, i) => {
      const [tx, tz] = T[i]!;
      if (this.snap) { b.x = tx; b.z = tz; b.v = 0; }
      const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz);
      const vmax = i ? 6.2 : 5.6;
      const v = d < 0.6 ? 0 : Math.min(vmax, d * 0.8);
      const nv = b.v + Math.max(-4 * dt, Math.min(4 * dt, v - b.v));
      const vx = d > 0.01 ? (dx / d) * nv : 0, vz = d > 0.01 ? (dz / d) * nv : 0;
      this.animate(b, b.x + vx * dt, b.z + vz * dt, vx, vz, dt, -999, null, B.x, B.z, false, a, a, 0, false);
    });
  }

  private moveCamera(dt: number, a: Frame) {
    const c = this.camera, B = this.bp;
    const k = this.snap ? 1 : 1 - Math.exp(-dt * 2.6);
    const asp = c.aspect;
    // el encuadre se abre en formato vertical para ver lo mismo
    const wide = Math.max(1, 1.6 / asp);
    const sun = this.stadium.sun;
    if (this.cam === 'tv') {
      // en pantallas pequeñas la cámara se acerca para que se distinga a los jugadores
      const small = Math.max(0, Math.min(1, (900 - this.canvas.clientWidth) / 500));
      const tx = Math.max(-43, Math.min(43, B.x)), tz = Math.max(-24, Math.min(22, B.z * (0.78 + small * 0.12)));
      // la cámara se adelanta a la jugada y levanta un poco la vista con los balones altos
      const lead = this.snap || dt < 1e-3 ? 0 : Math.max(-9, Math.min(9, this.bv * 0.55));
      this.tgt.x += (Math.max(-43, Math.min(43, tx + lead)) - this.tgt.x) * k;
      this.tgt.z += (tz - this.tgt.z) * k;
      const up = Math.min(5, Math.max(0, B.y - 2) * 0.5);
      this.tgt.y += (0.6 + up - this.tgt.y) * (this.snap ? 1 : 1 - Math.exp(-dt * 4));
      const zw = (a.danger > 0.8 && Math.abs(B.x) > 26 ? 0.8 : 1) + Math.min(0.3, Math.max(0, B.y - 3) * 0.035);
      this.zoom += (zw - this.zoom) * (this.snap ? 1 : 1 - Math.exp(-dt * 1.1));
      c.fov = (20.5 - small * 7.5) * this.zoom * Math.min(1.35, wide);
      c.position.set(this.tgt.x * 0.78, 17.5, 58);
      c.lookAt(this.tgt.x, this.tgt.y, this.tgt.z - 0.5);
    } else if (this.cam === 'behind') {
      const d = this.match.dir(this.opts.me);
      this.tgt.x += (B.x - this.tgt.x) * k;
      this.tgt.z += (B.z * 0.8 - this.tgt.z) * k;
      c.fov = 38 * Math.min(1.3, wide);
      c.position.set(Math.max(-66, Math.min(66, this.tgt.x - d * 19)), 8.2, this.tgt.z * 0.85);
      c.lookAt(this.tgt.x + d * 9, 0.4, this.tgt.z);
    } else if (this.cam === 'goal') {
      // desde detrás de la portería (repeticiones)
      const s = this.tgt.y; // lado guardado en y
      const side = this.snap ? (B.x >= 0 ? 1 : -1) : s || 1;
      this.tgt.y = side;
      this.tgt.x += (B.x - this.tgt.x) * k;
      this.tgt.z += (B.z - this.tgt.z) * k;
      c.fov = 34 * Math.min(1.3, wide);
      c.position.set(side * 60.5, 5.6, 10.5);
      c.lookAt(this.tgt.x * 0.9, 0.9, this.tgt.z * 0.9);
    } else if (this.cam === 'orbit') {
      const o = this.orbit;
      c.fov = 34;
      c.position.set(o.x + Math.sin(o.a) * o.r, o.h, o.z + Math.cos(o.a) * o.r);
      c.lookAt(o.x, 1, o.z);
    } else {
      this.tgt.set(0, 0, 0);
      c.fov = 33 * wide;
      c.position.set(0, 62, 82);
      c.lookAt(0, 0, 4);
    }
    c.updateProjectionMatrix();
    const cx = this.cam === 'full' || this.cam === 'orbit' ? 0 : this.tgt.x * 0.95;
    const w = this.cam === 'full' ? 62 : 46;
    const sc = sun.shadow.camera;
    if (sc.right !== w) { sc.left = -w; sc.right = w; sc.updateProjectionMatrix(); }
    // la sombra se mueve a saltos de un texel para que no tiemble
    const q = 0.5, sx = Math.round(cx / q) * q;
    sun.position.set(sx - 38, 62, 34);
    sun.target.position.set(sx, 0, 0);
  }

  /** Ajusta la calidad al móvil: si va lento, menos resolución y luego sombras simples. */
  measure(ms: number) {
    if (this.opts.quality && this.opts.quality !== 'auto') return;
    if (ms > 200) return;
    if (ms > 27) { this.slow++; this.fast = 0; } else if (ms < 14) this.fast++;
    else this.slow = Math.max(0, this.slow - 0.2);
    if (this.slow > 45) {
      this.slow = 0;
      if (this.pr > 1.3) this.pr = Math.max(1.1, this.pr * 0.78);
      else if (this.shadowsOn) this.setShadows(false);
      else if (this.pr > 0.75) this.pr = 0.75;
      this.resize();
    }
  }
  setShadows(on: boolean) {
    this.shadowsOn = on;
    this.stadium.sun.castShadow = on;
  }

  /** Punto de la pantalla (0..1) donde poner el nombre de un jugador. */
  screenOf(pid: number): [number, number] | null {
    const b = this.bodies[pid];
    if (!b?.f?.group.visible) return null;
    const v = new Vector3(b.x, 2.25, b.z).project(this.camera);
    if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) return null;
    return [(v.x + 1) / 2, (1 - v.y) / 2];
  }

  dispose() {
    for (const b of [...this.bodies, ...this.refs]) b.f?.dispose();
    this.stadium.dispose();
    this.renderer.dispose();
  }
}
export { LAG };
