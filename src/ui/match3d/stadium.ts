/** Estadio: césped, líneas, porterías con red, vallas, gradas con público, cubierta y focos. */
import {
  AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight,
  InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, type Texture,
} from 'three';

const lum = (h: string) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11;
const L = 105, W = 68, HL = L / 2, HW = W / 2;

function rndGen(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

export interface StadiumOpts {
  colors: string[];
  homeName: string;
  awayName: string;
  capacity: number;
  night: boolean;
  seed: number;
  aniso: number;
  high: boolean;
}

export interface Stadium {
  sun: DirectionalLight;
  /** Grada que tapa la cámara de televisión (se oculta según desde dónde se mira). */
  update: (time: number, excite: number) => void;
  nets: { shake: (end: 0 | 1, k: number) => void };
  dispose: () => void;
}

/** Tira de línea en el suelo como rectángulos planos (nítida a cualquier distancia). */
class Lines {
  pos: number[] = [];
  idx: number[] = [];
  quad(ax: number, az: number, bx: number, bz: number, w = 0.12) {
    const dx = bx - ax, dz = bz - az, n = Math.hypot(dx, dz) || 1;
    const ox = (-dz / n) * w / 2, oz = (dx / n) * w / 2, i = this.pos.length / 3, y = 0.012;
    this.pos.push(ax + ox, y, az + oz, bx + ox, y, bz + oz, bx - ox, y, bz - oz, ax - ox, y, az - oz);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  rect(x0: number, z0: number, x1: number, z1: number) {
    const h = 0.06;
    this.quad(x0 - h, z0, x1 + h, z0); this.quad(x0 - h, z1, x1 + h, z1); this.quad(x0, z0, x0, z1); this.quad(x1, z0, x1, z1);
  }
  arc(cx: number, cz: number, r: number, a0: number, a1: number, n = 48) {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n;
      this.quad(cx + Math.cos(a) * r, cz + Math.sin(a) * r, cx + Math.cos(b) * r, cz + Math.sin(b) * r);
    }
  }
  mesh(mat: MeshLambertMaterial) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
    const nn = new Float32Array(this.pos.length);
    for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
    g.setAttribute('normal', new BufferAttribute(nn, 3));
    g.setIndex(this.idx);
    return new Mesh(g, mat);
  }
}

export function buildStadium(scene: Scene, o: StadiumOpts): Stadium {
  const rnd = rndGen(o.seed * 7919 + 13);
  const root = new Group();
  scene.add(root);
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T): T => { trash.push(x); return x; };

  /* ---- luz y cielo ---- */
  const skyTop = o.night ? '#050912' : '#3f7fc4', skyLow = o.night ? '#1a2538' : '#cfe1ee';
  const sky = keep(canvasTex(8, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, skyTop); gr.addColorStop(0.42, o.night ? '#0f1829' : '#8dbbe2'); gr.addColorStop(0.52, skyLow); gr.addColorStop(1, skyLow);
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 256);
  }, false));
  const dome = new Mesh(keep(new SphereGeometry(420, 24, 14)), keep(new MeshBasicMaterial({ map: sky, side: BackSide, fog: false, depthWrite: false })));
  root.add(dome);
  scene.fog = new Fog(new Color(skyLow), 170, 520);
  root.add(new HemisphereLight(o.night ? 0xcfdcff : 0xe4f0ff, o.night ? 0x35502f : 0x5b7a45, o.night ? 1.5 : 1.55));
  root.add(new AmbientLight(0xffffff, 0.25));
  const sun = new DirectionalLight(o.night ? 0xf2f6ff : 0xfff1d6, o.night ? 2.1 : 2.9);
  sun.position.set(-38, 62, 34);
  root.add(sun, sun.target);
  if (o.night) {
    const fill = new DirectionalLight(0xe8efff, 0.9);
    fill.position.set(40, 60, -40);
    root.add(fill);
  }

  /* ---- césped ---- */
  const grassTex = keep(canvasTex(512, 512, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26000; i++) {
      const v = rnd();
      g.fillStyle = v < 0.5 ? `rgba(20,45,15,${0.05 + rnd() * 0.12})` : `rgba(255,255,210,${0.03 + rnd() * 0.10})`;
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 1.5, 2 + rnd() * 4);
    }
    for (let i = 0; i < 40; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 30 + rnd() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rnd() < 0.5 ? '60,80,20' : '220,240,170';
      gr.addColorStop(0, `rgba(${c},0.07)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }));
  grassTex.anisotropy = o.aniso;
  {
    const X0 = -HL - 9, X1 = HL + 9, Z0 = -HW - 8, Z1 = HW + 8;
    const n = 20, sw = L / n;
    const edges = [X0];
    for (let i = 0; i <= n; i++) edges.push(-HL + i * sw);
    edges.push(X1);
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], nor: number[] = [];
    const A = new Color('#40732f'), B = new Color('#4b8338'), C = new Color('#38662a');
    for (let i = 0; i < edges.length - 1; i++) {
      const c = i === 0 || i === edges.length - 2 ? C : i % 2 ? A : B;
      const v = pos.length / 3;
      for (const [x, z] of [[edges[i]!, Z0], [edges[i + 1]!, Z0], [edges[i + 1]!, Z1], [edges[i]!, Z1]] as [number, number][]) {
        pos.push(x, 0, z); nor.push(0, 1, 0); col.push(c.r, c.g, c.b); uv.push(x / 7, z / 7);
      }
      idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
    }
    const g = keep(new BufferGeometry());
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(idx);
    const m = new Mesh(g, keep(new MeshLambertMaterial({ map: grassTex, vertexColors: true })));
    m.receiveShadow = true;
    root.add(m);
    // foso y suelo alrededor
    const floor = new Mesh(keep(new PlaneGeometry(420, 360)), keep(new MeshLambertMaterial({ color: '#565b62' })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.06;
    floor.receiveShadow = false;
    root.add(floor);
  }
  /* ---- líneas ---- */
  {
    const l = new Lines();
    l.rect(-HL, -HW, HL, HW);
    l.quad(0, -HW, 0, HW);
    l.arc(0, 0, 9.15, 0, Math.PI * 2, 72);
    l.arc(0, 0, 0.12, 0, Math.PI * 2, 10);
    for (const s of [-1, 1]) {
      l.rect(s * HL, -20.16, s * (HL - 16.5), 20.16);
      l.rect(s * HL, -9.16, s * (HL - 5.5), 9.16);
      l.arc(s * (HL - 11), 0, 0.1, 0, Math.PI * 2, 10);
      const a = Math.acos(5.5 / 9.15);
      l.arc(s * (HL - 11), 0, 9.15, (s > 0 ? Math.PI : 0) - a, (s > 0 ? Math.PI : 0) + a, 24);
      for (const z of [-1, 1]) l.arc(s * HL, z * HW, 1, s > 0 ? (z > 0 ? Math.PI : Math.PI / 2) : z > 0 ? -Math.PI / 2 : 0, s > 0 ? (z > 0 ? Math.PI * 1.5 : Math.PI) : z > 0 ? 0 : Math.PI / 2, 8);
    }
    const m = l.mesh(keep(new MeshLambertMaterial({ color: '#f6f8f2', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: DoubleSide })));
    m.receiveShadow = true;
    trash.push(m.geometry);
    root.add(m);
  }
  /* ---- porterías ---- */
  const post = keep(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }));
  const netTex = keep(canvasTex(64, 64, (g) => {
    g.fillStyle = 'rgba(235,240,245,0.10)';
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(255,255,255,1)';
    g.lineWidth = 13;
    g.strokeRect(0, 0, 64, 64);
  }));
  netTex.anisotropy = o.aniso;
  const netMat = keep(new MeshLambertMaterial({ map: netTex, transparent: true, side: DoubleSide, depthWrite: false, opacity: 0.8 }));
  const netMeshes: { geo: BufferGeometry; rest: Float32Array; k: number }[] = [];
  for (const s of [-1, 1]) {
    const g = new Group();
    const bar = (len: number, r = 0.06) => new Mesh(keep(new CylinderGeometry(r, r, len, 10)), post);
    for (const z of [-3.72, 3.72]) { const b = bar(2.5); b.position.set(0, 1.25, z); b.castShadow = true; g.add(b); }
    const top = bar(7.56); top.rotation.x = Math.PI / 2; top.position.set(0, 2.5, 0); top.castShadow = true; g.add(top);
    for (const z of [-3.72, 3.72]) { const b = bar(2.1, 0.025); b.position.set(2.0, 1.05, z); g.add(b); }
    // red: techo, fondo y lados, en una rejilla que se mueve cuando entra el balón
    const NU = 16, pts: number[] = [], uv: number[] = [], idx: number[] = [];
    const prof: [number, number][] = [[0.04, 2.46], [0.9, 2.4], [1.75, 2.12], [1.98, 1.4], [2.02, 0.7], [2.05, 0.02]];
    const grid = (P: (u: number, v: number) => [number, number, number], nu: number, nv: number, su: number, sv: number) => {
      const b = pts.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pts.push(...P(i / nu, j)); uv.push((i / nu) * su, (j / nv) * sv); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
    };
    grid((u, j) => [prof[j]![0], prof[j]![1], -3.68 + u * 7.36], NU, 5, 46, 26);
    for (const z of [-3.68, 3.68]) grid((u, j) => { const y = (j / 4) * 2.42; const d = y > 2.1 ? 1.75 * (1 - (y - 2.1) / 0.6) : 2.03; return [0.04 + u * d, y, z]; }, 5, 4, 13, 16);
    const geo = keep(new BufferGeometry());
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const net = new Mesh(geo, netMat);
    netMeshes.push({ geo, rest: new Float32Array(pts), k: 0 });
    g.add(net);
    g.position.set(s * (HL + 0.06), 0, 0);
    g.scale.x = s;
    root.add(g);
  }
  // banderines
  const flagMat = keep(new MeshLambertMaterial({ color: o.colors[0] ?? '#ff4040', side: DoubleSide }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const p = new Mesh(keep(new CylinderGeometry(0.025, 0.025, 1.5, 6)), post);
    p.position.set(x * HL, 0.75, z * HW);
    const f = new Mesh(keep(new PlaneGeometry(0.45, 0.32)), flagMat);
    f.position.set(x * HL + 0.23, 1.33, z * HW);
    root.add(p, f);
  }

  /* ---- vallas publicitarias (marcas inventadas) ---- */
  const ads: [string, string, string][] = [['FutSim', '#0f1a12', '#35e07f'], ['VOLTA MOTOR', '#0a3d91', '#ffffff'], [o.homeName, o.colors[0] ?? '#222222', '#ffffff'], ['Café Alameda', '#5a2d14', '#ffe2b0'], ['NUBELIA', '#ffffff', '#1a57d6'], ['Seguros Roble', '#0c5b3c', '#ffffff'], ['PIXELTEL', '#d3122f', '#ffffff'], ['Aguas del Moncayo', '#bfe7ff', '#0b3a66']];
  const adTex = keep(canvasTex(2048, 64, (g) => {
    ads.forEach(([t, bg, fg], i) => {
      g.fillStyle = bg;
      g.fillRect(i * 256, 0, 256, 64);
      g.fillStyle = fg;
      g.font = `800 ${t.length > 14 ? 26 : 34}px system-ui, Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, i * 256 + 128, 34, 236);
    });
  }));
  adTex.anisotropy = o.aniso;
  const boards = (len: number, x: number, z: number, ry: number) => {
    const t = adTex.clone();
    t.needsUpdate = true;
    t.repeat.set(len / 48, 1);
    keep(t);
    const m = new Mesh(keep(new PlaneGeometry(len, 0.95)), keep(new MeshBasicMaterial({ map: t, color: o.night ? '#e6e6e6' : '#d8d8d8' })));
    m.position.set(x, 0.5, z);
    m.rotation.y = ry;
    const back = new Mesh(keep(new BoxGeometry(len, 0.95, 0.12)), keep(new MeshLambertMaterial({ color: '#22262c' })));
    back.position.set(x - Math.sin(ry) * 0.08, 0.5, z - Math.cos(ry) * 0.08);
    back.rotation.y = ry;
    root.add(m, back);
  };
  boards(L + 6, 0, -HW - 5.2, 0);
  boards(W - 6, -HL - 6.8, 0, Math.PI / 2);
  boards(W - 6, HL + 6.8, 0, -Math.PI / 2);

  /* ---- gradas ---- */
  const rows = o.capacity > 55000 ? 34 : o.capacity > 32000 ? 27 : o.capacity > 18000 ? 20 : 13;
  const fillRate = 0.93;
  // tira de público: cada espectador ocupa 32 px (cabeza, cuerpo y a veces bufanda)
  const crowdTex = (seat: string) => canvasTex(2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    const casual = ['#e8e8e8', '#2b2f38', '#4b5563', '#7a2f2f', '#30486f', '#c9b48a', '#5d6b52', '#8a8f98', '#1c1f26', '#b9c4d0'];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 64; i++) {
      const x = i * 32 + 16 + (rnd() - 0.5) * 6, base = r * 64 + 64;
      // asiento
      g.fillStyle = seat;
      g.fillRect(i * 32 + 3, base - 22, 26, 22);
      if (rnd() > fillRate) continue;
      const h = 44 + rnd() * 10;
      const club = rnd() < (lum(o.colors[0]!) > 200 ? 0.3 : 0.5);
      g.fillStyle = club ? o.colors[rnd() < 0.72 ? 0 : 1]! : casual[Math.floor(rnd() * casual.length)]!;
      g.beginPath();
      g.roundRect(x - 11, base - h + 17, 22, h, 7);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(x - 11, base - 12, 22, 12);
      const skin = ['#eec3a0', '#e0ab85', '#c98e66', '#8d5d3f'][Math.floor(rnd() * 3.4)]!;
      g.fillStyle = skin;
      g.beginPath();
      g.arc(x, base - h + 9, 7.6, 0, 7);
      g.fill();
      g.fillStyle = ['#1b1410', '#3a2618', '#6b4a2c', '#a9a9a9', '#c49a55'][Math.floor(rnd() * 5)]!;
      g.beginPath();
      g.arc(x, base - h + 7, 7.8, Math.PI, 0);
      g.fill();
      if (rnd() < 0.12) { g.strokeStyle = skin; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 9, base - h + 24); g.lineTo(x - 13, base - h + 2); g.moveTo(x + 9, base - h + 24); g.lineTo(x + 13, base - h + 2); g.stroke(); }
      if (club && rnd() < 0.25) { g.fillStyle = o.colors[1]!; g.fillRect(x - 9, base - h + 16, 18, 5); }
    }
  });
  const seatCol = lum(o.colors[0]!) > 200 ? (lum(o.colors[1]!) > 200 ? '#54708f' : o.colors[1]!) : o.colors[0]!;
  const cTex = keep(crowdTex(seatCol));
  cTex.anisotropy = Math.min(4, o.aniso);
  const uni = { uT: { value: 0 }, uE: { value: 0 } };
  const crowdMat = keep(new MeshLambertMaterial({ map: cTex, alphaTest: 0.5, side: DoubleSide, color: o.night ? '#7d828c' : '#a9acb2' }));
  crowdMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uni.uT;
    sh.uniforms.uE = uni.uE;
    sh.vertexShader = 'uniform float uT; uniform float uE; attribute float aRow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float cw = position.x * 0.35 + position.z * 0.35 + aRow * 2.4;\n transformed.y += (0.02 + uE * 0.28) * abs(sin(uT * (2.0 + uE * 5.0) + cw));');
  };
  const concrete = keep(new MeshLambertMaterial({ color: o.night ? '#6c727c' : '#9aa0a8', side: DoubleSide }));
  const dark = keep(new MeshLambertMaterial({ color: '#2b3038', side: DoubleSide }));
  const roofMat = keep(new MeshLambertMaterial({ color: o.night ? '#39414d' : '#dfe4ea', side: DoubleSide }));
  const RH = 0.46, RD = 0.82; // alto y fondo de cada fila
  const cg = { pos: [] as number[], nor: [] as number[], uv: [] as number[], row: [] as number[], idx: [] as number[] };
  const side = (len: number, dist: number, ang: number, nrows: number, roof: boolean) => {
    // en local: el campo está hacia +z; las filas suben hacia -z
    const m4 = new Matrix4().makeRotationY(ang);
    const T = (x: number, y: number, z: number) => { const c = Math.cos(ang), s = Math.sin(ang); return [x * c + (z - dist) * s, y, -x * s + (z - dist) * c] as const; };
    void m4;
    const gap = Math.floor(nrows * 0.52);
    const shape: number[] = [], si: number[] = [];
    let y = 1.5, z = 0;
    const push = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      const b = shape.length / 3;
      shape.push(...T(x0, y0, z0), ...T(x1, y0, z0), ...T(x1, y1, z1), ...T(x0, y1, z1));
      si.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    push(-len / 2, 0, 0.35, len / 2, 1.5, 0.35);
    for (let r = 0; r < nrows; r++) {
      if (r === gap && nrows > 16) { push(-len / 2, y, z, len / 2, y, z - 2); z -= 2; push(-len / 2, y, z, len / 2, y + 2.6, z); y += 2.6; }
      push(-len / 2, y, z, len / 2, y, z - RD);
      // público de la fila
      const b = cg.pos.length / 3, w = len / (64 * 0.52), u0 = rnd(), v = Math.floor(rnd() * 4) / 4;
      const n = T(0, 0, 1), o0 = T(0, 0, 0);
      for (const [px, py, uu, vv] of [[-len / 2, 0, 0, 0], [len / 2, 0, w, 0], [len / 2, 1.14, w, 1], [-len / 2, 1.14, 0, 1]] as const) {
        const q = T(px, y + py - 0.02, z - 0.42);
        cg.pos.push(q[0], q[1], q[2]);
        cg.nor.push((n[0] - o0[0]) * 0.5, 0.86, (n[2] - o0[2]) * 0.5);
        cg.uv.push(u0 + uu, v + (vv ? 0.248 : 0.003));
        cg.row.push(r + u0);
      }
      cg.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      z -= RD;
      y += RH;
      push(-len / 2, y - RH, z, len / 2, y, z);
    }
    push(-len / 2, y, z, len / 2, y + 3.2, z);
    const g = keep(new BufferGeometry());
    g.setAttribute('position', new BufferAttribute(new Float32Array(shape), 3));
    g.setIndex(si);
    g.computeVertexNormals();
    const m = new Mesh(g, concrete);
    root.add(m);
    if (roof) {
      const rp: number[] = [], ri = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];
      const ry = y + 8.5;
      rp.push(...T(-len / 2 - 2, ry + 1.6, z * 0.18), ...T(len / 2 + 2, ry + 1.6, z * 0.18), ...T(len / 2 + 2, ry - 1, z - 4), ...T(-len / 2 - 2, ry - 1, z - 4));
      rp.push(...T(-len / 2 - 2, ry + 1.6, z * 0.18), ...T(len / 2 + 2, ry + 1.6, z * 0.18), ...T(len / 2 + 2, ry + 0.3, z * 0.18), ...T(-len / 2 - 2, ry + 0.3, z * 0.18));
      const rg = keep(new BufferGeometry());
      rg.setAttribute('position', new BufferAttribute(new Float32Array(rp), 3));
      rg.setIndex(ri);
      rg.computeVertexNormals();
      root.add(new Mesh(rg, roofMat));
      const bg = keep(new BufferGeometry());
      bg.setAttribute('position', new BufferAttribute(new Float32Array([...T(-len / 2, y + 3.2, z), ...T(len / 2, y + 3.2, z), ...T(len / 2, ry, z - 2), ...T(-len / 2, ry, z - 2)]), 3));
      bg.setIndex([0, 1, 2, 0, 2, 3]);
      bg.computeVertexNormals();
      root.add(new Mesh(bg, dark));
      // focos en el borde de la cubierta
      const lamps = Math.floor(len / 5);
      const im = new InstancedMesh(keep(new BoxGeometry(1.7, 0.28, 0.4)), keep(new MeshBasicMaterial({ color: o.night ? '#ffffff' : '#f4f1e4' })), lamps);
      const d = new Object3D();
      for (let i = 0; i < lamps; i++) { const q = T(-len / 2 + (i + 0.5) * 5, ry + 0.15, z * 0.18 + 0.3); d.position.set(q[0], q[1], q[2]); d.rotation.y = ang; d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
      keep(im);
      root.add(im);
    }
    return z;
  };
  side(L + 14, HW + 8.5, 0, rows, true);
  side(W + 12, HL + 10.5, Math.PI / 2, Math.max(9, Math.round(rows * 0.8)), true);
  side(W + 12, HL + 10.5, -Math.PI / 2, Math.max(9, Math.round(rows * 0.8)), true);
  side(L + 14, HW + 8.5, Math.PI, Math.min(14, rows), false);
  {
    const g = keep(new BufferGeometry());
    g.setAttribute('position', new BufferAttribute(new Float32Array(cg.pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(cg.nor), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(cg.uv), 2));
    g.setAttribute('aRow', new BufferAttribute(new Float32Array(cg.row), 1));
    g.setIndex(cg.idx);
    const m = new Mesh(g, crowdMat);
    m.frustumCulled = false;
    root.add(m);
  }
  // banquillos
  for (const x of [-14, 14]) {
    const b = new Mesh(keep(new BoxGeometry(9, 0.1, 1.6)), dark);
    b.position.set(x, 2.1, -HW - 6.6);
    void b;
  }

  return {
    sun,
    update(time, excite) {
      uni.uT.value = time;
      uni.uE.value = excite;
      for (const n of netMeshes) {
        if (n.k <= 0.002) continue;
        n.k *= 0.93;
        const p = n.geo.getAttribute('position') as BufferAttribute;
        for (let i = 0; i < p.count; i++) {
          const x = n.rest[i * 3]!, y = n.rest[i * 3 + 1]!, z = n.rest[i * 3 + 2]!;
          const w = Math.min(1, x / 2) * Math.exp(-((z * z) / 9)) * (1 - Math.abs(y - 1.1) / 3);
          p.setX(i, x + w * n.k * (0.55 + 0.45 * Math.cos(time * 16)));
        }
        p.needsUpdate = true;
      }
    },
    nets: { shake: (e, k) => { netMeshes[e]!.k = k; } },
    dispose() {
      for (const t of trash) t.dispose();
      scene.remove(root);
    },
  };
}
export type { Texture };
