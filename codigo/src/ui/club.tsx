/** Portada del club: el estadio en 3D con lo que tiene alrededor. Cada cosa se toca para ver qué da y mejorarla. */
import { useEffect, useRef, useState } from 'react';
import { call } from '../db/client';
import { FACILITY } from '../core/career';
import { Loading, money, notifyChange, Toast, useData, f0 } from './kit';
import { Dots } from './career';
import type { Club3D, Sitio } from './bloques/club3d';

type Fi = ReturnType<typeof import('../core/finance').financeView>;
const ICON: Record<Sitio, string> = { stadium: '🏟️', shop: '👕', food: '🍔', access: '🅿️', training: '🏃', academy: '🌱', scouting: '🔭' };
const SHORT: Record<Sitio, string> = { stadium: 'Estadio', shop: 'Tienda', food: 'Bares', access: 'Accesos', training: 'Ciudad deportiva', academy: 'Cantera', scouting: 'Ojeadores' };
const year = (x: number) => `${money(x)} al año`;

export function StadiumView({ data, casa, name, sel, onSel, children }: { data: Fi; casa: [string, string]; name: string; sel: Sitio | null; onSel: (s: Sitio | null) => void; children?: React.ReactNode }) {
  const cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false), [ready, setReady] = useState(false);
  const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  const key = `${data.capacity}|${data.facilities.map((f) => f.level).join()}|${!!data.works}|${dark}|${casa.join()}`;
  useEffect(() => {
    let v: Club3D | null = null, off = false;
    setReady(false);
    import('./bloques/club3d').then(async (M) => {
      const { hay3d } = await import('./bloques/vista');
      if (off || !cv.current) return;
      if (!hay3d()) return setFlat(true);
      const lv = Object.fromEntries(data.facilities.map((f) => [f.k, f.level])) as ConstructorParameters<typeof M.Club3D>[1]['niveles'];
      v = new M.Club3D(cv.current, { aforo: data.capacity, casa, niveles: lv, obras: !!data.works, noche: dark, nombre: name.toUpperCase() });
      v.onPins = (ps) => { const el = box.current; if (!el) return; const W = el.clientWidth, H = el.clientHeight; for (const p of ps) { const b = el.querySelector<HTMLElement>(`[data-k="${p.k}"]`); if (b) { const w = b.offsetWidth / 2 + 4; b.style.transform = `translate(${Math.max(w, Math.min(W - w, p.x))}px, ${Math.max(22, Math.min(H - 6, p.y))}px) translate(-50%, -100%)`; b.style.visibility = p.ok ? 'visible' : 'hidden'; } } };
      setReady(true);
    }).catch(() => { if (!off) setFlat(true); });
    return () => { off = true; v?.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const pins: Sitio[] = ['stadium', 'shop', 'food', 'access', 'training', 'academy', 'scouting'];
  return (
    <div className={`est3d ${flat ? 'flat' : ''}`} ref={box}>
      {!flat && <canvas key={key} ref={cv} aria-label={`Estadio de ${name}`} />}
      {pins.map((k) => { const n = data.facilities.find((f) => f.k === k)?.level; return <button key={k} data-k={k} className={`pin ${sel === k ? 'on' : ''}`} style={flat ? undefined : { visibility: 'hidden' }} aria-label={SHORT[k]} onClick={() => onSel(sel === k ? null : k)}><i>{ICON[k]}</i>{n !== undefined && <b>{n}</b>}</button>; })}
      {!ready && !flat && <p className="muted small">Montando el estadio…</p>}
      {children}
    </div>
  );
}

/** Estadio, qué se puede mejorar y cuánto da. */
export function StadiumHome({ casa, name }: { casa: [string, string]; name: string }) {
  const { data, error } = useData<Fi>('finance', {}, []);
  const [sel, setSel] = useState<Sitio | null>(null), [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null), [busy, setBusy] = useState(false);
  if (!data) return <Loading error={error} />;
  const pay = async (op: string, args: unknown) => { setBusy(true); const r = await call<{ ok: boolean; msg: string }>(op as never, args as never).catch((e: Error) => ({ ok: false, msg: e.message })); setBusy(false); setMsg({ t: r.msg, ok: r.ok }); notifyChange(); };
  const x = sel && sel !== 'stadium' ? data.facilities.find((f) => f.k === sel) : null;
  return (
    <>
      <StadiumView data={data} casa={casa} name={name} sel={sel} onSel={(s) => { setMsg(null); setSel(s); }}>
        <div className="estcap"><b>{f0(data.capacity)}</b><small>asientos{data.works ? ` · obras: +${f0(data.works.cap)} en ${data.works.days} días` : ''}</small></div>
      </StadiumView>
      {sel === 'stadium' && (
        <section className="sitio">
          <div className="sh"><h3>Estadio</h3><span className="small muted">En caja {money(data.budget)}</span></div>
          <p className="small">Caben {f0(data.capacity)} y a un partido normal querrían ir unas {f0(data.demand)} personas.{data.demand > data.capacity ? ' Se queda gente fuera: ampliar se paga solo.' : data.demand < data.capacity * 0.8 ? ' Ahora sobran asientos.' : ''}</p>
          {data.works ? <p className="small">🏗️ Obras en marcha: {f0(data.works.cap)} asientos más en {data.works.days} días.</p> : <button disabled={busy || data.stadium.cost > data.budget} onClick={() => pay('expandStadium', {})}>Ampliar {f0(data.stadium.seats)} asientos · {money(data.stadium.cost)}</button>}
          {!data.works && data.stadium.cost > data.budget && <p className="small muted">Te faltan {money(data.stadium.cost - data.budget)}.</p>}
        </section>
      )}
      {x && (
        <section className="sitio">
          <div className="sh"><h3>{FACILITY[x.k].name}</h3><Dots n={x.level} /></div>
          <p className="small">{FACILITY[x.k].desc}</p>
          {x.gives !== null && x.level > 0 && <p className="small">Ahora da unos {year(x.gives)}.</p>}
          {x.cost === null ? <p className="small good">Ya está al máximo.</p> : <button disabled={busy || x.cost > data.budget} onClick={() => pay('upgradeFacility', { k: x.k })}>{x.level ? `Subir al nivel ${x.level + 1}` : 'Construir'} · {money(x.cost)}</button>}
          {x.cost !== null && <p className="small muted">{x.cost > data.budget ? `Te faltan ${money(x.cost - data.budget)}. ` : `En caja tienes ${money(data.budget)}. `}{x.more ? `Daría unos ${year(x.more)} más.` : x.k === 'access' ? 'Ahora mismo el campo ya se llena: solo se notaría si amplías.' : ''}</p>}
        </section>
      )}
      {!sel && <p className="esthint">Toca un icono para ver qué da y mejorarlo. Gira el estadio con el dedo.</p>}
      <Toast text={msg?.t ?? null} ok={msg?.ok} />
    </>
  );
}
