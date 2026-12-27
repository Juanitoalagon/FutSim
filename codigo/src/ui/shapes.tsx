/** Planes rápidos y formas del equipo con balón y sin él, con su dibujo en pequeño. */
import { useState } from 'react';
import { type Instructions, PLANS, type PlanKey, SHAPE_ATT, SHAPE_DEF, type ShapeAtt, type ShapeDef, type Slot, phaseSlots, slotPos } from '../core/tactics';

const KEYS = Object.keys(PLANS) as Exclude<PlanKey, 'mio'>[];
export function PlanChips({ now, mine, onPick }: { now: PlanKey | null; mine?: boolean; onPick: (k: PlanKey) => void }) {
  return (
    <div className="planchips" role="group" aria-label="Planes rápidos">
      {mine && <button className={now === 'mio' ? 'on' : ''} onClick={() => onPick('mio')}><i>📋</i><b>Mi plan</b></button>}
      {KEYS.map((k) => <button key={k} className={now === k ? 'on' : ''} onClick={() => onPick(k)}><i>{PLANS[k].icon}</i><b>{PLANS[k].name}</b></button>)}
    </div>
  );
}

/** El campo en pequeño: dónde se coloca cada uno en esa fase. Los que se mueven de su sitio, en color. */
function Mini({ slots, I, att }: { slots: Slot[]; I: Pick<Instructions, 'shapeAtt' | 'shapeDef'>; att: boolean }) {
  const p = phaseSlots(slots, I, att);
  // dos en el mismo sitio se dibujan uno al lado del otro
  const seen = new Map<string, number>();
  return (
    <svg viewBox="0 0 68 60" className="minip" aria-hidden>
      <rect x="0.5" y="0.5" width="67" height="59" rx="4" className="mbg" />
      <path d="M0.500 30H67.500M20 0.500V9H48V0.500M20 59.500V51H48V59.500" className="mln" />
      {p.map((s, i) => {
        const k = `${s.row}${s.col}`, n = seen.get(k) ?? 0;
        seen.set(k, n + 1);
        const o = slots[i]!, moved = o.row !== s.row || o.col !== s.col;
        return <circle key={i} cx={8 + s.col * 13 + n * 6} cy={55 - s.row * 9.6} r={moved ? 3.6 : 3} className={moved ? 'mv' : 'st'} />;
      })}
    </svg>
  );
}
export function ShapePicker({ kind, slots, I, onPick }: { kind: 'att' | 'def'; slots: Slot[]; I: Instructions; onPick: (o: Partial<Instructions>) => void }) {
  const list = kind === 'att' ? SHAPE_ATT : SHAPE_DEF, cur = (kind === 'att' ? I.shapeAtt : I.shapeDef) ?? 'base';
  const keys = Object.keys(list) as (ShapeAtt & ShapeDef)[];
  const same = (k: string) => k !== 'base' && phaseSlots(slots, kind === 'att' ? { shapeAtt: k as ShapeAtt } : { shapeDef: k as ShapeDef }, kind === 'att').every((s, i) => s.row === slots[i]!.row && s.col === slots[i]!.col);
  return (
    <div className="shapes">
      <div className="tl"><span>{kind === 'att' ? 'Forma con balón' : 'Forma sin balón'}</span></div>
      <div className="shaperow">
        {keys.map((k) => (
          <button key={k} className={cur === k ? 'on' : ''} disabled={same(k)} onClick={() => onPick(kind === 'att' ? { shapeAtt: k } : { shapeDef: k })}>
            <Mini slots={slots} I={kind === 'att' ? { shapeAtt: k } : { shapeDef: k }} att={kind === 'att'} />
            <b>{(list as Record<string, [string, string]>)[k]![0]}</b>
          </button>
        ))}
      </div>
      <p className="small muted">{(list as Record<string, [string, string]>)[cur]![1]}</p>
    </div>
  );
}

const DOWN: Record<string, string> = { CB: 'de central', LB: 'de lateral', RB: 'de lateral', LWB: 'de carrilero', RWB: 'de carrilero', CDM: 'de mediocentro', CM: 'al medio', LM: 'arriba por la izquierda', RM: 'arriba por la derecha', LW: 'de extremo', RW: 'de extremo', CAM: 'de mediapunta', ST: 'de delantero', CF: 'de delantero' };
/** Quién se mueve y a dónde, con nombres: «Casado, de central · Balde, de extremo». */
export function whoMoves(slots: Slot[], I: Pick<Instructions, 'shapeAtt' | 'shapeDef'>, att: boolean, name: (pid: number) => string | undefined): string {
  return phaseSlots(slots, I, att).flatMap((s, i) => { const o = slots[i]!, p = slotPos(s), nm = o.pid !== null ? name(o.pid) : undefined; return nm && p !== slotPos(o) ? [`${nm}, ${DOWN[p] ?? p}`] : []; }).join(' · ');
}
/** Los ajustes de sitio de un toque: el medio de quinto central, los laterales de extremos… */
export function ShapeQuick({ slots, I, name, onPick }: { slots: Slot[]; I: Instructions; name: (pid: number) => string | undefined; onPick: (o: Partial<Instructions>) => void }) {
  const [att, setAtt] = useState(false);
  const list = (att ? SHAPE_ATT : SHAPE_DEF) as Record<string, [string, string]>, cur = (att ? I.shapeAtt : I.shapeDef) ?? 'base';
  const of = (k: string) => (att ? { shapeAtt: k as ShapeAtt } : { shapeDef: k as ShapeDef });
  const same = (k: string) => k !== 'base' && phaseSlots(slots, of(k), att).every((s, i) => s.row === slots[i]!.row && s.col === slots[i]!.col);
  const who = whoMoves(slots, of(cur), att, name);
  return (
    <div className="squick">
      <div className="seg"><button className={att ? '' : 'on'} onClick={() => setAtt(false)}>Al defender</button><button className={att ? 'on' : ''} onClick={() => setAtt(true)}>Al atacar</button></div>
      <div className="shaperow">
        {Object.keys(list).filter((k) => !same(k)).map((k) => (
          <button key={k} className={cur === k ? 'on' : ''} onClick={() => onPick(of(k))}><Mini slots={slots} I={of(k)} att={att} /><b>{list[k]![0]}</b></button>
        ))}
      </div>
      <p className="small muted">{who ? `${who}.` : list[cur]![1]}</p>
    </div>
  );
}
