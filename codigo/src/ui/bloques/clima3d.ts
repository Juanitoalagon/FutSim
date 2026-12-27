/** Lluvia y nieve en el 3D: todo el movimiento lo hace la tarjeta gráfica, así que cuesta casi nada. */
import * as THREE from 'three';
import type { Clima } from '../../core/weather';

export interface Ambiente { cielo: string; sol: number; luz: number; sombra: number; suelo: string; niebla: number }
/** Cómo cambia la luz: `sol`, `luz` y `sombra` multiplican lo normal. */
export const ambiente = (c: Clima, noche: boolean): Ambiente => ({
  sol: { cielo: noche ? '#0d141b' : '#a9c6d8', sol: 1, luz: 1, sombra: 1, suelo: '#ffffff', niebla: 0 },
  nubes: { cielo: noche ? '#10161c' : '#b7c2c8', sol: 0.62, luz: 1.08, sombra: 0.62, suelo: '#f1f6f2', niebla: 0 },
  lluvia: { cielo: noche ? '#10171c' : '#97a4ab', sol: 0.5, luz: 1, sombra: 0.42, suelo: '#c3d3cb', niebla: 0.35 },
  diluvio: { cielo: noche ? '#0e1418' : '#7e8a91', sol: 0.38, luz: 0.92, sombra: 0.3, suelo: '#adc0ba', niebla: 0.75 },
  nieve: { cielo: noche ? '#161d23' : '#c5ced3', sol: 0.6, luz: 1.12, sombra: 0.5, suelo: '#ffffff', niebla: 0.6 },
}[c]);

const caja = `uniform vec3 uC,uB,uV; uniform float uT;
vec3 lugar(vec3 r, vec3 v){ return mod(r*uB + v*uT - uC + uB*.5, uB) + uC - uB*.5; }`;
export class Cae {
  readonly grupo = new THREE.Group();
  private u = { uC: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(46, 40, 46) }, uV: { value: new THREE.Vector3() }, uT: { value: 0 }, uK: { value: 1 }, uH: { value: 500 } };
  constructor(clima: Clima, noche: boolean, calidad: number) {
    const nieve = clima === 'nieve', n = Math.round((nieve ? 1500 : clima === 'diluvio' ? 1900 : 950) * [1, 0.8, 0.55, 0.35][calidad]!), azar = () => Math.random();
    const mat = (vs: string, fs: string) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: caja + vs, fragmentShader: fs, transparent: true, depthWrite: false });
    const geo = (k: number, rep: number) => { const p = new Float32Array(k * rep * 3), q = new Float32Array(k * rep); for (let i = 0; i < k; i++) { const r = [azar(), azar(), azar()]; for (let j = 0; j < rep; j++) { p.set(r, (i * rep + j) * 3); q[i * rep + j] = rep > 1 ? j : azar(); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 1)); return g; };
    const mete = (o: THREE.Object3D) => { o.frustumCulled = false; o.renderOrder = 8; this.grupo.add(o); };
    if (nieve) {
      this.u.uV.value.set(1.1, -2.6, 0.5);
      mete(new THREE.Points(geo(n, 1), mat('attribute float q; uniform float uH,uK; void main(){ vec3 p=lugar(position,uV*(.7+q*.6)); p.x+=sin(uT*1.3+q*40.)*.5; p.z+=cos(uT*1.1+q*70.)*.4; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=p.y<0.?0.:clamp((.07+.07*q)*uK*uH/-m.z,1.2,16.); }', 'void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(1.,1.,1.,.92*smoothstep(.5,.2,d)); }')));
    } else {
      const f = clima === 'diluvio'; this.u.uV.value.set(f ? 5 : 2, f ? -26 : -21, f ? 2.5 : 1);
      const col = noche ? '.82,.9,1.' : '.93,.97,1.';
      mete(new THREE.LineSegments(geo(n, 2), mat(`attribute float q; uniform float uK; varying float vA; void main(){ vec3 p=lugar(position,uV)+uV*q*.028*uK; vA=p.y<0.?0.:.16+.34*q; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, `varying float vA; void main(){ gl_FragColor=vec4(${col},vA*${f ? '1.1' : '.95'}); }`)));
      // salpicaduras en el césped
      mete(new THREE.Points(geo(Math.round(n * 0.3), 1), mat('attribute float q; uniform float uH; varying float vL; void main(){ float t=uT*2.6+q*9.; vL=fract(t); vec3 r=vec3(fract(position.x+floor(t)*.377),0.,fract(position.z+floor(t)*.619)); vec3 p=lugar(r,vec3(0.)); p.y=.05; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp((.1+.3*vL)*uH/-m.z,1.,14.); }', 'varying float vL; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||d<.26) discard; gl_FragColor=vec4(.92,.97,1.,(1.-vL)*.5); }')));
    }
  }
  /** Coloca la lluvia entre la cámara y lo que mira. `alto`: puntos de pantalla que mide un metro a un metro. */
  mueve(t: number, cam: THREE.PerspectiveCamera, mira: THREE.Vector3, alto: number) {
    const D = cam.position.distanceTo(mira), b = D > 32 ? 46 : 24, u = this.u;
    u.uT.value = t; u.uB.value.set(b, b * 0.9, b); u.uK.value = D > 32 ? 1 + (D - 32) / 60 : 0.8; u.uH.value = alto;
    u.uC.value.copy(cam.position).lerp(mira, D > 32 ? Math.max(0.5, 1 - 22 / D) : 0.55);
  }
  dispose() { this.grupo.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); }
}
