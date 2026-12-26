/**
 * El campo de la pizarra: once arriba, banquillo debajo y, más abajo, los no convocados.
 * Se puede arrastrar o tocar: a otra zona (mueve el puesto), sobre un compañero (se cambian el
 * sitio) o sobre alguien de fuera (sustitución). La misma pieza sirve en Táctica y en los cambios.
 */
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { type Kit, gkKitFor } from '../core/clubs';
import { zonePos } from '../core/attributes';
import { ROLE, type Slot, type SquadPlayer, bestRole, roleRating, rolesFor, slotPos, zoneMap } from '../core/tactics';
import { Ovr, Shirt, posEs } from './kit';

export interface BP extends SquadPlayer {
  shirt: number | null;
  /** Avisos junto al nombre: tarjetas, lesión… */
  tag?: string;
  /** No se puede tocar (ya sustituido, expulsado). */
  locked?: string;
  note?: number;
}
export type Pick = { slot: number } | { pid: number };

const last = (s: string) => s.replace(/^(\p{L}\.\s*)+/u, '');
const rc = (v: number) => (v >= 85 ? 'o4' : v >= 78 ? 'o3' : v >= 70 ? 'o2' : v >= 62 ? 'o1' : 'o0');
/** Color de la nota: de rojo a verde. */
const nc = (v: number) => (v >= 7.5 ? 'n3' : v >= 6.7 ? 'n2' : v >= 6 ? 'n1' : 'n0');
const cell = (row: number, col: number): CSSProperties => ({ left: `${10.6 + col * 19.7}%`, top: `${91 - row * 16.4}%` });

/** Roles posibles en su puesto, con lo que rinde en cada uno. */
export function RolePicker({ p, slot, onPick }: { p: SquadPlayer; slot: Slot; onPick: (role: string) => void }) {
  const pos = slotPos(slot);
  return (
    <div className="rolescroll">
      {rolesFor(pos).map((r) => (
        <button key={r.key} className={slot.role === r.key ? 'on' : ''} onClick={() => onPick(r.key)}>
          <Ovr v={roleRating(p.attrs, p.positions, pos, r.key, p.foot, p.weak_foot)} /> <b>{r.name}</b><small>{r.desc}</small>
        </button>
      ))}
    </div>
  );
}
/** Dos puestos se cambian el jugador; si el rol del puesto no le va, se busca el suyo. */
export function swapPids(slots: Slot[], a: number, b: number, by: Map<number, SquadPlayer>): Slot[] {
  const put = (s: Slot, pid: number | null) => ({ ...s, pid, role: pid === null ? s.role : bestRole(by.get(pid), slotPos(s), s.role) });
  return slots.map((s, i) => (i === a ? put(s, slots[b]!.pid) : i === b ? put(s, slots[a]!.pid) : s));
}

export function PitchLines() {
  // áreas y círculos a escala (68 m de ancho); solo se acorta el centro para que quepa el banquillo debajo
  const H = 88, y = (v: number) => H - v;
  const box = (f: (v: number) => number, sweep: 0 | 1) => `M13.840 ${f(0)}V${f(16.5)}H54.160V${f(0)}M24.840 ${f(0)}V${f(5.5)}H43.160V${f(0)}M26.690 ${f(16.5)}A9.150 9.150 0 0 ${sweep} 41.310 ${f(16.5)}M30.340 ${f(0)}V${f(-1.6)}H37.660V${f(0)}`;
  return (
    <svg className="plines" viewBox="-2.5 -2.5 73 93" preserveAspectRatio="none" aria-hidden>
      <g fill="none" stroke="#fff" strokeOpacity="0.34" strokeWidth="0.4">
        <rect x="0" y="0" width="68" height={H} />
        <path d={`M0 ${H / 2}H68${box((v) => v, 0)}${box(y, 1)}`} />
        <circle cx="34" cy={H / 2} r="9.150" />
      </g>
    </svg>
  );
}

export function LineupBoard({ slots, players, bench, rest, kit, gkKit, busy, onMove, onSwap, onPut, onBench, sel, setSel, restLocked, marks, panel, benchTitle = 'Banquillo', restTitle = 'No convocados', emptyRest }: {
  slots: Slot[];
  players: Map<number, BP>;
  bench: number[];
  rest: number[];
  kit: Kit;
  gkKit?: Kit;
  busy?: boolean;
  onMove: (slot: number, row: number, col: number) => void;
  onSwap: (a: number, b: number) => void;
  /** Un jugador de fuera entra en ese puesto. */
  onPut: (slot: number, pid: number) => void;
  /** Cambio entre banquillo y no convocados. */
  onBench?: (benchPid: number, restPid: number) => void;
  sel: Pick | null;
  setSel: (p: Pick | null) => void;
  restLocked?: boolean;
  marks?: Map<number, 'in' | 'out'>;
  panel?: ReactNode;
  benchTitle?: string;
  restTitle?: string;
  emptyRest?: string;
}) {
  const field = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ pick: Pick; x: number; y: number; over: string | null } | null>(null);
  const live = useRef<{ pick: Pick; x0: number; y0: number; on: boolean; timer: number; id: number; moved: boolean } | null>(null);
  const gk = useMemo(() => gkKit ?? gkKitFor([kit.shirt, kit.shirt2]), [kit, gkKit]);
  const pidOf = (p: Pick | null) => (!p ? null : 'pid' in p ? p.pid : slots[p.slot]?.pid ?? null);
  const active = drag?.pick ?? sel;
  const actP = players.get(pidOf(active) ?? -1);
  const zones = useMemo(() => (actP ? zoneMap(actP.attrs, actP.positions, actP.foot, actP.weak_foot) : null), [actP]);
  const zv = (row: number, col: number) => zones?.find((z) => z.row === row && z.col === col);
  const rate = (p: BP, s: Slot) => roleRating(p.attrs, p.positions, slotPos(s), s.role, p.foot, p.weak_foot);

  /** Dónde se suelta: «s3» puesto, «z2-1» zona libre, «p123» jugador de fuera. */
  const hit = (x: number, y: number): string | null => {
    const r = field.current!.getBoundingClientRect();
    if (x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 6) {
      const u = ((x - r.left) / r.width) * 100, v = ((y - r.top) / r.height) * 100;
      let best: string | null = null, bd = 1.05;
      for (let row = 0; row < 6; row++) for (let col = 0; col < 5; col++) {
        if (!zonePos(row, col)) continue;
        const d = Math.hypot((u - (10.6 + col * 19.7)) / 14, (v - (91 - row * 16.4)) / 11);
        if (d < bd) { bd = d; const i = slots.findIndex((s) => s.row === row && s.col === col); best = i >= 0 ? `s${i}` : `z${row}-${col}`; }
      }
      return best;
    }
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-pid]');
    return el ? `p${el.dataset.pid}` : null;
  };
  const drop = (from: Pick, to: string | null): boolean => {
    if (!to) return false;
    const pid = pidOf(from);
    if (to[0] === 's') {
      const i = Number(to.slice(1));
      if ('slot' in from) { if (from.slot === i) return false; onSwap(from.slot, i); } else onPut(i, from.pid);
      return true;
    }
    if (to[0] === 'z') {
      if (!('slot' in from)) return false;
      const [row, col] = to.slice(1).split('-').map(Number) as [number, number];
      onMove(from.slot, row, col);
      return true;
    }
    const other = Number(to.slice(1));
    if (other === pid) return false;
    const o = players.get(other);
    if (!o || o.locked || (restLocked && rest.includes(other))) return false;
    if ('slot' in from) { onPut(from.slot, other); return true; }
    const ab = bench.includes(from.pid), bb = bench.includes(other);
    if (onBench && ab !== bb) { onBench(ab ? from.pid : other, ab ? other : from.pid); return true; }
    return false;
  };
  const tap = (p: Pick) => {
    const pid = pidOf(p);
    if (!sel) return setSel(p);
    if (('slot' in sel && 'slot' in p && sel.slot === p.slot) || (pid !== null && pidOf(sel) === pid)) return setSel(null);
    if (drop(sel, 'slot' in p ? `s${p.slot}` : `p${p.pid}`)) setSel(null);
    else setSel(p);
  };

  /* arrastrar: en el campo, al mover el dedo; en las listas, manteniendo un instante (para poder desplazar) */
  const act = useRef({ hit, drop, tap, setSel });
  act.current = { hit, drop, tap, setSel };
  useEffect(() => {
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const scroll = () => {
      const l = live.current;
      if (!l?.on) return;
      const sc = root.current?.closest<HTMLElement>('.sheet-body');
      const top = sc ? sc.getBoundingClientRect().top : 0, bot = window.innerHeight - (sc ? 60 : 80);
      const d = pos.y < top + 70 ? -9 : pos.y > bot - 30 ? 9 : 0;
      if (d) (sc ?? window).scrollBy(0, d);
      raf = requestAnimationFrame(scroll);
    };
    const start = (x: number, y: number) => {
      const l = live.current!;
      l.on = true;
      navigator.vibrate?.(12);
      setDrag({ pick: l.pick, x, y, over: null });
      raf = requestAnimationFrame(scroll);
    };
    const move = (e: PointerEvent) => {
      const l = live.current;
      if (!l || e.pointerId !== l.id) return;
      pos.x = e.clientX; pos.y = e.clientY;
      const d = Math.hypot(e.clientX - l.x0, e.clientY - l.y0);
      if (!l.on) {
        if (d < 7) return;
        l.moved = true;
        if ('slot' in l.pick || e.pointerType === 'mouse') { clearTimeout(l.timer); start(e.clientX, e.clientY); } else { clearTimeout(l.timer); return; }
      }
      setDrag({ pick: l.pick, x: e.clientX, y: e.clientY, over: act.current.hit(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 26)) });
    };
    const up = (e: PointerEvent) => {
      const l = live.current;
      if (!l || e.pointerId !== l.id) return;
      clearTimeout(l.timer);
      live.current = null;
      cancelAnimationFrame(raf);
      if (l.on) {
        setDrag(null);
        if (e.type === 'pointerup' && act.current.drop(l.pick, act.current.hit(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 26)))) act.current.setSel(null);
      } else if (e.type === 'pointerup' && !l.moved) act.current.tap(l.pick);
    };
    const block = (e: TouchEvent) => { if (live.current?.on) e.preventDefault(); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('touchmove', block, { passive: false });
    (root.current as unknown as { _start?: typeof start })._start = start;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('touchmove', block);
    };
  }, []);
  const down = (p: Pick) => (e: React.PointerEvent) => {
    if (e.button || busy) return;
    const pl = players.get(pidOf(p) ?? -1);
    if (pl?.locked || (restLocked && 'pid' in p && rest.includes(p.pid))) return;
    const x = e.clientX, y = e.clientY;
    live.current = { pick: p, x0: x, y0: y, on: false, id: e.pointerId, moved: false, timer: 0 };
    if ('pid' in p) live.current.timer = window.setTimeout(() => { if (live.current && !live.current.on) { live.current.moved = true; (root.current as unknown as { _start: (x: number, y: number) => void })._start(x, y); } }, 230);
  };

  const card = (id: number, locked: boolean) => {
    const p = players.get(id);
    if (!p) return null;
    const on = sel !== null && 'pid' in sel && sel.pid === id;
    const target = sel && 'slot' in sel ? slots[sel.slot]! : null;
    const v = target ? rate(p, target) : p.ovr;
    const m = marks?.get(id);
    return (
      <div key={id} data-pid={id} className={`bcard ${on ? 'on' : ''} ${locked || p.locked || !p.available ? 'off' : ''} ${drag?.over === `p${id}` ? 'over' : ''} ${m ?? ''}`} onPointerDown={down({ pid: id })} onContextMenu={(e) => e.preventDefault()}>
        <span className={`bv ${rc(v)}`}>{Math.round(v)}</span>
        <span className="bi">
          <b>{last(p.short)}</b>
          <small>{posEs(target ? slotPos(target) : p.positions[0]!)}{!target && p.positions[1] ? ` ${posEs(p.positions[1])}` : ''}{p.tag ? ` ${p.tag}` : ''}{p.note !== undefined ? ` · nota ${p.note.toFixed(1).replace('.', ',')}` : ''}{m === 'out' ? ' ↓' : ''}</small>
          <i className="cond"><i style={{ width: `${p.condition}%` }} className={p.condition < 60 ? 'low' : p.condition < 80 ? 'mid' : ''} /></i>
        </span>
      </div>
    );
  };
  const byFit = (ids: number[]) => {
    const target = sel && 'slot' in sel ? slots[sel.slot]! : null;
    if (!target) return ids;
    return [...ids].sort((a, b) => { const x = players.get(a), y = players.get(b); return x && y ? rate(y, target) - rate(x, target) : 0; });
  };
  const target = drag?.over;

  return (
    <div className="lboard" ref={root}>
      <div className={`lfield ${active ? 'choosing' : ''}`} ref={field}>
        <PitchLines />
        {active && [0, 1, 2, 3, 4, 5].flatMap((row) => [0, 1, 2, 3, 4].map((col) => {
          const z = zv(row, col);
          if (!z) return null;
          const taken = slots.some((s) => s.row === row && s.col === col);
          const can = 'slot' in active;
          if (taken) return null;
          return (
            <button key={`${row}${col}`} style={cell(row, col)} className={`lzone ${rc(z.best)} ${target === `z${row}-${col}` ? 'over' : ''} ${can ? '' : 'dim'}`} onClick={() => { if (sel && can && !drag && drop(sel, `z${row}-${col}`)) setSel(null); }}>
              <b>{Math.round(z.best)}</b><small>{posEs(z.pos)}</small>
            </button>
          );
        }))}
        {slots.map((s, i) => {
          const p = s.pid !== null ? players.get(s.pid) : undefined;
          const v = p ? rate(p, s) : 0;
          const on = sel !== null && 'slot' in sel && sel.slot === i;
          const z = active && actP && actP.id !== p?.id ? zv(s.row, s.col) : null;
          const m = p ? marks?.get(p.id) : undefined;
          return (
            <div key={i} style={cell(s.row, s.col)} className={`lchip ${on ? 'on' : ''} ${target === `s${i}` ? 'over' : ''} ${drag && 'slot' in drag.pick && drag.pick.slot === i ? 'ghosted' : ''} ${m ?? ''}`} onPointerDown={down({ slot: i })} onContextMenu={(e) => e.preventDefault()}>
              <span className="cs"><Shirt kit={s.row === 0 ? gk : kit} size={42} num={p?.shirt ?? null} />{p && <em className={rc(v)}>{Math.round(v)}</em>}{z && <em className={`alt ${rc(z.best)}`}>{Math.round(z.best)}</em>}</span>
              {p?.note !== undefined && !z && <span className={`cnote ${nc(p.note)}`}>{p.note.toFixed(1).replace('.', ',')}</span>}
              {p?.tag && <span className="ctag">{p.tag}</span>}
              <b>{p ? last(p.short) : 'Vacío'}</b>
              <small>{ROLE[s.role]?.short}{m === 'in' ? ' · entra' : ''}</small>
              {p && <i className="cond"><i style={{ width: `${p.condition}%` }} className={p.condition < 60 ? 'low' : p.condition < 80 ? 'mid' : ''} /></i>}
            </div>
          );
        })}
      </div>
      {panel}
      <div className="lbench">
        <h4>{benchTitle} <span>{bench.length}</span></h4>
        <div className="bgrid">{byFit(bench).map((id) => card(id, false))}</div>
        <h4 className="rest">{restTitle} <span>{rest.length}</span></h4>
        {rest.length ? <div className={`bgrid ${restLocked ? 'locked' : ''}`}>{(restLocked ? rest : byFit(rest)).map((id) => card(id, !!restLocked))}</div> : <p className="small muted">{emptyRest ?? 'Están todos convocados.'}</p>}
      </div>
      {drag && actP && (
        <div className="lghost" style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }}>
          <Shirt kit={actP.positions[0] === 'GK' ? gk : kit} size={52} num={actP.shirt} />
          <b>{last(actP.short)}</b>
          {(() => {
            const o = drag.over;
            const s = o?.[0] === 's' ? slots[Number(o.slice(1))] : undefined;
            const q = s ? [s.row, s.col] : o?.[0] === 'z' ? o.slice(1).split('-').map(Number) : null;
            const z = q ? zv(q[0]!, q[1]!) : null;
            return z ? <em className={rc(z.best)}>{posEs(z.pos)} {Math.round(z.best)}</em> : null;
          })()}
        </div>
      )}
    </div>
  );
}

/** Un equipo sobre el campo, solo para mirar: dorsal, nota de hoy y físico. */
export function ReadBoard({ slots, players, kit, gk }: { slots: Slot[]; kit: Kit; gk: Kit; players: Map<number, { short: string; shirt: number | null; note: number; cond: number; tag?: string }> }) {
  return (
    <div className="lfield readonly">
      <PitchLines />
      {slots.map((s, i) => {
        const p = s.pid !== null ? players.get(s.pid) : undefined;
        if (!p) return null;
        return (
          <div key={i} style={cell(s.row, s.col)} className="lchip">
            <span className="cs"><Shirt kit={s.row === 0 ? gk : kit} size={38} num={p.shirt} /></span>
            <span className={`cnote ${nc(p.note)}`}>{p.note.toFixed(1).replace('.', ',')}</span>
            <b>{last(p.short)}</b>
            <small>{p.tag || ROLE[s.role]?.short}</small>
            <i className="cond"><i style={{ width: `${p.cond}%` }} className={p.cond < 60 ? 'low' : p.cond < 80 ? 'mid' : ''} /></i>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/** Alineación inicial en cartas sobre el estadio, como en la previa de la televisión. */
export interface CardTeam { name: string; kit: Kit; gk: Kit; formation: string; coach?: string | null; slots: Slot[]; players: Map<number, { short: string; shirt: number | null; ovr: number; captain?: boolean }>; bench: string[] }

function useSize() {
  const [s, set] = useState([window.innerWidth, window.innerHeight] as const);
  useEffect(() => {
    const f = () => set([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return s;
}
export function TeamSheet({ team, side }: { team: CardTeam; side: 0 | 1 }) {
  const [W, H] = useSize();
  const land = W > H * 1.05;
  const rows = [...new Set(team.slots.map((s) => s.row))].sort((a, b) => a - b);
  const gk = team.gk;
  const gc = rows.length;
  // tamaño de la carta: que quepan 5 a lo ancho y todas las líneas a lo alto
  const maxLine = Math.max(...rows.map((r) => team.slots.filter((s) => s.row === r).length));
  const across = land ? (H - 142) / maxLine : (W - 12) / Math.max(4.6, maxLine);
  const along = land ? (W - 40) / gc : (H - 200) / gc;
  const cw = land ? Math.min(along * 0.92, (across * 0.94) / 1.32, 104) : Math.min(across * 0.95, (along * 0.95) / 1.32, 104);
  return (
    <div className={`tsheet ${land ? 'land' : ''} s${side}`} style={{ '--cw': `${cw}px`, '--k1': team.kit.shirt, '--k2': team.kit.shirt2 } as CSSProperties}>
      <header>
        <Shirt kit={team.kit} size={34} />
        <div><h2>{team.name}</h2><p>{team.formation}{team.coach ? ` · ${team.coach}` : ''}</p></div>
      </header>
      <div className="tlines">
        {(land ? rows : [...rows].reverse()).map((r, li) => (
          <div key={r} className="tline">
            {team.slots.filter((s) => s.row === r).sort((a, b) => (land ? b.col - a.col : a.col - b.col)).map((s, i) => {
              const p = s.pid !== null ? team.players.get(s.pid) : undefined;
              if (!p) return null;
              const wide = s.col === 0 || s.col === 4;
              return (
                <div key={i} className={`xcard ${wide && r > 0 && r < 5 ? 'wide' : ''}`} style={{ animationDelay: `${0.12 + (land ? li : gc - 1 - li) * 0.13 + i * 0.05}s` }}>
                  <span className="po">{p.ovr}<small>{posEs(slotPos(s))}</small></span>
                  <Shirt kit={r === 0 ? gk : team.kit} size={Math.round(cw * 0.6)} num={p.shirt || null} />
                  <b>{last(p.short)}{p.captain ? ' ©' : ''}</b>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <footer>Suplentes: {team.bench.map(last).join(', ')}</footer>
    </div>
  );
}
