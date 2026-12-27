import { Club3D } from '../src/ui/bloques/club3d';
const q = new URLSearchParams(location.search), n = Number(q.get('n') ?? 2);
const w = window as any; w.v = new Club3D(document.getElementById('c') as HTMLCanvasElement, { aforo: Number(q.get('aforo') ?? 5000), casa: ['#1f5fae', '#ffffff'], niveles: { shop: n, food: n, access: n, training: n, academy: n, scouting: n }, obras: q.get('obras') === '1', noche: q.get('noche') === '1', nombre: 'FC ITO' });
w.listo = true;
