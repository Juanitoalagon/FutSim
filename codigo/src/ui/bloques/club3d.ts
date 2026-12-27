/** El club desde fuera, en 3D: el estadio a la medida de su aforo y, alrededor, lo que se ha ido construyendo. */
import * as THREE from 'three';
import { type Estadio, L, Pieza, W, cesped, grupoGente, hacerEstadio, matGente, planEstadio, porterias } from './estadio';

export type Sitio = 'stadium' | 'shop' | 'food' | 'access' | 'training' | 'academy' | 'scouting';
export interface OpClub { aforo: number; casa: [string, string]; niveles: Record<Exclude<Sitio, 'stadium'>, number>; obras: boolean; noche: boolean; nombre: string }
const EJE = new THREE.Vector3();

export class Club3D {
  private R: THREE.WebGLRenderer; private sc = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(32, 1, 5, 900);
  private est: Estadio; private sitios: Partial<Record<Sitio, THREE.Vector3>> = {}; private giro = 0.62; private alto = 0.52; private lejos = 1; private raf = 0; private last = 0; private t = 0; private quieto = 0; private grua: THREE.Object3D | null = null;
  private dedos = new Map<number, [number, number]>(); private pinza = 0; private radio: number; private off: () => void;
  onPins: (p: { k: Sitio; x: number; y: number; ok: boolean }[]) => void = () => {};

  constructor(readonly canvas: HTMLCanvasElement, op: OpClub) {
    const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })), n = op.noche, sc = this.sc;
    R.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); R.setClearColor(n ? '#101a24' : '#b7d3e2'); sc.fog = new THREE.Fog(n ? '#101a24' : '#b7d3e2', 330, 620);
    sc.add(new THREE.HemisphereLight(n ? '#b9cbf0' : '#f2f8ff', n ? '#2c3a33' : '#7d8a62', n ? 1.5 : 2)); const sol = new THREE.DirectionalLight(n ? '#cfdcff' : '#fff0d4', n ? 1.1 : 2.5); sol.position.set(-0.7, 1, 0.55); sc.add(sol);
    this.est = hacerEstadio({ aforo: op.aforo, casa: op.casa, noche: n, lleno: 0.55, detalle: 0, marcador: op.nombre }); sc.add(this.est.grupo, porterias().grupo, cesped(0, n));
    const P = planEstadio(op.aforo), fila = (g: { f1: number; f2: number }) => 7.2 + (g.f1 + g.f2) * 0.98 + (g.f1 ? 2 : 0), bx = L / 2 + Math.max(fila(P.E), fila(P.O)) + 3, bz = W / 2 + Math.max(fila(P.N), fila(P.S)) + 3;
    this.radio = Math.max(132, Math.hypot(bx, bz) * 1.62 + 34);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), b = new Pieza(), g0 = (y: number, sx: number, sz: number, x: number, z: number, c: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshLambertMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); sc.add(m); };
    const N = op.niveles, [c1, c2] = op.casa; let s = 11 + op.aforo % 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(640, 48), new THREE.MeshLambertMaterial({ color: n ? '#24382a' : '#7fa765' })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.4; sc.add(suelo);
    g0(-0.15, bx * 2 + 22, bz * 2 + 22, 0, 0, n ? '#3b4448' : '#c3c0b2'); // explanada
    g0(-0.12, 420, 9, 0, bz + 40, n ? '#1f2529' : '#5f676b'); g0(-0.1, 420, 0.4, 0, bz + 40, '#e9e4cf'); g0(-0.13, 9, 60, bx + 24, bz + 10, n ? '#1f2529' : '#5f676b');
    const ventana = n ? '#ffdf94' : '#55707f', muro = n ? '#8d9698' : '#eceae1', cristal = n ? '#ffe9b5' : '#8fc0d6';
    const gente: Parameters<typeof grupoGente>[0] = [], ropa = [c1, c1, c2, '#2b3440', '#e9e4da', '#b04a3a', '#3f7ab8'], paseo = (x: number, z: number, w: number, d: number, k: number) => { for (let i = 0; i < k; i++) gente.push({ x: x + (r() - 0.5) * w, y: 0, z: z + (r() - 0.5) * d, g: r() * 6.28, c: ropa[Math.floor(r() * ropa.length)]!, e: 1.7 }); };
    const pon = (k: Sitio, x: number, y: number, z: number) => { this.sitios[k] = new THREE.Vector3(x, y, z); };
    pon('stadium', 0, this.est.altura + 6, 0);

    /* tienda: del puesto al megastore, delante de la fachada principal */
    { const k = N.shop, x = -bx * 0.36, z = bz + 17;
      if (!k) { b.caja(x, -0.1, z, 12, 0.15, 9, n ? '#4a5250' : '#d8d2bd'); }
      else { const w = 7 + k * 4.4, d = 6 + k * 1.7, h = k < 3 ? 4.4 : k < 5 ? 8.4 : 11.5; b.caja(x, 0, z, w, h, d, muro); b.caja(x, 0.3, z + d / 2 + 0.05, w * 0.88, 2.9, 0.12, cristal); if (h > 6) b.caja(x, 5, z + d / 2 + 0.05, w * 0.88, h - 6.6, 0.12, cristal); b.caja(x, h - 1.3, z + d / 2 + 0.12, w, 1.3, 0.2, c1); b.caja(x, 3.3, z + d / 2 + 1.1, w * 0.94, 0.25, 2.2, c1); b.caja(x, h, z, w * 0.9, 0.5, d * 0.85, c2); if (k >= 4) b.caja(x + w / 2 - 1.6, h, z, 2.4, 5, 2.4, c1); paseo(x, z + d / 2 + 5, w + 6, 5, 4 + k * 5); }
      pon('shop', x, 4 + k * 2.2, z); }
    /* bares: de un camión de comida a un paseo con terrazas */
    { const k = N.food, x = bx * 0.36, z = bz + 17;
      for (let i = 0; i < Math.max(k, 0); i++) { const X = x + (i - (k - 1) / 2) * 8.4, h = i === 0 && k >= 3 ? 6 : 3.3; b.caja(X, 0, z, 6.6, h, 5, ['#f2ead8', '#d9563f', '#3f8f7a', '#e2b33c', '#4d6fae'][i]!); b.caja(X, 1.3, z + 2.55, 5, 1.3, 0.12, ventana); for (let q = 0; q < 6; q++) b.caja(X - 2.75 + q * 1.1, 2.9, z + 3.4, 1.1, 0.16, 1.9, q % 2 ? '#ffffff' : c1);
        for (const q of [-1.8, 1.8]) { b.caja(X + q, 0, z + 7, 0.14, 2.6, 0.14, '#6b6f70'); b.caja(X + q, 2.5, z + 7, 2.8, 0.18, 2.8, i % 2 ? c1 : '#f4efe2', 0.6); b.caja(X + q, 0, z + 7, 1.2, 0.9, 1.2, '#b98b5a'); } }
      if (!k) b.caja(x, -0.1, z, 12, 0.15, 9, n ? '#4a5250' : '#d8d2bd'); else paseo(x, z + 7, k * 8.4 + 4, 7, 6 + k * 6);
      pon('food', x, 4.5 + k * 0.6, z); }
    /* accesos: aparcamiento con coches y, arriba del todo, la estación */
    { const k = N.access, x = bx + 52, z = -bz * 0.25, w = 40, d = 26 + k * 13; g0(-0.08, w, d, x, z, n ? '#2a3135' : '#7b8488'); const cols = ['#e8e8e6', '#2b3036', '#b3402f', '#3c65a8', '#9aa3a8', '#d9b44a'];
      for (let i = 0; i < 4; i++) for (let q = 0; q < Math.floor(d / 3.1); q++) { const X = x - w / 2 + 6 + i * 9.4, Z = z - d / 2 + 2 + q * 3.1; b.caja(X, -0.02, Z - 1.5, 5, 0.05, 0.14, '#e9ecec'); if (r() < 0.32 + k * 0.1) { const c = cols[Math.floor(r() * 6)]!; b.caja(X, 0.35, Z, 4.3, 0.85, 1.9, c); b.caja(X - 0.2, 1.2, Z, 2.3, 0.7, 1.65, n ? '#1b2126' : '#2f3d47'); } }
      if (k >= 3) { b.caja(x, 0, z + d / 2 + 7, 34, 0.9, 6, '#b9bfc0'); b.caja(x, 5, z + d / 2 + 7, 34, 0.4, 7, c1); for (const q of [-14, -5, 5, 14]) b.caja(x + q, 0.9, z + d / 2 + 7, 0.4, 4.2, 0.4, '#e9ecec'); g0(-0.06, 160, 4, x, z + d / 2 + 13, '#8a8172'); if (k >= 4) for (let i = 0; i < 4; i++) { b.caja(x - 21 + i * 14, 0.5, z + d / 2 + 13, 13.2, 3.5, 3, '#f1f3f2'); b.caja(x - 21 + i * 14, 2.2, z + d / 2 + 13, 13.3, 1.1, 3.1, '#2f3d47'); b.caja(x - 21 + i * 14, 1, z + d / 2 + 13, 13.3, 0.5, 3.1, c1); } }
      pon('access', x, 6, z); }
    /* ciudad deportiva: campos, y el edificio que va creciendo */
    const campo = (x: number, z: number, e: number) => { g0(-0.02, 60 * e, 40 * e, x, z, n ? '#2c6a38' : '#4aa34f'); const q = (a: number, c: number, w: number, d: number) => b.caja(x + a * e, -0.01, z + c * e, w * e, 0.05, d * e, '#f4f6f4'); q(0, -19, 56, 0.35); q(0, 19, 56, 0.35); q(-28, 0, 0.35, 38); q(28, 0, 0.35, 38); q(0, 0, 0.35, 38); for (const s1 of [-1, 1]) { q(s1 * 22, 0, 0.35, 20); q(s1 * 25, 10, 6, 0.35); q(s1 * 25, -10, 6, 0.35); b.caja(x + s1 * 28.4 * e, 0, z, 0.3, 2.3, 7 * e, '#ffffff'); } };
    { const k = N.training, x = -bx - 48, z = -14; campo(x, z, 1); if (k >= 2) campo(x, z - 46, 1); if (k >= 4) campo(x, z + 44, 0.8); if (k) { const w = 9 + k * 4, h = k < 3 ? 4 : 7.6, X = x + 38; b.caja(X, 0, z - 24, 9, h, w, muro); b.caja(X - 4.55, 1, z - 24, 0.12, 1.8, w * 0.88, ventana); if (h > 5) b.caja(X - 4.55, 4.6, z - 24, 0.12, 1.8, w * 0.88, ventana); b.caja(X, h, z - 24, 9.4, 0.7, w + 0.4, c1); } paseo(x, z, 44, 28, 8 + k * 2); pon('training', x, 7, z - 6); }
    /* cantera: residencia y campo de los chavales */
    { const k = N.academy, x = -bx * 0.3, z = -bz - 34; campo(x - 26, z, 0.62); const h = 3.6 + Math.floor(k * 1.7) * 1.9, w = 12 + k * 3.4; b.caja(x + 14, 0, z, w, h, 9, muro); for (let y = 1.1; y < h - 1; y += 3.1) for (let q = 0; q < Math.floor(w / 2.8); q++) b.caja(x + 14 - w / 2 + 1.7 + q * 2.8, y, z + 4.55, 1.5, 1.6, 0.12, r() < 0.8 ? ventana : '#33424d'); b.caja(x + 14, h, z, w + 0.6, 0.6, 9.6, c2); b.caja(x + 14, h - 0.9, z + 4.6, w, 0.9, 0.2, c1); paseo(x - 26, z, 26, 16, 6 + k * 2); pon('academy', x + 6, h + 4, z); }
    /* ojeadores: oficinas con antenas */
    { const k = N.scouting, x = bx * 0.5, z = -bz - 32, h = 4 + k * 2.6; b.caja(x, 0, z, 9 + k, h, 9, n ? '#6d7a80' : '#cfd8da'); for (let y = 1; y < h - 1; y += 2.6) b.caja(x, y, z + 4.55, 8 + k, 1.3, 0.12, cristal); b.caja(x, h, z, 9.6 + k, 0.5, 9.6, c1); if (k >= 2) b.caja(x + 3, h, z, 0.2, 5, 0.2, '#d9dee0'); if (k >= 4) b.caja(x - 3, h, z, 3, 0.4, 3, '#ffffff', 0.6); pon('scouting', x, h + 5, z); }
    /* árboles, farolas y grúa de las obras */
    const arbol: [number, number, number][] = [], lejosDe = (x: number, z: number) => Math.abs(x) > bx + 12 || Math.abs(z) > bz + 25;
    for (let i = 0; i < 420 && arbol.length < 150; i++) { const x = (r() - 0.5) * 520, z = (r() - 0.5) * 460; if (!lejosDe(x, z) || Math.abs(z - bz - 40) < 8 || (x > bx + 16 && x < bx + 80 && Math.abs(z) < 70 + bz * 0.3) || (x < -bx - 8 && x > -bx - 86 && z > -92 && z < 62) || (z < -bz - 14 && z > -bz - 58 && Math.abs(x) < bx + 20)) continue; arbol.push([x, z, 0.8 + r() * 0.8]); }
    for (let x = -bx; x <= bx; x += 13) for (const z of [bz + 30]) arbol.push([x, z, 0.62]);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(3, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), arbol.length), pie = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.5, 3, 5), new THREE.MeshLambertMaterial({ color: '#6b4a2f' }), arbol.length), o = new THREE.Object3D(), c = new THREE.Color();
    arbol.forEach(([x, z, e], i) => { o.position.set(x, 4.6 * e, z); o.scale.set(e, e * 1.15, e); o.rotation.y = r() * 6; o.updateMatrix(); copa.setMatrixAt(i, o.matrix); copa.setColorAt(i, c.set(['#4c8a42', '#5b9a48', '#3f7a45', '#74a04a'][Math.floor(r() * 4)]!).multiplyScalar(n ? 0.5 : 1)); o.position.y = 1.4 * e; o.updateMatrix(); pie.setMatrixAt(i, o.matrix); }); sc.add(copa, pie);
    if (op.obras) { const q = new Pieza(), X = 0; q.caja(X, 0, 0, 1.6, 44, 1.6, '#f0b323'); const y = new Pieza(); y.caja(12, 0, 0, 44, 1.3, 1.3, '#f0b323'); y.caja(-9, -2, 0, 4, 3, 3, '#6b7478'); y.caja(26, -16, 0, 0.15, 16, 0.15, '#2b3036'); y.caja(26, -18, 0, 3, 2, 3, '#b9bfc0'); const g = new THREE.Group(), br = y.malla(mat); br.position.y = 44; g.add(q.malla(mat), br); g.position.set(bx + 6, 0, -bz - 4); sc.add(g); this.grua = br; }
    sc.add(b.malla(mat)); if (gente.length) { const u = { uT: this.est.gente.uT, uF: { value: 0 } }; sc.add(grupoGente(gente, matGente(u, n), r)); }

    /* girar con el dedo y acercar con dos; solo se queda con los gestos hacia los lados para que la página siga bajando */
    const down = (e: PointerEvent) => { this.dedos.set(e.pointerId, [e.clientX, e.clientY]); this.quieto = 5; }, up = (e: PointerEvent) => { this.dedos.delete(e.pointerId); this.pinza = 0; };
    const mv = (e: PointerEvent) => { const p = this.dedos.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0]; this.dedos.set(e.pointerId, [e.clientX, e.clientY]); this.quieto = 5; if (this.dedos.size === 1) this.giro -= dx * 0.007; else { const [a, d] = [...this.dedos.values()], k = Math.hypot(a![0] - d![0], a![1] - d![1]); if (this.pinza) this.lejos = Math.max(0.55, Math.min(1.35, this.lejos * (this.pinza / k))); this.pinza = k; } };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', mv); for (const q of ['pointerup', 'pointercancel', 'pointerleave'] as const) canvas.addEventListener(q, up);
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas);
    const io = new IntersectionObserver((x) => { this.ve = x[0]!.isIntersecting; }); io.observe(canvas);
    this.off = () => { ro.disconnect(); io.disconnect(); }; this.resize(); this.loop(performance.now());
  }
  private ve = true;
  private resize() { const w = this.canvas.clientWidth || 360, h = this.canvas.clientHeight || 300; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.draw(0); }
  private loop = (now: number) => { this.raf = requestAnimationFrame(this.loop); if (!this.ve || document.hidden || now - this.last < 31) return; const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.draw(dt); };
  draw(dt: number) {
    this.t += dt; this.quieto -= dt; if (this.quieto < 0 && !this.dedos.size) this.giro += dt * 0.05;
    const c = this.cam, d = this.radio * this.lejos * Math.max(1, 1.25 / Math.max(0.75, c.aspect)) * 1.25, e = this.alto; c.position.set(Math.sin(this.giro) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(this.giro) * Math.cos(e) * d); c.lookAt(0, 0, 8);
    if (this.grua) this.grua.rotation.y = Math.sin(this.t * 0.25) * 1.4 + 2.4;
    this.est.mueve(this.t, 0); this.R.render(this.sc, c);
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    this.onPins((Object.keys(this.sitios) as Sitio[]).map((k) => { EJE.copy(this.sitios[k]!).project(c); return { k, x: ((EJE.x + 1) / 2) * w, y: ((1 - EJE.y) / 2) * h, ok: EJE.z < 1 }; }));
  }
  dispose() { cancelAnimationFrame(this.raf); this.off(); this.sc.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const q of [m.material].flat()) if (q) { (q as THREE.MeshBasicMaterial).map?.dispose(); (q as THREE.Material).dispose(); } }); this.R.dispose(); this.R.forceContextLoss(); }
}
