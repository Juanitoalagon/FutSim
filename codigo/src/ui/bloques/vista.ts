/**
 * El partido en 3D con los muñecos de Bloques. Cumple lo mismo que la vista de chapas (`PitchView`), así que el
 * directo cambia una por otra. Está pensada para el móvil: los jugadores, los entrenadores y los árbitros son UNA sola
 * malla con los huesos en una textura, y la calidad baja sola si el teléfono no llega.
 */
import * as THREE from 'three';
import { flightAt, type Match } from '../../core/engine';
import { gkKitsOf, type Kit } from '../../core/clubs';
import { Rng } from '../../core/rng';
import { type BoardShow, SHOW0 } from '../board';
import { toneOf } from '../face';
import { SKINS } from '../portrait';
import { ESTILOS, RAD, clamp, construir, mix, smooth } from './personajes';
import { ACC, LOCO, NB, NC, PUNTOS, TIENE, VERT, espejo, h32, huesos, wrap } from './esqueleto';
import { REPES } from '../camaras';
import { Cae, ambiente } from './clima3d';
import { type Estadio, L, W, cesped, hacerEstadio, lienzo, porterias } from './estadio';

const STEP = 0.2, K = 8, FILAS = 32;
const FONT = "'Barlow Condensed','Arial Narrow',system-ui,sans-serif";
const lum = (h: string) => [1, 3, 5].reduce((q, i, k) => q + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k]!, 0);
const dist = (a: string, b: string) => Math.hypot(...[1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)));
const PELO = { light: ['#2a1f1a', '#463325', '#6e4c31', '#a98252', '#38291f'], mid: ['#1d1715', '#2a1f1a', '#38291f'], dark: ['#15100e', '#1d1715'] };
const PEINADO = { light: ['corto', 'tupe', 'corto', 'rapado', 'mono', 'rizos', 'tupe'], mid: ['corto', 'rapado', 'rizos', 'cresta', 'tupe', 'afro'], dark: ['rapado', 'rapado', 'afro', 'cresta', 'rizos', 'corto'] };
const kitDe = (k: Kit) => ({ a: k.shirt, b: k.shirt2, c: k.shorts, d: k.socks, n: '#fff', pat: ({ stripes: 'rayas', hoops: 'aros', halves: 'mitad', sash: 'banda' } as Record<string, string>)[k.pattern] ?? 'liso', bota: '#17181c' });

type Fl = NonNullable<Match['flight']>;
interface Frame { n: number; px: Float32Array; on: Uint8Array; ball: number[]; state: string; owner: number; fl: Fl | null; ft: number; dead: string | null; poss: 0 | 1; off: number }
interface Acto { pid: number; k: string; n: number; mir: boolean; yaw: number | null; baja?: number; dx?: number; dy?: number; d?: number; corta?: boolean }
interface Muneco { x: number; z: number; v: number; yaw: number; fase: number; acc: Acto | null; from: Float32Array; bl: number; bT: number; cur: Float32Array; mira: number; seen: boolean; mano: number; atras?: boolean; gu?: number; top: number; mx: number; my: number; mz: number }
interface Tablas { lee(t: number, o: Float32Array): void; suma(t: number, w: number, o: Float32Array): void; dur: number; imp: number; tira?: number; suelo?: number }
const ACCS = ACC as unknown as Record<string, Tablas>, LOC = LOCO as unknown as Record<string, Tablas>;
const EJE = new THREE.Vector3();

/** Líneas y zonas pintadas sobre el césped (pases, desmarques, fuera de juego): los jugadores las tapan, como debe ser. */
class Suelo {
  readonly malla: THREE.Mesh;
  private p: Float32Array; private c: Float32Array; private k = 0;
  constructor(private max = 520) {
    this.p = new Float32Array(max * 12); this.c = new Float32Array(max * 16);
    const g = new THREE.BufferGeometry(), ix = new Uint16Array(max * 6);
    for (let i = 0; i < max; i++) ix.set([0, 1, 2, 0, 2, 3].map((q) => q + i * 4), i * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    this.malla = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 2;
  }
  private col = new THREE.Color();
  empieza() { this.k = 0; }
  quad(q: number[], col: string, al: number) {
    if (this.k >= this.max) return;
    const o = this.k * 12, u = this.k * 16, C = this.col.set(col);
    for (let i = 0; i < 4; i++) { this.p[o + i * 3] = q[i * 2]! - L / 2; this.p[o + i * 3 + 1] = 0.05; this.p[o + i * 3 + 2] = q[i * 2 + 1]! - W / 2; this.c.set([C.r, C.g, C.b, al], u + i * 4); }
    this.k++;
  }
  linea(x0: number, y0: number, x1: number, y1: number, w: number, col: string, al: number, raya = 0, hueco = 0) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 0.05) return;
    const ux = dx / d, uy = dy / d, nx = (-uy * w) / 2, ny = (ux * w) / 2, paso = raya ? raya + hueco : d;
    for (let s = 0; s < d; s += paso) { const e = Math.min(d, s + (raya || d)), ax = x0 + ux * s, ay = y0 + uy * s, bx = x0 + ux * e, by = y0 + uy * e; this.quad([ax + nx, ay + ny, bx + nx, by + ny, bx - nx, by - ny, ax - nx, ay - ny], col, al); }
  }
  aro(x: number, y: number, r: number, w: number, col: string, al: number, n = 20) {
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, r1 = r + w; this.quad([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, x + Math.cos(b) * r1, y + Math.sin(b) * r1, x + Math.cos(a) * r1, y + Math.sin(a) * r1], col, al); }
  }
  flecha(x: number, y: number, ax: number, ay: number, t: number, col: string, al: number) { this.quad([x + ax * t, y + ay * t, x - ay * t * 0.6, y + ax * t * 0.6, x, y, x + ay * t * 0.6, y - ax * t * 0.6], col, al); }
  acaba() { const g = this.malla.geometry; g.setDrawRange(0, this.k * 6); g.attributes.position!.needsUpdate = true; g.attributes.color!.needsUpdate = true; }
}

export interface OpVista { me: 0 | 1; night: boolean; aforo: number; onFail?: () => void }
export class VistaBloques {
  cam: string = 'top';
  /** Muñecos y porterías a escala real, o más grandes de lo normal para que se vean mejor. */
  grande = false;
  readonly repes = REPES;
  labels = true;
  show: BoardShow = SHOW0;
  owner = -1;
  private match: Match;
  private R: THREE.WebGLRenderer;
  private sc = new THREE.Scene();
  private camara = new THREE.PerspectiveCamera(30, 1, 3, 420);
  private tex: THREE.DataTexture;
  private mat: THREE.Material; private matS: THREE.MeshBasicMaterial; private matD: THREE.Material;
  private malla: THREE.Mesh | null = null; private som: THREE.Mesh | null = null; private dor: THREE.Mesh | null = null;
  private atlas = document.createElement('canvas'); private atlasT: THREE.CanvasTexture;
  private cache = new Map<string, THREE.BufferGeometry>();
  private kits: Kit[];
  private est: Estadio; private red: (i: number, x: number) => void;
  private suelo = new Suelo();
  private porte: THREE.Group; private cae: Cae | null = null; private mira = new THREE.Vector3(); private rumbo = 0; private fondo = -1; private camV = '';
  private libre = { az: 0.6, el: 32, d: 58 }; private dedos = new Map<number, [number, number]>();
  /** Si se acaba de arrastrar, el toque no cuenta como pausa. */
  movido = false;
  private bola: THREE.Mesh; private somB: THREE.Mesh; private bandera: THREE.Mesh[] = []; private tarjeta: THREE.Mesh;
  private rot: HTMLCanvasElement; private rg: CanvasRenderingContext2D;
  private J: Muneco[] = [];
  private refs = [{ x: 44, y: 40 }, { x: 72, y: -1.4 }, { x: 33, y: 69.4 }, { x: L / 2 - 12, y: -2.2 }, { x: L / 2 + 12, y: -2.2 }].map((r) => ({ ...r, st: this.nuevo() }));
  private fila = new Map<number, number>(); private key = ''; private nRef = 0;
  private frames: Frame[] = []; private actos: Acto[] = []; private lastT: number[] = [];
  private salen: { k: number; x: number; z: number; t: number }[] = [];
  private tag: { k: number; text: string; n: number } | null = null;
  private aviso: { k: 'amarilla' | 'roja' | 'fuera'; n: number; x: number } | null = null; private evN = 0;
  private pal = new Float32Array(NC);
  private bx = L / 2; private by = W / 2; private bz = 0; private ez = 0; private err = [0, 0]; private mode = '';
  private cx = L / 2; private cy = W / 2; private zoom = 1; private snap = true; private net = [-99, -99]; private time = 0;
  private w = 640; private h = 360; private E = 1.7; private oculto = '';
  private offs: { x: number; pid: number; until: number; fl: Fl } | null = null; private offA = 0; private backA = [0, 0];
  private runA: number[] = [];
  /** 0 alta … 3 ahorro. Se recuerda en el móvil. */
  calidad = 0; private lento = 0; private cuenta = 0;
  private dead = false;

  constructor(readonly canvas: HTMLCanvasElement, match: Match, private op: OpVista) {
    this.match = match;
    const [H, A] = match.teams, [gh, ga] = gkKitsOf(H.kit, A.kit), n = op.night;
    this.kits = [H.kit, A.kit, gh, ga];
    try { this.calidad = clamp(Number(localStorage.getItem('fm.q3d') ?? 0) || 0, 0, 3); } catch { /* sin almacenamiento */ }
    const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' }));
    const cl = match.clima, am = ambiente(cl, n); R.setClearColor(am.cielo);
    canvas.addEventListener('webglcontextlost', this.perdido);
    const sc = this.sc;
    sc.add(new THREE.HemisphereLight(n ? '#dfe9ff' : '#eef6ff', n ? '#3e4c3c' : '#66734f', (n ? 1.75 : 1.95) * am.luz));
    const sol = new THREE.DirectionalLight(n ? '#f1f5ff' : '#fff1d6', (n ? 1.9 : 2.4) * (n ? (1 + am.sol) / 2 : am.sol)); sol.position.set(-0.55, 1, 0.5); sc.add(sol);
    /* estadio */
    const det = this.calidad < 3 ? 1 : 0;
    this.est = hacerEstadio({ aforo: op.aforo, casa: [H.kit.shirt, H.kit.shirt2], fuera: [A.kit.shirt, A.kit.shirt2], noche: n, lleno: this.calidad < 2 ? 0.9 : 0.45, detalle: det, nieve: cl === 'nieve', marcador: 'FUTSIM' });
    const P = porterias(); this.red = P.red; this.porte = P.grupo;
    const fuera = new THREE.Mesh(new THREE.PlaneGeometry(420, 380), new THREE.MeshBasicMaterial({ color: cl === 'nieve' ? (n ? '#59646c' : '#dde4e7') : n ? '#161c20' : '#737d74' })); fuera.rotation.x = -Math.PI / 2; fuera.position.y = -0.12;
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(L + 30, W + 30), new THREE.MeshBasicMaterial({ color: cl === 'nieve' ? (n ? '#76828a' : '#e6ecee') : cl === 'lluvia' || cl === 'diluvio' ? (n ? '#20272b' : '#67706e') : n ? '#2a3237' : '#87908c' })); pista.rotation.x = -Math.PI / 2; pista.position.y = -0.05;
    const cs = cesped(det, n, cl); (cs.material as THREE.MeshBasicMaterial).color.multiply(new THREE.Color(am.suelo));
    if (am.niebla) sc.fog = new THREE.Fog(am.cielo, 60, 300);
    if (cl !== 'sol' && cl !== 'nubes') { this.cae = new Cae(cl, n, this.calidad); sc.add(this.cae.grupo); }
    sc.add(fuera, pista, cs, this.est.grupo, P.grupo, this.suelo.malla);
    /* muñecos */
    this.tex = new THREE.DataTexture(new Float32Array(48 * FILAS * 4), 48, FILAS, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this.atlas.width = 1024; this.atlas.height = 512; this.atlasT = new THREE.CanvasTexture(this.atlas); this.atlasT.colorSpace = THREE.SRGBColorSpace; this.atlasT.anisotropy = 4;
    this.mat = this.mete(new THREE.MeshLambertMaterial(), 'cuerpo');
    this.matD = this.mete(new THREE.MeshLambertMaterial({ map: this.atlasT, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2 }), 'dorsal');
    this.matS = this.mete(new THREE.MeshBasicMaterial({ color: '#08160a', transparent: true, opacity: n ? 0.26 : 0.36 * am.sombra, depthWrite: false, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp }), 'sombra') as THREE.MeshBasicMaterial;
    /* balón, banderines y tarjeta */
    this.bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 3), new THREE.MeshLambertMaterial({ map: cuero(cl === 'nieve') }));
    this.somB = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: '#08160a', transparent: true, opacity: 0.42, depthWrite: false })); this.somB.rotation.x = -Math.PI / 2; this.somB.renderOrder = 3;
    sc.add(this.bola, this.somB);
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group(), palo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5), new THREE.MeshLambertMaterial({ color: '#20262b' })), tela = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshLambertMaterial({ color: i ? '#ff6a2a' : '#ffe23c', side: THREE.DoubleSide }));
      palo.position.y = 0.4; tela.position.set(0.25, 0.62, 0); g.add(palo, tela); sc.add(g); this.bandera.push(g as unknown as THREE.Mesh);
    }
    this.tarjeta = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshBasicMaterial({ color: '#ffd400', side: THREE.DoubleSide })); this.tarjeta.visible = false; sc.add(this.tarjeta);
    /* rótulos: un lienzo por encima, con letra nítida */
    this.rot = document.createElement('canvas'); this.rot.className = 'rot3d'; this.rot.setAttribute('aria-hidden', 'true'); canvas.parentElement?.insertBefore(this.rot, canvas.nextSibling); this.rg = this.rot.getContext('2d')!;
    try { Object.assign(this.libre, JSON.parse(localStorage.getItem('fm.libre') ?? '{}')); } catch { /* sin almacenamiento */ }
    canvas.addEventListener('pointerdown', this.pulsa); canvas.addEventListener('pointermove', this.mueve); canvas.addEventListener('pointerup', this.suelta); canvas.addEventListener('pointercancel', this.suelta); canvas.addEventListener('wheel', this.rueda, { passive: false });
    this.reset(match); this.resize();
  }
  /* cámara libre: un dedo gira, dos acercan */
  private pulsa = (e: PointerEvent) => { this.movido = false; if (this.cam === 'toplibre') { this.dedos.set(e.pointerId, [e.clientX, e.clientY]); try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ya no está */ } } };
  private mueve = (e: PointerEvent) => {
    const p = this.dedos.get(e.pointerId); if (!p || this.cam !== 'toplibre') return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1], F = this.libre; if (!this.movido && Math.hypot(dx, dy) < 6) return;
    this.movido = true;
    if (this.dedos.size > 1) { const o = [...this.dedos].find(([k]) => k !== e.pointerId)![1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); this.acerca(a / Math.max(20, b)); } else { F.az = wrap(F.az - dx * 0.008); F.el = clamp(F.el + dy * 0.28, 4, 88); }
    this.dedos.set(e.pointerId, [e.clientX, e.clientY]);
  };
  private suelta = (e: PointerEvent) => { if (this.dedos.delete(e.pointerId) && this.movido) try { localStorage.setItem('fm.libre', JSON.stringify(this.libre)); } catch { /* sin almacenamiento */ } };
  private rueda = (e: WheelEvent) => { if (this.cam !== 'toplibre') return; e.preventDefault(); this.acerca(Math.exp(e.deltaY * 0.001)); };
  private acerca(k: number) { this.libre.d = clamp(this.libre.d * k, 9, 170); }
  private perdido = (e: Event) => { e.preventDefault(); this.dead = true; this.op.onFail?.(); };
  private mete<T extends THREE.Material>(m: T, tipo: 'cuerpo' | 'dorsal' | 'sombra'): T {
    m.onBeforeCompile = (s) => {
      s.uniforms.tH = { value: this.tex };
      s.vertexShader = VERT + s.vertexShader
        .replace('#include <beginnormal_vertex>', 'lee(); vT=tinte*tinte; vec3 objectNormal=vec3(dot(hA.xyz,normal),dot(hB.xyz,normal),dot(hC.xyz,normal));')
        .replace('#include <begin_vertex>', `${tipo === 'sombra' ? 'lee(); ' : ''}vec3 transformed=vec3(dot(hA.xyz,position)+hA.w,dot(hB.xyz,position)+hB.w,dot(hC.xyz,position)+hC.w);${tipo === 'sombra' ? ' transformed=vec3(transformed.x+transformed.y*.55,.03,transformed.z-transformed.y*.5);' : ''}`);
      if (tipo === 'cuerpo') s.fragmentShader = 'varying vec3 vT;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vT;');
      if (tipo === 'dorsal') s.vertexShader = s.vertexShader.replace('attribute vec3 tinte;', '').replace('vT=tinte*tinte;', 'vT=vec3(1.);');
    };
    m.customProgramCacheKey = () => `blq-${tipo}`;
    return m;
  }
  private nuevo(): Muneco { return { x: 0, z: 0, v: 0, yaw: 0, fase: Math.random(), acc: null, from: new Float32Array(NC), bl: 1, bT: 0.12, cur: new Float32Array(NC), mira: 0, seen: false, mano: 0, top: 2.6, mx: 0, my: 0, mz: 0 }; }
  get lastN() { return this.frames[this.frames.length - 1]!.n; }
  get firstN() { return this.frames[0]!.n; }
  snapCamera() { this.snap = true; }
  dispose() {
    const c = this.canvas; c.removeEventListener('webglcontextlost', this.perdido); c.removeEventListener('pointerdown', this.pulsa); c.removeEventListener('pointermove', this.mueve); c.removeEventListener('pointerup', this.suelta); c.removeEventListener('pointercancel', this.suelta); c.removeEventListener('wheel', this.rueda); this.rot.remove();
    this.sc.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const q of [m.material].flat()) if (q) { (q as THREE.MeshBasicMaterial).map?.dispose(); (q as THREE.Material).dispose(); } });
    for (const g of this.cache.values()) g.dispose();
    this.tex.dispose(); this.R.dispose(); this.R.forceContextLoss();
  }
  resize() {
    const w = this.canvas.clientWidth || 640, h = this.canvas.clientHeight || 360, d = window.devicePixelRatio || 1; this.w = w; this.h = h;
    this.R.setPixelRatio(Math.min([2, 1.6, 1.25, 1][this.calidad]!, d)); this.R.setSize(w, h, false);
    this.camara.aspect = w / h; this.snap = true;
    const k = Math.min(2.5, d); this.rot.width = Math.round(w * k); this.rot.height = Math.round(h * k); this.rg.setTransform(k, 0, 0, k, 0, 0);
  }

  reset(m: Match) {
    this.match = m; this.frames = []; this.actos = []; this.salen = []; this.mode = ''; this.err = [0, 0]; this.net = [-99, -99]; this.offs = null; this.tag = null; this.aviso = null;
    this.lastT = m.P.map((p) => p.animT); this.evN = m.events.length;
    while (this.J.length < m.P.length) this.J.push(this.nuevo());
    for (const j of this.J) { j.seen = false; j.acc = null; j.bl = 1; }
    this.push(); this.snap = true;
  }
  /** Lo llama el juego en cada paso del motor (5 por segundo). */
  push() {
    const m = this.match, N = m.P.length, px = new Float32Array(N * K), on = new Uint8Array(N), f = m.ball === 'flight' ? m.flight : null, n = m.stepN;
    while (this.J.length < N) this.J.push(this.nuevo());
    for (const p of m.P) {
      px.set([p.x, p.y, p.fx, p.fy, p.anim === 'celebrate' ? 1 : 0, p.run > 0 && m.ball !== 'dead' && p.team === m.possTeam ? 1 : 0, p.runX, p.runY], p.i * K); on[p.i] = p.on ? 1 : 0;
      if (p.anim && p.on && p.animT > (this.lastT[p.i] ?? 0) + 1e-6 && p.anim !== 'run') this.acto(p, f, n);
      this.lastT[p.i] = p.anim ? p.animT : 0;
    }
    for (; this.evN < m.events.length; this.evN++) { const e = m.events[this.evN]!; if (e.kind === 'yellow' || e.kind === 'red') this.aviso = { k: e.kind === 'red' ? 'roja' : 'amarilla', n: n + 3, x: m.bx }; else if (e.kind === 'offside') this.aviso = { k: 'fuera', n, x: m.bx }; }
    if (m.flash && m.flash.n === n) this.tag = { k: m.flash.pid, text: m.flash.text, n };
    // recibe un pase: gesto de control
    const pr = this.frames[this.frames.length - 1];
    if (pr && pr.state === 'flight' && m.ball === 'owned' && pr.fl && ['pass', 'through', 'throw', 'long'].includes(pr.fl.kind) && m.P[m.owner]!.pos !== 'GK') this.mas({ pid: m.owner, k: 'control', n: n - 0.3, mir: h32(m.owner, n) < 0.35, yaw: null });
    this.frames.push({ n, px, on, ball: [m.bx, m.by, m.bz], state: m.ball, owner: m.owner, fl: f, ft: f ? f.t : 0, dead: m.ball === 'dead' && m.dead ? m.dead.kind : null, poss: m.possTeam, off: m.absX(m.possTeam, m.offsideLine(m.possTeam)) });
    if (this.frames.length > 40) this.frames.shift();
    if (this.actos.length > 60) this.actos = this.actos.filter((a) => a.n > n - 40);
  }
  private mas(a: Acto) {
    const FAM: Record<string, number> = { cabezazo: 1, porAlto: 1, parada: 2, blocar: 2 };
    if (FAM[a.k] && this.actos.some((b) => b.pid === a.pid && FAM[b.k] === FAM[a.k] && Math.abs(b.n - a.n) < 5)) return;
    if (a.k === 'caida' && a.corta && this.actos.some((b) => b.pid === a.pid && b.k === 'entrada' && a.n - b.n < 3)) return;
    this.actos.push(a);
  }
  private acto(p: Match['P'][number], f: Fl | null, n: number) {
    const mio = !!f && f.from === p.i, t0 = mio ? n - f.t / STEP : n, a: Acto = { pid: p.i, n: t0, mir: p.info.foot === 'I' ? h32(p.i, n) > 0.2 : h32(p.i, n) < 0.2, yaw: null, baja: 0, k: 'pinchar' };
    if (mio) a.yaw = Math.atan2(f.ex - f.sx, f.ey - f.sy);
    switch (p.anim) {
      case 'kick': if (mio) a.k = f.head || f.kind === 'header' ? 'cabezazo' : f.kind === 'pass' ? 'pase' : 'chut'; else a.yaw = Math.atan2(p.fx, p.fy); break;
      case 'head': a.k = 'cabezazo'; if (!mio && f) { a.n = n + (f.T - f.t) / STEP; a.yaw = Math.atan2(f.sx - f.ex, f.sy - f.ey); } break;
      case 'slide': a.k = 'entrada'; a.yaw = Math.atan2(this.match.bx - p.x, this.match.by - p.y); if (f && f.kind === 'shot') a.n = n + 1; break;
      case 'throw': a.k = 'saque'; break;
      case 'celebrate': return;
      case 'fall': a.k = 'caida'; a.corta = p.animT <= 0.81; break;
      case 'dive': case 'catch': {
        const dx = f?.gx !== undefined ? f.gx - p.x : 0, dy = f?.gy !== undefined ? f.gy - p.y : 0, d = Math.hypot(dx, dy), alto = !!f && f.kind !== 'shot';
        a.n = f ? n + (f.T - f.t) / STEP : n + 1; a.yaw = f ? Math.atan2(f.sx - p.x, f.sy - p.y) : null; a.k = p.anim === 'catch' ? (alto ? 'porAlto' : 'blocar') : d < 0.7 ? 'blocar' : 'parada';
        if (a.k === 'parada') { const Y = a.yaw!, izq = dx * Math.cos(Y) - dy * Math.sin(Y); a.mir = izq < 0; a.baja = f ? clamp(1 - (f.ez - 0.2) / 1.2) : 0.5; a.dx = dx / d; a.dy = dy / d; a.d = d; }
      }
    }
    this.mas(a);
  }

  /* ---------------- malla única con todos los que se ven ---------------- */
  private cuerpoDe(k: number): THREE.BufferGeometry {
    const p = this.match.P[k]!, key = `${p.info.id}|${p.team}`, c = this.cache.get(key); if (c) return c;
    const id = p.info.id, seed = p.info.face ?? id, gk = p.pos === 'GK' || p.info.positions[0] === 'GK', tono = toneOf(seed, p.info.nat ?? 'ES'), S = SKINS[tono], pel = PELO[tono], pei = PEINADO[tono];
    const g = construir(ESTILOS.bloques, 'futbol', { ...kitDe(this.kits[(gk ? 2 : 0) + p.team]!), bota: ['#17181c', '#f4f4f2', '#ff5a1f', '#c8f03c', '#3aa0ff'][Math.floor(h32(id, 6) * 5)] }, { piel: S[Math.floor(new Rng(seed * 104729 + 7).next() * S.length)], pelo: pel[Math.floor(h32(id, 3) * pel.length)], peinado: pei[Math.floor(h32(id, 4) * pei.length)], barba: h32(id, 5) < 0.28 }, { ligero: true, portero: gk }).geo as THREE.BufferGeometry;
    this.cache.set(key, g); return g;
  }
  private extra(i: number): THREE.BufferGeometry {
    const key = `x${i}`, c = this.cache.get(key); if (c) return c;
    const m = this.match;
    let g: THREE.BufferGeometry;
    if (i < 3) { // árbitros: el color que menos se confunda con los dos equipos
      const col = ['#f5df3a', '#17181c', '#e8484f', '#39c5e0', '#8ee04a'].map((q) => [q, Math.min(...this.kits.map((k) => dist(q, k.shirt)))] as const).sort((a, b) => b[1] - a[1])[0]![0], osc = lum(col) < 60;
      g = construir(ESTILOS.bloques, 'futbol', { a: col, b: osc ? '#f5df3a' : '#17181c', c: '#17181c', d: '#17181c', n: '#fff', pat: 'liso' }, { piel: SKINS[(['light', 'mid', 'light'] as const)[i]!][i], pelo: ['#1d1715', '#2a1f1a', '#6e4c31'][i], peinado: ['corto', 'rapado', 'corto'][i] }, { ligero: true }).geo;
    } else { // entrenadores en chándal
      const k = m.teams[i - 3]!.kit, a = lum(k.shirt) > 215 ? '#2b3440' : k.shirt;
      g = construir(ESTILOS.bloques, 'f1', { a, b: k.shirt2, c: '#20262b', d: '#20262b', n: '#fff', pat: 'liso', mano: SKINS.light[i - 3] }, { piel: SKINS.light[i - 3], pelo: i === 3 ? '#4b4744' : '#38291f', peinado: i === 3 ? 'rapado' : 'corto', barba: i === 3 }, { ligero: true }).geo;
    }
    this.cache.set(key, g); return g;
  }
  private plantel(ids: number[]) {
    const key = ids.join(); if (key === this.key) return; this.key = key; this.fila = new Map(ids.map((k, i) => [k, i]));
    const G = [...ids.map((k) => this.cuerpoDe(k)), ...[0, 1, 2, 3, 4].map((i) => this.extra(i))];
    const nv = G.reduce((s, g) => s + g.attributes.position!.count, 0), ni = G.reduce((s, g) => s + g.index!.count, 0), P = new Float32Array(nv * 3), Nn = new Int8Array(nv * 3), Cc = new Uint8Array(nv * 3), H = new Float32Array(nv), I = new Uint32Array(ni), lim = [...Array(NB).keys(), 3, 3, -1];
    let v = 0, q = 0;
    G.forEach((g, r) => {
      const a = g.attributes as Record<string, THREE.BufferAttribute>, p = a.position!.array, n = a.normal!.array, c = a.color!.array, s = a.skinIndex!.array, k = p.length / 3;
      for (let i = 0; i < k; i++) { const b = lim[s[i * 4]!]!; H[v + i] = r * NB + Math.max(0, b); for (let j = 0; j < 3; j++) { P[(v + i) * 3 + j] = b < 0 ? 0 : p[i * 3 + j]!; Nn[(v + i) * 3 + j] = Math.round(n[i * 3 + j]! * 127); Cc[(v + i) * 3 + j] = Math.round(Math.sqrt(c[i * 3 + j]!) * 255); } }
      const ix = g.index!.array; for (let i = 0; i < ix.length; i++) I[q++] = ix[i]! + v; v += k;
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3, true)); g.setAttribute('tinte', new THREE.BufferAttribute(Cc, 3, true)); g.setAttribute('hueso', new THREE.BufferAttribute(H, 1)); g.setIndex(new THREE.BufferAttribute(I, 1));
    /* el dorsal y el nombre, en la espalda */
    const d = new THREE.BufferGeometry(), n = ids.length, X = 0.172, y0 = 0.625, y1 = 0.962, z = -0.1235, dp = new Float32Array(n * 12), dn = new Float32Array(n * 12), du = new Float32Array(n * 8), dh = new Float32Array(n * 4), di: number[] = [];
    for (let i = 0; i < n; i++) { dp.set([X, y0, z, -X, y0, z, -X, y1, z, X, y1, z], i * 12); for (let j = 0; j < 4; j++) { dn[(i * 4 + j) * 3 + 2] = -1; dh[i * 4 + j] = i * NB + 2; } const u = (i % 8) / 8, w = 1 - ((i >> 3) + 1) / 4; du.set([u, w, u + 1 / 8, w, u + 1 / 8, w + 1 / 4, u, w + 1 / 4], i * 8); di.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    d.setAttribute('position', new THREE.BufferAttribute(dp, 3)); d.setAttribute('normal', new THREE.BufferAttribute(dn, 3)); d.setAttribute('uv', new THREE.BufferAttribute(du, 2)); d.setAttribute('hueso', new THREE.BufferAttribute(dh, 1)); d.setIndex(di);
    if (this.malla) { this.malla.geometry.dispose(); this.dor!.geometry.dispose(); this.malla.geometry = this.som!.geometry = g; this.dor!.geometry = d; } else {
      this.som = new THREE.Mesh(g, this.matS); this.malla = new THREE.Mesh(g, this.mat); this.dor = new THREE.Mesh(d, this.matD);
      for (const q2 of [this.som, this.malla, this.dor]) q2.frustumCulled = false; this.som.renderOrder = 1; this.dor.renderOrder = 4; this.sc.add(this.som, this.malla, this.dor);
    }
    this.nRef = n; this.numeros(ids);
  }
  private numeros(ids: number[]) {
    const x = this.atlas.getContext('2d')!; x.clearRect(0, 0, 1024, 512); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    ids.forEach((k, i) => {
      const p = this.match.P[k]!, gk = p.pos === 'GK' || p.info.positions[0] === 'GK', kit = this.kits[(gk ? 2 : 0) + p.team]!, liso = gk || kit.pattern === 'solid' || dist(kit.shirt, kit.shirt2) < 90;
      const l = liso ? lum(kit.shirt) : (lum(kit.shirt) + lum(kit.shirt2)) / 2, ink = liso && dist(kit.shirt, kit.shirt2) > 130 ? kit.shirt2 : l > 135 ? '#10181d' : '#ffffff', bor = lum(ink) > 130 ? 'rgba(10,16,20,0.9)' : 'rgba(255,255,255,0.95)', X = (i % 8) * 128 + 64, Y = (i >> 3) * 128;
      x.fillStyle = ink; x.strokeStyle = bor; const put = (t: string, f: string, y: number, w: number, max: number) => { x.font = f; x.lineWidth = w; if (w) x.strokeText(t, X, y, max); x.fillText(t, X, y, max); };
      put(String(p.info.shirt || ''), `700 116px ${FONT}`, Y + 78, liso ? 4 : 15, 118);
      put(p.info.short.replace(/^\S\.\s*/, '').toUpperCase(), `700 23px ${FONT}`, Y + 13, liso ? 0 : 6, 116);
    });
    this.atlasT.needsUpdate = true;
  }

  /** Dibuja el instante `n` (en pasos del motor). `dt`: tiempo de juego; `real`: tiempo de reloj. */
  render(n: number, dt: number, real = dt) {
    if (this.dead) return;
    this.mide(real);
    const FR = this.frames; this.time += real;
    const pie = this.pie(), cam = this.cam === 'orbit' ? 'orbit' : this.cam === 'topzoom' ? 'cerca' : this.cam === 'topfull' ? 'lejos' : 'media';
    // el muñeco mide 1,55: a escala real, un jugador de 1,82
    this.E = !this.grande ? (cam === 'lejos' ? 1.45 : 1.176) : pie ? { cerca: 1.6, media: 2.05, lejos: 2.6, orbit: 1.6 }[cam] : { cerca: 1.55, media: 1.72, lejos: 2.2, orbit: 1.6 }[cam]; this.porte.scale.y = this.grande ? 1.27 : 1;
    let i = FR.length - 1; while (i > 0 && FR[i]!.n > n) i--;
    const a = FR[i]!, b = FR[Math.min(FR.length - 1, i + 1)]!, u = b.n > a.n ? clamp((n - a.n) / (b.n - a.n)) : 0, p0 = FR[Math.max(0, i - 1)]!.px, p3 = FR[Math.min(FR.length - 1, i + 2)]!.px, on = u < 0.5 ? a.on : b.on, m = this.match;
    const cr = (o: number) => { const q0 = p0[o] ?? a.px[o]!, q1 = a.px[o]!, q2 = b.px[o]!, q3 = p3[o] ?? q2; if (Math.abs(q2 - q1) > 4) return u < 0.5 ? q1 : q2; return q1 + 0.5 * u * (q2 - q0 + u * (2 * q0 - 5 * q1 + 4 * q2 - q3 + u * (3 * (q1 - q2) + q3 - q0))); };
    /* quién se ve: los que juegan y los que se están yendo al banquillo */
    const ids: number[] = [];
    for (let k = 0; k < on.length; k++) if (on[k]) ids.push(k); else if (this.J[k]!.seen && !this.snap && !this.salen.some((s) => s.k === k) && this.fila.has(k)) this.salen.push({ k, x: this.J[k]!.x, z: this.J[k]!.z, t: 0 });
    this.salen = this.salen.filter((s) => { s.t += dt; return !on[s.k] && s.t < 9 && s.z > -3; }).slice(-4);
    const fuera = new Map(this.salen.map((s) => [s.k, s])); ids.push(...fuera.keys()); ids.sort((x, y) => x - y);
    this.plantel(ids.slice(0, FILAS - 5)); this.owner = a.state === 'owned' ? a.owner : -1;
    const out = this.tex.image.data as unknown as Float32Array, S0 = this.E;
    for (const [k, fila] of this.fila) {
      const j = this.J[k]!, o = k * K, p = m.P[k]!, s = fuera.get(k); let x: number, y: number, mira: number;
      if (s) { const dx = L / 2 + (p.team ? 9 : -9) - s.x, dy = -4 - s.z, d = Math.hypot(dx, dy) || 1, v = Math.min(3.2, s.t * 3) * dt; s.x += (dx / d) * v; s.z += (dy / d) * v; x = s.x; y = s.z; mira = Math.atan2(dx, dy); } else { x = cr(o); y = cr(o + 1); mira = Math.atan2(cr(o + 2), cr(o + 3)); }
      let vx = 0, vy = 0;
      if (dt > 1e-4 && j.seen) { vx = (x - j.x) / dt; vy = (y - j.z) / dt; const v = Math.hypot(vx, vy); if (v < 14) j.v += (v - j.v) * Math.min(1, dt * 9); } else if (!j.seen) j.v = 0;
      j.x = x; j.z = y; const S = S0 * clamp((p.info.height || 180) / 182, 0.9, 1.12);
      this.anima(j, k, n, dt, vx, vy, mira, !s && (a.px[o + 4] ?? 0) > 0, p, a); j.seen = !s || j.seen;
      let ox = 0, oy = 0; const ac = j.acc; if (ac && ACCS[ac.k]!.tira) { const w = Math.min(1, Math.abs(j.cur[27]!) / 80), d = clamp((ac.d ?? 2) - S, 0.3, 2.4) * w; ox = ac.dx! * d; oy = ac.dy! * d; }
      huesos(j.cur, x + ox - L / 2, y + oy - W / 2, j.yaw, S, 0.88 * (S / S0) ** -0.7, ac && ACCS[ac.k]!.suelo, out, fila * 192);
      j.top = PUNTOS.cabeza;
      if (k === this.owner) { j.mx = (PUNTOS.manoL[0]! + PUNTOS.manoR[0]!) / 2; j.my = (PUNTOS.manoL[1]! + PUNTOS.manoR[1]!) / 2; j.mz = (PUNTOS.manoL[2]! + PUNTOS.manoR[2]!) / 2; }
    }
    for (let k = 0; k < on.length; k++) if (!this.fila.has(k)) this.J[k]!.seen = false;
    this.balon(a, b, u, n, dt); this.oficiales(dt, out, n); this.tex.needsUpdate = true; this.enfoca(real, a, pie, cam);
    for (const d of [0, 1]) { const q = n - this.net[d]!; this.red(d, q >= 0 && q < 14 ? 1 + Math.sin(q * 2.2) * Math.exp(-q * 0.28) * 0.3 : 1); }
    this.pinta(a, n, real, dt, cam);
    const eb = this.grande ? this.E / 1.6 : cam === 'lejos' ? 0.85 : 0.62, kz = this.kz; this.bola.scale.setScalar(eb); this.somB.scale.setScalar(eb);
    this.bola.position.set(this.bx - L / 2, 0.27 * eb + this.bz * kz, this.by - W / 2); this.somB.position.set(this.bx - L / 2 + this.bz * 0.6, 0.06, this.by - W / 2 - this.bz * 0.55);
    this.som!.visible = this.calidad < 3;
    const gol = FR[FR.length - 1]!, fiesta = [0, 1].some((d) => n - this.net[d]! >= 0 && n - this.net[d]! < 60) || (!!gol && ids.some((k) => (a.px[k * K + 4] ?? 0) > 0)) ? 1 : 0;
    this.est.mueve(this.time, fiesta);
    this.est.marca(`${m.teams[0].short}|${m.score[0]}–${m.score[1]}|${m.teams[1].short}|${m.minute()}`);
    this.R.render(this.sc, this.camara); this.rotulos(a, n, cam); this.snap = false;
  }
  private pie() { return this.cam === 'topup' || (this.cam in BASE && this.h > this.w * 1.15); }
  private get kz() { return this.grande ? 1.25 : 1; }
  /** Si no llega a unas 32 imágenes por segundo de forma sostenida, baja un punto la calidad (y lo recuerda). */
  private mide(real: number) {
    if (real <= 0 || real >= 0.1 || document.hidden) return;
    this.cuenta++; this.lento += (real - this.lento) * 0.03;
    if (this.cuenta < 150 || this.lento < 1 / 31 || this.calidad >= 3) return;
    this.calidad++; this.cuenta = 0; this.lento = 0; try { localStorage.setItem('fm.q3d', String(this.calidad)); } catch { /* sin almacenamiento */ }
    this.resize(); this.snap = false;
  }

  /* ---------------- qué pose toca: carrera según la velocidad + gesto del motor, siempre con fundido ---------------- */
  private anima(j: Muneco, k: number, n: number, dt: number, vx: number, vy: number, mira: number, fiesta: boolean, p: { pos: string; team: number }, fr: Frame) {
    const v = j.v, vel = Math.atan2(vx, vy); let act: Acto | null = null;
    for (const q of this.actos) { if (q.pid !== k) continue; const T = ACCS[q.k]!, t = (n - q.n) * STEP + T.imp; if (t >= 0 && t < T.dur && (!act || q.n >= act.n)) act = q; }
    let quiere = mira, sen = 1;
    if (v > 0.9 && dt > 1e-4) { const d = wrap(mira - vel); if (Math.abs(d) > (j.atras ? 1.5 : 2.1) && v < 5.2) { quiere = vel + Math.PI; sen = -1; } else quiere = vel + clamp(d, -0.7, 0.7) * smooth(6, 2.5, v); }
    j.atras = sen < 0;
    const paso = v < 2 ? 1.25 : mix(1.9, 3.1, clamp((v - 2) / 6)); j.fase = (j.fase + (sen * v * dt) / paso + 1) % 1;
    const w0 = 1 - smooth(0.15, 1, v), wS = smooth(4.3, 7.2, v), wT = smooth(1.5, 2.9, v) * (1 - wS), wW = Math.max(0, 1 - w0 - wS - wT), P = this.pal; P.fill(0);
    const lej = Math.hypot(this.bx - j.x, this.by - j.z), gu = fr.dead ? 0 : p.pos === 'GK' ? smooth(48, 30, lej) : p.team !== fr.poss && p.team >= 0 ? smooth(15, 8, lej) : 0; j.gu = (j.gu ?? 0) + (gu - (j.gu ?? 0)) * Math.min(1, dt * 3);
    const ti = this.time + k * 0.37;
    if (w0 > 0.001) { LOC.quieto!.suma(ti % 2.4, w0 * (1 - j.gu), P); LOC.guardia!.suma(ti % 1.1, w0 * j.gu, P); }
    if (wW > 0.001) LOC.anda!.suma(j.fase, wW, P); if (wT > 0.001) LOC.trota!.suma(j.fase, wT, P); if (wS > 0.001) LOC.corre!.suma(j.fase, wS, P);
    if (fiesta && !act) { if (v < 1.2) ACCS.celebra!.lee((this.time * 0.95 + k * 0.31) % ACCS.celebra!.dur, P); else { const o = Math.sin(this.time * 9 + k) * 14; P.set([150 + o, 34, 0, 24, 150 - o, 34, 0, 24]); } }
    // portero con el balón en las manos
    const m = this.match, enM = k === this.owner && p.pos === 'GK' && (m.dir(p.team as 0 | 1) === 1 ? j.x : L - j.x) < 16.5; j.mano += ((enM ? 1 : 0) - j.mano) * Math.min(1, dt * 8); if (j.mano > 0.01 && !act) for (let c = 0; c < 8; c++) P[c] = mix(P[c]!, TIENE[c % 4]!, j.mano);
    // mirar el balón
    const mq = clamp(wrap(Math.atan2(this.bx - j.x, this.by - j.z) - j.yaw), -1.3, 1.3); j.mira += (mq - j.mira) * Math.min(1, dt * 7);
    if (act) { const T = ACCS[act.k]!, t = (n - act.n) * STEP + T.imp; T.lee(t, P); if (act.mir) espejo(P); if (T.tira) { P[28] = 0; P[30]! *= 1 - (act.baja ?? 0) * 0.85; } if (act.yaw !== null && t < T.imp + 0.3) quiere = act.yaw; else if (act.yaw !== null) quiere = j.yaw; }
    if (!act || act.k === 'pase' || act.k === 'control') { P[23]! += (j.mira / RAD) * 0.62; P[20]! += (j.mira / RAD) * 0.2; }
    const g = wrap(quiere - j.yaw), tope = (act ? 13 : 9) * dt; j.yaw += j.seen ? clamp(g * (1 - Math.exp(-dt * (act ? 20 : 10))), -tope, tope) : g; // nadie gira de golpe
    // cambio de gesto: se funde desde la postura que tuviera (más despacio al volver a correr que al golpear)
    if (j.acc !== act) { if (j.seen) { j.from.set(j.cur); j.bl = 0; j.bT = !act ? 0.28 : act.k === 'parada' || act.k === 'blocar' ? 0.1 : 0.14; } j.acc = act; }
    if (j.bl < 1) { j.bl = Math.min(1, j.bl + dt / j.bT); const w = smooth(0, 1, j.bl); for (let c = 0; c < NC; c++) P[c] = j.from[c]! + (P[c]! - j.from[c]!) * w; }
    j.cur.set(P);
  }

  private balon(a: Frame, b: Frame, u: number, n: number, dt: number) {
    let x: number, y: number, z: number, mode: string;
    if (a.fl) { const t = (a.ft + u * STEP) / a.fl.T; [x, y, z] = flightAt(a.fl, Math.min(1, t)); if (t > 1) { const w = Math.min(1, ((t - 1) * a.fl.T) / Math.max(0.02, STEP - (a.fl.T - a.ft))); x += (b.ball[0]! - x) * w; y += (b.ball[1]! - y) * w; z += (b.ball[2]! - z) * w; } mode = 'flight'; } else {
      [x, y, z] = [0, 1, 2].map((j) => mix(a.ball[j]!, b.ball[j]!, u)) as [number, number, number]; mode = a.state;
      if (Math.hypot(b.ball[0]! - a.ball[0]!, b.ball[1]! - a.ball[1]!) > 7) { [x, y, z] = b.ball as [number, number, number]; mode = 'jump'; }
    }
    const own = a.state === 'owned' && b.state === 'owned' && a.owner === b.owner ? a.owner : -1;
    if (own >= 0) {
      const j = this.J[own]!, E = this.E;
      if (j.mano > 0.5) { x = j.mx + L / 2 + Math.sin(j.yaw) * 0.12 * this.E; y = j.mz + W / 2 + Math.cos(j.yaw) * 0.12 * this.E; z = j.my / this.kz - (this.grande ? 0.1 : 0.16); } else { const lead = Math.max(0, Math.hypot(x - j.x, y - j.z) - 1), d = 0.36 * E + (0.12 + 0.1 * Math.sin(j.fase * 4 * Math.PI)) * Math.min(1, j.v / 3) + Math.min(0.5, j.v * 0.06) + lead; x = j.x + Math.sin(j.yaw) * d; y = j.z + Math.cos(j.yaw) * d; z = 0; }
      mode = `o${own}`;
    }
    if (this.snap || mode === 'jump') { this.err = [0, 0]; this.ez = 0; } else if (mode !== this.mode) { this.err = [this.bx - x, this.by - y]; this.ez = this.bz - z; if (Math.hypot(...this.err) > 4.5) { this.err = [0, 0]; this.ez = 0; } }
    this.mode = mode; const e = Math.exp(-dt * 11), ax = this.bx, ay = this.by; this.err[0]! *= e; this.err[1]! *= e; this.ez *= e; this.bx = x + this.err[0]!; this.by = y + this.err[1]!; this.bz = Math.max(0, z + this.ez);
    const dx = this.bx - ax, dy = this.by - ay, d = Math.hypot(dx, dy); if (d > 1e-4 && d < 3) this.bola.rotateOnWorldAxis(EJE.set(dy / d, 0, -dx / d), d / 0.27);
    if ((this.bx < -0.6 || this.bx > L + 0.6) && Math.abs(this.by - W / 2) < 3.66 && this.bz < 2.5) { const q = this.bx > 0 ? 1 : 0; if (n - this.net[q]! > 30) this.net[q] = n; }
  }

  /** Árbitro, asistentes (con su bandera) y los dos entrenadores. */
  private oficiales(dt: number, out: Float32Array, n: number) {
    const m = this.match, d0 = m.dir(0), line = (t: 0 | 1) => m.absX(t, m.offsideLine(t));
    const T = [[this.bx * 0.86 + 7 - Math.sign(this.bx - L / 2) * 4, W / 2 + (this.by - W / 2) * 0.55 + (this.bx > L / 2 ? 9 : -9)], [clamp(line(d0 === 1 ? 0 : 1), L / 2, L), -1.6], [clamp(line(d0 === 1 ? 1 : 0), 0, L / 2), W + 1.6]] as number[][];
    for (const t of [0, 1]) T.push([L / 2 + (t ? 12 : -12) + clamp((this.bx - L / 2) * 0.12, -5, 5), -2.3]);
    const av = this.aviso && n - this.aviso.n >= 0 && n - this.aviso.n < 13 ? this.aviso : null, q = av ? smooth(0, 1.6, n - av.n) * smooth(13, 11, n - av.n) : 0;
    this.tarjeta.visible = false;
    this.refs.forEach((r, i) => {
      const j = r.st, dx = T[i]![0]! - r.x, dy = T[i]![1]! - r.y, d = Math.hypot(dx, dy); let v = 0;
      if (this.snap || d > 45) { r.x = T[i]![0]!; r.y = T[i]![1]!; } else { v = Math.min(i > 2 ? 1.5 : i ? 6 : 5.4, Math.max(0, d - (i > 2 ? 1.2 : 0.8)) * 0.7); if (d > 0.01) { r.x += (dx / d) * v * dt; r.y += (dy / d) * v * dt; } }
      j.x = r.x; j.z = r.y; j.v += (v - j.v) * Math.min(1, dt * 6);
      this.anima(j, 90 + i, -999, dt, dx, dy, Math.atan2(this.bx - r.x, this.by - r.y), false, REF, this.frames[0]!); j.seen = true;
      const c = j.cur, alza = q > 0 && ((i === 0 && av!.k !== 'fuera') || (i === (this.aviso!.x > L / 2 ? 1 : 2) && av!.k === 'fuera')); let gu: Float32Array | null = null;
      if (alza) { gu = c.slice(); c[4] = mix(c[4]!, 172, q); c[5] = mix(c[5]!, 6, q); c[6] = mix(c[6]!, 0, q); c[7] = mix(c[7]!, 6, q); } else if (i === 1 || i === 2) { gu = c.slice(); c[4] = c[4]! * 0.35; c[5] = 16; c[7] = 14; }
      huesos(c, r.x - L / 2, r.y - W / 2, j.yaw, this.E, 0.88, 0, out, (this.nRef + i) * 192);
      const h = PUNTOS.manoR;
      if (i === 0 && alza && q > 0.4) { this.tarjeta.visible = true; this.tarjeta.position.set(h[0]!, h[1]! + 0.2 * this.E, h[2]!); this.tarjeta.quaternion.copy(this.camara.quaternion); this.tarjeta.scale.setScalar(this.E * 0.8); (this.tarjeta.material as THREE.MeshBasicMaterial).color.set(av!.k === 'roja' ? '#e0202c' : '#ffd400'); }
      if (i === 1 || i === 2) { const b = this.bandera[i - 1]!; b.position.set(h[0]!, h[1]!, h[2]!); b.scale.setScalar(this.E * 0.85); b.rotation.set(alza ? 0 : 2.5, j.yaw, alza ? Math.sin(this.time * 11) * 0.12 : 0, 'YXZ'); }
      if (gu) c.set(gu);
    });
  }

  private enfoca(dt: number, a: Frame, pie: boolean, cam: 'cerca' | 'media' | 'lejos' | 'orbit') {
    const c = this.camara;
    if (!(this.cam in BASE) && cam !== 'orbit') return this.otras(dt, a);
    if (cam === 'orbit') {
      const t = this.time * 0.07 + 0.6, r = 78 + this.est.altura * 1.1, hh = 62 + this.est.altura * 1.9; c.position.set(Math.sin(t) * r, hh, Math.cos(t) * r * 0.86); c.fov = 30; c.near = 3; c.up.set(0, 1, 0); this.mira.set(0, 0, 0); this.camV = 'orbit'; this.planta(); return;
    }
    // cerca del área se acerca un poco
    const deep = cam === 'media' ? clamp((Math.abs(this.bx - L / 2) - 24) / 14) : 0; this.zoom += (1 - deep * 0.14 - this.zoom) * (this.snap ? 1 : 1 - Math.exp(-dt * 1.3));
    const ancho = (this.grande ? (pie ? { cerca: 20, media: 30, lejos: 54 } : { cerca: 27, media: 44, lejos: 78 }) : pie ? { cerca: 17, media: 25, lejos: 77 } : { cerca: 24, media: 37, lejos: 112 })[cam] * this.zoom, el = (pie ? { cerca: 34, media: 43, lejos: this.grande ? 52 : 62 }[cam] : { cerca: 31, media: 37, lejos: 46 }[cam]) * RAD, hf = Math.tan(15 * RAD) * c.aspect, D = ancho / 2 / hf, lead = this.match.dir(a.poss) * (cam === 'cerca' ? 2 : 4), mx = pie ? 14 : Math.max(0, ancho / 2 - 7), my = pie ? Math.max(0, ancho / 2 - 5) : 12;
    const quieta = cam === 'lejos' && !this.grande, tx = quieta ? L / 2 + (this.bx - L / 2) * 0.12 : clamp(this.bx + lead, Math.min(L / 2, mx), Math.max(L / 2, L - mx)), ty = quieta ? W / 2 : clamp(this.by, Math.min(W / 2, my), Math.max(W / 2, W - my)), k = this.snap ? 1 : 1 - Math.exp(-dt * 2.2);
    this.cx += (tx - this.cx) * k; this.cy += (ty - this.cy) * k; const X = this.cx - L / 2, Z = this.cy - W / 2;
    if (pie) c.position.set(X - Math.cos(el) * D, Math.sin(el) * D, Z); else c.position.set(X, Math.sin(el) * D, Z + Math.cos(el) * D);
    c.fov = 30; c.near = 3; c.up.set(0, 1, 0); this.mira.set(X, 0.8, Z); this.camV = ''; this.planta();
  }
  /** Mira al punto, quita la grada que tape y ajusta la niebla y la lluvia. */
  private planta() {
    const c = this.camara, p = c.position, f = this.sc.fog as THREE.Fog | null, D = p.distanceTo(this.mira); c.lookAt(this.mira); c.updateProjectionMatrix();
    const q: string[] = []; if (p.z > W / 2 + 6) q.push('S', 'SE', 'SO'); if (p.z < -W / 2 - 6) q.push('N', 'NE', 'NO'); if (p.x > L / 2 + 6) q.push('E', 'NE', 'SE'); if (p.x < -L / 2 - 6) q.push('O', 'NO', 'SO'); this.tapa(q.join());
    if (f) { const k = ambiente(this.match.clima, this.op.night).niebla; f.near = D * 0.9 + 8; f.far = D + 420 - k * 250; }
    this.cae?.mueve(this.time, c, this.mira, (this.h * this.R.getPixelRatio()) / (2 * Math.tan((c.fov / 2) * RAD)));
  }
  /** Las demás cámaras: cada una dice dónde está, adónde mira y cuántos metros de ancho enseña. */
  private otras(dt: number, a: Frame): void {
    const c = this.camara, v = this.cam, nueva = this.camV !== v || this.snap, bx = this.bx - L / 2, bz = this.by - W / 2, dir = this.match.dir(a.poss), alta = c.aspect < 0.95;
    const s = (vel: number) => (nueva ? 1 : 1 - Math.exp(-dt * vel));
    let P: [number, number, number], T: [number, number, number], ancho = 0, fov = 30, vt = 2.4, vp = 2.4, arriba: [number, number, number] = [0, 1, 0], near = 3;
    if (v === 'toplat' || v === 'topotra') { const z = v === 'toplat' ? 1 : -1; P = [bx * 0.32, 21, z * (W / 2 + 33)]; T = [clamp(bx + dir * 3, -46, 46), 1, clamp(bz * 0.8, -26, 26)]; ancho = (alta ? 24 : 40) * (this.grande ? 1.25 : 1); } else if (v === 'topgol') {
      const g = this.fondo === 1 ? (bx < -7 ? 0 : 1) : bx > 7 ? 1 : this.fondo < 0 && bx >= 0 ? 1 : 0; if (g !== this.fondo) { this.fondo = g; this.snap = true; return this.otras(dt, a); }
      const e = g ? 1 : -1; P = [e * (L / 2 + 15), 8.5, bz * 0.12]; T = [mix(e * (L / 2 - 4), bx, 0.72), 1, bz * 0.7]; ancho = alta ? 19 : 32; near = 0.8;
    } else if (v === 'topjug') {
      const obj = dir > 0 ? Math.PI / 2 : -Math.PI / 2, w = wrap(obj - this.rumbo); this.rumbo = wrap(this.rumbo + (nueva ? w : clamp(w * (1 - Math.exp(-dt * 1.6)), -2.4 * dt, 2.4 * dt)));
      const X = Math.sin(this.rumbo), Z = Math.cos(this.rumbo); P = [clamp(bx - X * 13, -L / 2 - 5.2, L / 2 + 5.2), 5.4, clamp(bz - Z * 13, -W / 2 - 4.8, W / 2 + 4.8)]; T = [bx + X * 9, 0.6, bz + Z * 9]; fov = alta ? 50 : 38; vt = 3.4; vp = 3.4; near = 0.5;
    } else if (v === 'toppie') { P = [clamp(bx * 0.86, -50, 50), 2.1, W / 2 + 4.6]; T = [bx, 1.1, bz]; ancho = alta ? 12 : 22; vp = 1.2; near = 0.4; } else if (v === 'topcen') { P = [bx, 62, bz]; T = [bx, 0, bz]; arriba = alta ? [1, 0, 0] : [0, 0, -1]; ancho = alta ? 34 : 52; } else if (v === 'topdron') { P = [bx * 0.9 - 26, 27, bz * 0.8 + 34]; T = [bx + dir * 2, 0.5, bz]; ancho = alta ? 22 : 38; vp = 1.7; } else {
      const F = this.libre, r = F.d * Math.cos(F.el * RAD); T = [bx, 0.8, bz]; P = [bx + Math.sin(F.az) * r, Math.max(1.2, F.d * Math.sin(F.el * RAD)), bz + Math.cos(F.az) * r]; near = F.d < 30 ? 0.5 : 2;
    }
    const m = this.mira, p = c.position, kt = s(vt), kp = s(vp);
    if (v === 'toplibre' || v === 'topcen') { // la cámara va atada a lo que mira: sin balanceo
      const ox = P[0] - T[0], oy = P[1], oz = P[2] - T[2]; m.x += (T[0] - m.x) * kt; m.y = T[1]; m.z += (T[2] - m.z) * kt; p.set(m.x + ox, oy, m.z + oz);
    } else { m.x += (T[0] - m.x) * kt; m.y += (T[1] - m.y) * kt; m.z += (T[2] - m.z) * kt; p.x += (P[0] - p.x) * kp; p.y += (P[1] - p.y) * kp; p.z += (P[2] - p.z) * kp; }
    if (ancho) fov = clamp((2 * Math.atan(ancho / 2 / Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z) / c.aspect)) / RAD, 9, 62);
    c.fov = nueva ? fov : c.fov + (fov - c.fov) * s(1.8); c.near = near; c.up.set(...arriba); this.camV = v; this.cx = this.bx; this.cy = this.by; this.planta();
  }
  private tapa(q: string) { if (q === this.oculto) return; this.oculto = q; const l = q.split(','); for (const k in this.est.lados) this.est.lados[k]!.visible = !l.includes(k); }

  /* ---------------- lo que se pinta en el césped ---------------- */
  private pinta(a: Frame, n: number, real: number, dt: number, cam: string) {
    const s = this.suelo, m = this.match, me = this.op.me, live = !a.dead && cam !== 'orbit', g = Math.max(this.E * 0.085, 0.14); s.empieza();
    const col = (t: number) => { const k = this.kits[t]!, c = lum(k.shirt) < 70 ? (lum(k.shirt2) > 90 ? k.shirt2 : '#cfd8d3') : k.shirt; return dist(c, '#3b9147') < 85 ? '#eef4ef' : c; };
    if (cam !== 'orbit') {
      /* la defensa unida */
      for (const t of [0, 1] as const) {
        const def = (1 - a.poss) as 0 | 1, near = Math.abs(this.bx - m.absX(t, 0)) < 58, on = live && (this.show.back === 'si' || (this.show.back === 'def' && t === me && t === def && near));
        this.backA[t]! += ((on ? 1 : 0) - this.backA[t]!) * (this.snap ? 1 : 1 - Math.exp(-real * 3)); if (this.backA[t]! < 0.03) continue;
        const back = [...this.fila.keys()].filter((k) => a.on[k] && m.P[k]!.team === t && ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(m.P[k]!.pos)).map((k) => this.J[k]!).sort((p, q) => p.z - q.z);
        for (let i = 1; back.length > 2 && i < back.length; i++) s.linea(back[i - 1]!.x, back[i - 1]!.z, back[i]!.x, back[i]!.z, g * 1.6, col(t), 0.5 * this.backA[t]!);
      }
      const w = m.man[me]; if (w && live && this.show.back !== 'no' && a.poss !== me && a.on[w.by] && a.on[w.to]) { const p = this.J[w.by]!, q = this.J[w.to]!; if (Math.hypot(p.x - q.x, p.z - q.z) < 14) s.linea(p.x, p.z, q.x, q.z, g, '#ffd866', 0.7, 0.5, 0.45); }
      /* fuera de juego */
      const F = a.fl; if (F && F.outcome === 'offside' && F.to >= 0 && this.offs?.fl !== F) this.offs = { x: a.off, pid: F.to, until: this.time + 2.6, fl: F };
      const ve = !!this.offs && this.show.offside && this.time < this.offs.until; this.offA += ((ve ? 1 : 0) - this.offA) * (this.snap ? 1 : 1 - Math.exp(-real * 7));
      if (this.offs && this.offA > 0.03) { const c = this.J[this.offs.pid]!, ah = m.dir(m.P[this.offs.pid]!.team), x1 = this.offs.x, x2 = x1 + ah * Math.max(1.5, (c.x - x1) * ah + 1); s.quad([x1, 0, x2, 0, x2, W, x1, W], '#ffe45c', 0.18 * this.offA); s.linea(x1, 0, x1, W, 0.22, '#ffe45c', 0.95 * this.offA, 1.4, 0.8); s.aro(c.x, c.z, this.E * 0.62, 0.16, '#ffe45c', this.offA); }
    }
    /* desmarques */
    if (this.show.runs) for (const k of this.fila.keys()) {
      const run = (a.px[k * K + 5] ?? 0) > 0 && live ? 1 : 0; this.runA[k] = (this.runA[k] ?? 0) + (run - (this.runA[k] ?? 0)) * (1 - Math.exp(-real * 6)); if (this.runA[k]! < 0.05) continue;
      const j = this.J[k]!, dx = a.px[k * K + 6]! - j.x, dy = a.px[k * K + 7]! - j.z, d = Math.hypot(dx, dy); if (d < 3) continue; const c = m.P[k]!.team === me ? '#ffffff' : '#ffb4a8', e = Math.min(d, 9);
      s.linea(j.x + (dx / d) * 1.1, j.z + (dy / d) * 1.1, j.x + (dx / d) * e, j.z + (dy / d) * e, g, c, 0.7 * this.runA[k]!, 0.7, 0.5); s.flecha(j.x + (dx / d) * e, j.z + (dy / d) * e, dx / d, dy / d, 0.9, c, 0.85 * this.runA[k]!);
    }
    /* pase en marcha: adónde va */
    if (this.show.passes && a.fl && cam !== 'orbit' && a.fl.kind !== 'clear' && a.fl.kind !== 'shot') { const { ex, ey } = a.fl, d = Math.hypot(ex - this.bx, ey - this.by); if (d > 2) { s.linea(this.bx, this.by, ex, ey, g * 0.9, '#ffffff', 0.4, 0.35, 0.75); s.aro(ex, ey, this.E * 0.42, 0.09, '#ffffff', 0.6, 16); } }
    /* quién la lleva */
    if (this.owner >= 0 && cam !== 'orbit') { const j = this.J[this.owner]!; s.aro(j.x, j.z, this.E * 0.5, this.E * 0.085, '#ffe45c', 0.95, 24); }
    void n; void dt; s.acaba();
  }

  /* ---------------- rótulos ---------------- */
  private en(j: Muneco, alto: number): [number, number] { EJE.set(j.x - L / 2, j.top + alto * this.E, j.z - W / 2).project(this.camara); return [((EJE.x + 1) / 2) * this.w, ((1 - EJE.y) / 2) * this.h]; }
  private rotulos(a: Frame, n: number, cam: string) {
    const g = this.rg, m = this.match; g.clearRect(0, 0, this.w, this.h); if (cam === 'orbit') return;
    const txt = (j: Muneco, t: string, px: number, col: string, y = 0.95) => { const [x, yy] = this.en(j, y); if (x < -40 || x > this.w + 40 || yy < -10 || yy > this.h + 10) return; g.font = `600 ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.lineJoin = 'round'; const w = g.measureText(t).width / 2 + 3, X = clamp(x, w, this.w - w), Y = Math.max(px + 3, yy); g.lineWidth = 3.4; g.strokeStyle = 'rgba(8,14,12,0.85)'; g.strokeText(t, X, Y); g.fillStyle = col; g.fillText(t, X, Y); };
    if (this.show.allNames) for (const k of this.fila.keys()) if (k !== this.owner && a.on[k]) txt(this.J[k]!, m.P[k]!.info.short, 11, m.P[k]!.team === this.op.me ? '#ffffff' : '#ffd9d2', 0.75);
    if (this.labels && this.owner >= 0) { const p = m.P[this.owner]!; txt(this.J[this.owner]!, `${p.info.shirt || ''} ${p.info.short}`.trim(), 14, '#ffffff'); if (p.yellow > 0) { const [x, y] = this.en(this.J[this.owner]!, 0.95), w = g.measureText(`${p.info.shirt || ''} ${p.info.short}`.trim()).width / 2; g.fillStyle = '#ffd400'; g.fillRect(x + w + 5, y - 13, 7, 10); } }
    for (const k of this.fila.keys()) if (m.P[k]!.injured && a.on[k]) { const [x, y] = this.en(this.J[k]!, 0.55); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#d8232f'; g.fillRect(x - 5, y - 1.7, 10, 3.4); g.fillRect(x - 1.7, y - 5, 3.4, 10); }
    if (this.tag && n - this.tag.n > 0 && n - this.tag.n < 7 && this.fila.has(this.tag.k)) { g.globalAlpha = clamp((7 - (n - this.tag.n)) / 2); txt(this.J[this.tag.k]!, this.tag.text, 16, '#ffe45c', 1.75); g.globalAlpha = 1; }
  }
}
const REF = { pos: '', team: -1 };
/** Las tres cámaras de siempre, que se colocan solas según si el móvil está de pie o tumbado. */
const BASE: Record<string, 1> = { top: 1, topfull: 1, topup: 1, topzoom: 1, orbit: 1 };
function cuero(naranja: boolean) {
  return lienzo(256, 128, (x) => { x.fillStyle = naranja ? '#ff7a1c' : '#fbfbf8'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1b2430'; for (const [a, b] of [[32, 40], [96, 40], [160, 40], [224, 40], [0, 88], [64, 88], [128, 88], [192, 88], [256, 88]] as const) { x.beginPath(); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * Math.PI * 2) / 5; x.lineTo(a + Math.cos(t) * 14, b + Math.sin(t) * 12); } x.fill(); } x.fillRect(0, 0, 256, 9); x.fillRect(0, 119, 256, 9); });
}
/** ¿Puede este móvil con el 3D? */
export function hay3d(): boolean {
  try { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; c.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; }
}
