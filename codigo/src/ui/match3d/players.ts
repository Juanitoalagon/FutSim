/** Modelo del jugador: geometría con huesos, textura de su equipación y peinado. */
import { Bone, BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearMipmapLinearFilter, Matrix4, MeshStandardMaterial, Skeleton, SkinnedMesh, SRGBColorSpace, Vector3 } from 'three';
import type { Kit } from '../../core/clubs';
import { BODY, BODY_B64 } from './body';

const bin = (() => {
  const s = atob(BODY_B64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
})();
const BASE = ['head', 'arm', 'hand', 'leg', 'sock', 'boot', 'shirt', 'shorts'];
const cache = new Map<string, BufferGeometry>();
function geometry(hair: number, beard: boolean): BufferGeometry {
  const key = `${hair}|${beard}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const names = [...BASE, ...(hair >= 0 ? [`hair${hair}`] : []), ...(beard ? ['beard'] : [])];
  const nv = names.reduce((s, n) => s + BODY.parts[n]![0]!, 0), ni = names.reduce((s, n) => s + BODY.parts[n]![1]!, 0);
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), uv = new Uint16Array(nv * 2), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), idx = new Uint16Array(ni);
  let v0 = 0, i0 = 0;
  for (const n of names) {
    const [v, i, op, on, ou, oo, ow, oi] = BODY.parts[n]! as [number, number, number, number, number, number, number, number];
    const P = new Int16Array(bin, op, v * 3);
    for (let k = 0; k < v * 3; k++) pos[v0 * 3 + k] = P[k]! / 8000;
    nor.set(new Int8Array(bin, on, v * 4), v0 * 4);
    uv.set(new Uint16Array(bin, ou, v * 2), v0 * 2);
    si.set(new Uint8Array(bin, oo, v * 4), v0 * 4);
    sw.set(new Uint8Array(bin, ow, v * 4), v0 * 4);
    const I = new Uint16Array(bin, oi, i);
    for (let k = 0; k < i; k++) idx[i0 + k] = I[k]! + v0;
    v0 += v;
    i0 += i;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 4, true));
  g.setAttribute('uv', new BufferAttribute(uv, 2, true));
  g.setAttribute('skinIndex', new BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new BufferAttribute(sw, 4, true));
  g.setIndex(new BufferAttribute(idx, 1));
  cache.set(key, g);
  return g;
}

export const SKINS = ['#f0c8a8', '#e2b08a', '#cd946c', '#a8734e', '#7c5136', '#54362a'];
export const HAIRS = ['#17110d', '#2b1c13', '#4a3020', '#7a5230', '#b98d4f', '#d9b978'];

export interface Look {
  skin: number;
  hair: number;
  hairStyle: number;
  beard: boolean;
  boots: string;
}
/** Aspecto inventado pero estable: sale del jugador y de lo habitual en su país (no imita a nadie). */
export function lookOf(id: number, nat: string | undefined): Look {
  let h = (id * 2654435761) >>> 0;
  const r = () => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return h / 4294967296; };
  const n = nat ?? '';
  const dark = /^(SN|NG|GH|CI|CM|ML|CD|GN|BF|TG|BJ|GM|SL|LR|AO|MZ|ZM|ZW|KE|UG|GA|CG|GQ|GW|CV|JM|HT|TT|CW|SR|BI|RW|TZ|MG|NE|TD|CF|KM|SO|ET|SS|GP|MQ|GF|BB|GD)$/.test(n) ? 0.92
    : /^(FR|GB-ENG|ENG|GB|NL|BE|BR|US|PT|CA|DO|CO|EC|HN|CR|PA|ZA|CU|VE|CH)$/.test(n) ? 0.42 : /^(DE|DK|SE|NO|AT|IT|ES|GB-WLS|IE|FI|PE)$/.test(n) ? 0.09 : 0.03;
  const mid = /^(MA|DZ|TN|EG|TR|SA|IR|IQ|SY|JO|LB|PS|LY|AE|QA|IN|PK|BR|CO|EC|VE|MX|PE|BO|PY|HN|CR|PA|DO|CU|UZ|ID|TH|PH)$/.test(n) ? 0.6 : /^(ES|IT|PT|GR|AR|UY|CL|CY|AL|XK|MT)$/.test(n) ? 0.22 : 0.05;
  const u = r();
  const skin = u < dark ? (r() < 0.55 ? 4 : r() < 0.6 ? 5 : 3) : u < dark + mid * (1 - dark) ? (r() < 0.65 ? 2 : 3) : r() < 0.55 ? 0 : 1;
  const blond = /^(SE|NO|DK|FI|IS|DE|NL|PL|CZ|UA|RU|AT|LT|LV|EE|BY|SK)$/.test(n) ? 0.42 : 0.12;
  const hair = skin >= 3 ? (r() < 0.93 ? 0 : 4) : skin === 2 ? (r() < 0.8 ? 0 : 1) : r() < blond ? (r() < 0.5 ? 4 : 5) : 1 + Math.floor(r() * 3);
  const z = r();
  const hairStyle = z < 0.07 ? -1 : z < 0.4 ? 0 : z < 0.74 ? 1 : z < (skin >= 3 ? 0.92 : 0.82) ? 2 : z < 0.95 ? 3 : 4;
  return { skin, hair, hairStyle, beard: r() < 0.38, boots: ['#f4f4f4', '#ff5a36', '#141414', '#e8ff3c', '#35c8ff', '#ff4fa3'][Math.floor(r() * 6)]! };
}

function shade(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))))).join(',')})`;
}
const lum = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.299 + parseInt(hex.slice(3, 5), 16) * 0.587 + parseInt(hex.slice(5, 7), 16) * 0.114;

export interface KitLook { shirt: string; shirt2: string; shorts: string; socks: string; pattern: Kit['pattern'] | 'solid'; gk?: boolean }

/** Pinta la textura: arriba, camiseta por delante y por detrás; abajo, piel, pantalón, medias, botas, pelo y cara. */
function paint(size: number, k: KitLook, L: Look, num: number, name: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const S = size, top = S * 0.86; // la camiseta ocupa v de 0.14 a 1
  const skin = SKINS[L.skin]!, hair = HAIRS[L.hair]!;
  for (const side of [0, 1]) {
    const x0 = (side * S) / 2, w = S / 2;
    g.save();
    g.beginPath();
    g.rect(x0, 0, w, top);
    g.clip();
    g.fillStyle = k.shirt;
    g.fillRect(x0, 0, w, top);
    g.fillStyle = k.shirt2;
    // el tronco ocupa el centro: x de 0.2 a 0.8 (el resto son las mangas)
    if (k.pattern === 'stripes') for (let i = -3; i <= 3; i++) g.fillRect(x0 + w * (0.5 + i * 0.17 - 0.0425), 0, w * 0.085, top);
    if (k.pattern === 'hoops') for (let i = 0; i < 5; i++) g.fillRect(x0, top * (0.1 + i * 0.2), w, top * 0.1);
    if (k.pattern === 'halves') g.fillRect(side ? x0 : x0 + w / 2, 0, w / 2, top);
    if (k.pattern === 'sash') {
      g.beginPath();
      const m = side ? -1 : 1, cx = x0 + w / 2;
      g.moveTo(cx - m * w * 0.3, 0); g.lineTo(cx - m * w * 0.12, 0); g.lineTo(cx + m * w * 0.34, top); g.lineTo(cx + m * w * 0.14, top);
      g.fill();
    }
    // cuello y ribete
    const trim = k.pattern === 'solid' ? k.shirt2 : lum(k.shirt) > 140 ? '#20242c' : '#f2f2f2';
    g.fillStyle = trim;
    g.beginPath();
    g.ellipse(x0 + w / 2, top * (side ? 0.045 : 0.075), w * 0.15, top * 0.075, 0, 0, 7);
    g.fill();
    g.globalAlpha = 0.9;
    g.fillRect(x0 + w * 0.06, 0, w * 0.025, top * 0.5);
    g.fillRect(x0 + w * 0.915, 0, w * 0.025, top * 0.5);
    g.globalAlpha = 1;
    // sombras suaves de los pliegues
    const gr = g.createLinearGradient(x0 + w * 0.2, 0, x0 + w * 0.8, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0.20)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.20)');
    g.fillStyle = gr;
    g.fillRect(x0, 0, w, top);
    // dorsal
    const busy = k.pattern !== 'solid' && k.pattern !== 'sash';
    const ink = busy ? (lum(k.shirt) + lum(k.shirt2) > 300 ? '#10131a' : '#ffffff') : lum(k.shirt) > 150 ? '#10131a' : '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const txt = (t: string, x: number, y: number, px: number) => {
      g.font = `800 ${px}px system-ui, Arial, sans-serif`;
      if (busy) { g.lineWidth = px * 0.22; g.strokeStyle = ink === '#ffffff' ? '#10131a' : '#ffffff'; g.strokeText(t, x, y); }
      g.fillStyle = ink;
      g.fillText(t, x, y);
    };
    if (side) {
      if (num) txt(String(num), x0 + w / 2, top * 0.46, S * 0.17);
      const nm = name.toUpperCase().slice(0, 12);
      txt(nm, x0 + w / 2, top * 0.245, S * Math.min(0.045, 0.34 / Math.max(5, nm.length)));
    } else {
      if (num) txt(String(num), x0 + w * 0.4, top * 0.36, S * 0.06);
      g.fillStyle = trim;
      g.beginPath();
      g.arc(x0 + w * 0.62, top * 0.33, S * 0.018, 0, 7);
      g.fill();
    }
    g.restore();
  }
  // tira de abajo: 8 cuadros
  const q = S / 8, y0 = top;
  const box = (i: number, col: string) => { g.fillStyle = col; g.fillRect(i * q, y0, q + 1, S - y0); };
  box(0, skin);
  box(1, k.gk ? k.shirt : skin);
  box(2, k.gk ? '#f3f3f3' : skin);
  box(3, k.shorts);
  g.fillStyle = lum(k.shorts) > 140 ? shade(k.shorts, -0.35) : shade(k.shorts, 0.35);
  g.fillRect(3 * q + q * 0.7, y0, q * 0.3, S - y0);
  box(4, k.socks);
  g.fillStyle = lum(k.socks) > 140 ? k.shirt2 : shade(k.socks, 0.6);
  g.fillRect(4 * q + q * 0.7, y0, q * 0.3, S - y0);
  box(5, L.boots);
  box(6, hair);
  // cara (v de 0 a 1/8)
  box(7, skin);
  const fy = S - q, fx = 7 * q;
  const X = (u: number) => fx + u * q, Y = (v: number) => fy + (1 - v) * q; // u, v en 0..1 (v hacia arriba)
  g.fillStyle = shade(skin, -0.28);
  g.globalAlpha = 0.5;
  g.fillRect(X(0.02), Y(0.02), 0, 0);
  g.beginPath(); g.ellipse(X(0.34), Y(0.52), q * 0.085, q * 0.05, 0, 0, 7); g.ellipse(X(0.66), Y(0.52), q * 0.085, q * 0.05, 0, 0, 7); g.fill();
  g.globalAlpha = 1;
  for (const u of [0.345, 0.655]) {
    g.fillStyle = '#f7f5f2'; g.beginPath(); g.ellipse(X(u), Y(0.515), q * 0.055, q * 0.026, 0, 0, 7); g.fill();
    g.fillStyle = L.skin < 2 && L.hair > 3 ? '#4d7390' : '#2a1a12'; g.beginPath(); g.arc(X(u), Y(0.515), q * 0.024, 0, 7); g.fill();
    g.fillStyle = L.hair > 3 ? shade(hair, -0.35) : hair; g.beginPath(); g.ellipse(X(u), Y(0.6), q * 0.08, q * 0.018, u < 0.5 ? -0.12 : 0.12, 0, 7); g.fill();
  }
  g.fillStyle = L.skin >= 3 ? '#5e3226' : '#b56a5c';
  g.beginPath(); g.ellipse(X(0.5), Y(0.285), q * 0.1, q * 0.022, 0, 0, 7); g.fill();
  if (L.beard) { g.fillStyle = hair; g.globalAlpha = 0.35; g.fillRect(X(0.12), Y(0.34), q * 0.76, q * 0.3); g.globalAlpha = 1; g.fillStyle = L.skin >= 3 ? '#5e3226' : '#b56a5c'; g.beginPath(); g.ellipse(X(0.5), Y(0.285), q * 0.1, q * 0.022, 0, 0, 7); g.fill(); }
  return c;
}

const ROOT = BODY.bones.map((b) => new Vector3(...(b[2] as [number, number, number])));
export const HIPS = ROOT[0]!.clone();
const INV = ROOT.map((p) => new Matrix4().makeTranslation(-p.x, -p.y, -p.z));

export class Footballer {
  readonly group = new Group();
  readonly bones: Bone[] = [];
  readonly mesh: SkinnedMesh;
  private tex: CanvasTexture;
  private mat: MeshStandardMaterial;
  constructor(kit: KitLook, look: Look, num: number, name: string, heightCm: number, texSize: number, aniso: number) {
    BODY.bones.forEach((b, i) => {
      const bone = new Bone();
      const p = ROOT[i]!, par = b[1];
      bone.position.copy(par >= 0 ? p.clone().sub(ROOT[par]!) : p);
      this.bones.push(bone);
      if (par >= 0) this.bones[par]!.add(bone);
    });
    this.tex = new CanvasTexture(paint(texSize, kit, look, num, name));
    this.tex.colorSpace = SRGBColorSpace;
    this.tex.anisotropy = aniso;
    this.tex.minFilter = LinearMipmapLinearFilter;
    this.mat = new MeshStandardMaterial({ map: this.tex, roughness: 0.78, metalness: 0 });
    // algo más nítida de lejos: las rayas no se funden en un solo color
    this.mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -1.4);'); };
    this.mat.customProgramCacheKey = () => 'futbolista';
    this.mesh = new SkinnedMesh(geometry(look.hairStyle, look.beard), this.mat);
    this.mesh.add(this.bones[0]!);
    this.mesh.bind(new Skeleton(this.bones, INV), new Matrix4());
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    const s = Math.max(1.6, Math.min(2.06, heightCm / 100)) / 1.8;
    this.group.scale.set(s * (heightCm > 190 ? 1.01 : 1), s, s);
    this.group.add(this.mesh);
  }
  dispose() {
    this.tex.dispose();
    this.mat.dispose();
    this.mesh.skeleton.dispose();
  }
}
