/** «Cómo encaja»: qué aprovechas del rival y qué le regalas con lo que tienes puesto. Cambia al mover cualquier cosa. */
import { useMemo, useState } from 'react';
import { type FitPlayer, type Prof, FIT_KEYS, type FitKey, chances, fitOf, profile } from '../core/fit';
import { against, explain } from '../core/plan';
import type { Tactic } from '../core/tactics';

export interface RivalView { name: string; prof: Prof; hidden: FitKey[] }
const word = (v: number) => (v >= 1.6 ? 'muy bien' : v >= 0.6 ? 'bien' : v > -0.6 ? 'igualado' : v > -1.6 ? 'mal' : 'muy mal');
function Bar({ label, v }: { label: string; v: number }) {
  const w = Math.min(1, Math.abs(v) / 3) * 50;
  return (
    <div className="fitbar">
      <span>{label}</span>
      <i><b className={v >= 0 ? 'up' : 'dn'} style={v >= 0 ? { left: '50%', width: `${w}%` } : { right: '50%', width: `${w}%` }} /></i>
      <em className={v >= 0.6 ? 'yes' : v <= -0.6 ? 'no' : 'muted'}>{word(v)}</em>
    </div>
  );
}
export function FitBox({ t, squad, rival, open: start = false }: { t: Pick<Tactic, 'slots' | 'instr'>; squad: FitPlayer[]; rival: RivalView; open?: boolean }) {
  const [open, setOpen] = useState(start);
  const r = useMemo(() => {
    const c = chances(profile(t, squad), rival.prof);
    for (const k of rival.hidden) if (k === 'lado') c.L = c.C = c.R = 0; else c[k] = 0;
    const f = fitOf(t.instr, c);
    const list = FIT_KEYS.filter((k) => !rival.hidden.includes(k) && Math.abs(f.parts[k]) >= 0.2).sort((x, y) => Math.abs(f.parts[y]) - Math.abs(f.parts[x]));
    return {
      f, good: list.filter((k) => f.parts[k] > 0).map((k) => explain(k, t.instr, c, rival.prof)).filter((x) => x !== null).slice(0, 4),
      bad: list.filter((k) => f.parts[k] < 0).map((k) => against(k, t.instr, c)).slice(0, 4),
    };
  }, [t.slots, t.instr, squad, rival]);
  return (
    <section className="fitbox">
      <button className="fithead" aria-expanded={open} onClick={() => setOpen(!open)}><b>Encaje contra {rival.name}</b><span>{open ? 'Ocultar' : 'Ver por qué'}</span></button>
      <Bar label="Ataque" v={r.f.att} />
      <Bar label="Defensa" v={r.f.def} />
      {open && (
        <ul>
          {r.good.map((x) => <li key={x.t} className="yes"><b>{x.t}.</b> {x.why}</li>)}
          {r.bad.map((x) => <li key={x} className="no">{x}</li>)}
          {!r.good.length && !r.bad.length && <li>Nada que destacar: ni les haces daño ni se lo pones fácil.</li>}
          {rival.hidden.length > 0 && <li className="muted">{rival.hidden.length === 1 ? 'Hay algo' : `Hay ${rival.hidden.length} cosas`} de este rival que tu entrenador no sabe leer.</li>}
        </ul>
      )}
    </section>
  );
}
