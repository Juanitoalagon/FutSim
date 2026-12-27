/**
 * Táctica: formación, once, roles e instrucciones. Al tocar o arrastrar a un jugador, cada zona del
 * campo muestra la media que tendría allí (el «mapa de calor»).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import { zonePos } from '../core/attributes';
import {
  DEFAULT_INSTR, FORMATION_NAMES, FORMATION_WHY, type Instructions, type SquadPlayer, type Tactic, bestRole, changeFormation, guessFormation, pickBench, pickLineup, rateIn, rolesFor, slotPos, styleText,
  PLANS, type PlanKey, TAKERS, TAKER_NAME, takerRating,
} from '../core/tactics';
import { Loading, Toast, Tabs, notifyChange, posEs, useData, Ovr } from './kit';
import { type BP, LineupBoard, type Pick, RolePicker, swapPids } from './pitch';
import type { Kit } from '../core/clubs';
import { CoachPlan } from './career';
import { FitBox, type RivalView } from './fitbox';
import { PlanChips, ShapePicker } from './shapes';
import { cupoOf } from '../core/names';

type TPlayer = SquadPlayer & { name: string; shirt: number | null; morale: number; form: number; injury: number; ban: number; age: number; height: number };
export const MENTAL = ['Muy def.', 'Defensiva', 'Normal', 'Ofensiva', 'Muy of.'];
interface Screen {
  tactic: Tactic;
  changes: string[];
  players: TPlayer[];
  kit: Kit;
  extLimit: number | null;
  rival: RivalView | null;
  presets: { name: string; tactic: Tactic }[];
}

export function TacticsScreen({ openPlayer }: { openPlayer: (id: number) => void }) {
  const { data, error } = useData<Screen>('tacticScreen', {}, []);
  if (!data) return <Loading error={error} />;
  return <Board initial={data} openPlayer={openPlayer} />;
}

function Board({ initial, openPlayer }: { initial: Screen; openPlayer: (id: number) => void }) {
  const [t, setT] = useState<Tactic>(initial.tactic);
  const [sel, setSel] = useState<Pick | null>(null);
  const [tab, setTab] = useState<'once' | 'ataque' | 'defensa' | 'balon'>('once');
  const [msg, setMsg] = useState<string | null>(null);
  const [plan, setPlan] = useState(false);
  const [saved, setSaved] = useState(initial.presets ?? []);
  const [naming, setNaming] = useState<string | null>(null);
  const players = initial.players;
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const first = useRef(true);
  // guardado automático
  const pending = useRef<Tactic | null>(null);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    pending.current = t;
    const h = setTimeout(() => {
      pending.current = null;
      call('saveTactic', { tactic: t }).then(() => notifyChange()).catch((e: Error) => setMsg(e.message));
    }, 350);
    return () => clearTimeout(h);
  }, [t]);
  // si sales justo después de tocar algo, también se guarda
  useEffect(() => () => {
    if (pending.current) void call('saveTactic', { tactic: pending.current }).then(() => notifyChange()).catch(() => {});
  }, []);

  const used = new Set(t.slots.map((s) => s.pid));
  const maxExt = initial.extLimit;
  const ext = t.slots.filter((s) => s.pid && cupoOf(byId.get(s.pid)?.nationality ?? 'ES') === 'EXT').length;

  const ratingIn = (p: TPlayer, i: number) => rateIn(p, slotPos(t.slots[i]!), t.slots[i]!.role);
  const teamRating = Math.round(t.slots.reduce((s, sl, i) => s + (sl.pid && byId.get(sl.pid) ? ratingIn(byId.get(sl.pid)!, i) : 40), 0) / 11);

  const setFormation = (f: string) => {
    // cada uno, al hueco más cercano al suyo; si ya usaste este dibujo, como lo dejaste
    const n = changeFormation(t, f, players);
    setT({ ...n, slots: pickLineup(n.slots, players.filter((p) => p.available), true) });
    setSel(null);
  };
  const assign = (slotIdx: number, pid: number) => {
    const slots = t.slots.map((s) => ({ ...s }));
    const other = slots.findIndex((s) => s.pid === pid);
    if (other >= 0) slots[other]!.pid = slots[slotIdx]!.pid;
    slots[slotIdx]!.pid = pid;
    let bench = t.bench.filter((b) => b !== pid);
    const out = t.slots[slotIdx]!.pid;
    if (other < 0 && out !== null && !bench.includes(out)) bench = [out, ...bench].slice(0, 9);
    setT({ ...t, slots, bench });
  };
  const moveSlot = (slotIdx: number, row: number, col: number) => {
    const pos = zonePos(row, col);
    if (!pos) return;
    if (t.slots.some((s) => s.row === row && s.col === col)) return;
    if ((row === 0) !== (t.slots[slotIdx]!.row === 0)) return setMsg('El portero solo puede ir en la portería.');
    const slots = t.slots.map((s, i) => (i === slotIdx ? { ...s, row, col, role: rolesFor(pos).some((r) => r.key === s.role) ? s.role : bestRole(s.pid ? byId.get(s.pid) : undefined, pos) } : s));
    setT({ ...t, formation: guessFormation(slots), slots });
  };
  const suggest = async () => {
    const s = await call<Tactic>('suggestTactic', { formation: t.formation });
    setT({ ...s, instr: t.instr, memo: t.memo });
    setMsg('Tu entrenador ha colocado el mejor once para esta formación.');
    setSel(null);
  };
  const suggestAll = async () => {
    const s = await call<Tactic>('suggestTactic', {});
    setT(s);
    setMsg('El once tipo del equipo, con su dibujo y su estilo.');
    setSel(null);
  };
  const setInstr = (o: Partial<Instructions>) => setT({ ...t, instr: { ...t.instr, ...o } });

  /** Pone una guardada: su dibujo, su once y sus órdenes. Los que ya no están o no pueden jugar se cubren. */
  const load = (x: { name: string; tactic: Tactic }) => {
    const ok = (id: number | null) => (id !== null && byId.get(id)?.available ? id : null);
    const slots = pickLineup(x.tactic.slots.map((s) => ({ ...s, pid: ok(s.pid) })), players.filter((p) => p.available), true);
    const inn = new Set(slots.map((s) => s.pid)), bench = x.tactic.bench.filter((b) => ok(b) !== null && !inn.has(b));
    const missing = x.tactic.slots.filter((s) => s.pid !== null && !ok(s.pid)).length;
    setT({ ...x.tactic, slots, bench: bench.length >= 7 ? bench : pickBench(slots, players), captain: inn.has(x.tactic.captain) ? x.tactic.captain : t.captain, memo: t.memo });
    setSel(null);
    setMsg(`«${x.name}» puesta${missing ? `: ${missing === 1 ? 'uno no podía jugar y entra otro' : `${missing} no podían jugar y entran otros`}` : ''}.`);
  };
  const store = async (name: string) => {
    const r = await call<{ ok: boolean; msg: string; list: typeof saved }>('savePreset', { name, tactic: t });
    setSaved(r.list); setMsg(r.msg); setNaming(null);
  };

  const planNow = (Object.keys(PLANS) as Exclude<PlanKey, 'mio'>[]).find((k) => Object.entries(PLANS[k].instr).every(([a, b]) => (t.instr[a as keyof Instructions] ?? 'base') === b)) ?? null;
  const bp = useMemo(() => new Map<number, BP>(players.map((p) => [p.id, { ...p, tag: p.injury > 0 ? '🚑' : p.ban > 0 ? '⛔' : undefined }])), [players]);
  const rest = players.filter((p) => !used.has(p.id) && !t.bench.includes(p.id)).sort((x, y) => Number(y.available) - Number(x.available) || y.ovr - x.ovr).map((p) => p.id);
  const bench = t.bench.filter((id) => byId.has(id) && !used.has(id));
  const selIdx = sel && 'slot' in sel ? sel.slot : null;
  const selP = sel ? byId.get('pid' in sel ? sel.pid : t.slots[sel.slot]?.pid ?? -1) : undefined;
  const selPos = selIdx !== null ? slotPos(t.slots[selIdx]!) : null;
  const put = (slot: number, pid: number) => {
    const p = byId.get(pid);
    if (!p?.available) return setMsg(p?.injury ? `${p.short} está lesionado.` : `${p?.short ?? 'Ese jugador'} está sancionado.`);
    assign(slot, pid);
  };

  return (
    <div className="tactic">
      <div className="tbar">
        <div className="fchips" ref={(e) => { const on = e?.querySelector<HTMLElement>('.on'); if (e && on && !e.dataset.f) { e.dataset.f = '1'; e.scrollLeft = on.offsetLeft - e.clientWidth / 2 + on.offsetWidth / 2; } }}>
          {(FORMATION_NAMES.includes(t.formation) ? FORMATION_NAMES : [t.formation, ...FORMATION_NAMES]).map((f) => (
            <button key={f} className={f === t.formation ? 'on' : ''} onClick={() => f !== t.formation && setFormation(f)}>{f}</button>
          ))}
        </div>
        {FORMATION_WHY[t.formation] && <p className="small muted fwhy">{FORMATION_WHY[t.formation]}</p>}
      </div>
      <div className="presets">
        {saved.map((x) => <span key={x.name}><button onClick={() => load(x)}><b>{x.name}</b><small>{x.tactic.formation}</small></button><button className="px" aria-label={`Borrar ${x.name}`} onClick={async () => setSaved(await call<typeof saved>('dropPreset', { name: x.name }))}>✕</button></span>)}
        {naming === null ? <button className="add" onClick={() => setNaming('')}>＋ Guardar esta táctica</button>
          : <form onSubmit={(e) => { e.preventDefault(); void store(naming); }}><input type="text" autoFocus maxLength={18} placeholder={`Nombre (${t.formation})`} aria-label="Nombre de la táctica" value={naming} onChange={(e) => setNaming(e.target.value)} /><button type="submit">Guardar</button><button type="button" className="px" aria-label="Cancelar" onClick={() => setNaming(null)}>✕</button></form>}
      </div>
      <button className="planbtn" onClick={() => setPlan(true)}>Plan del entrenador<small>Dos opciones contra tu próximo rival</small></button>
      {plan && <CoachPlan onClose={() => setPlan(false)} onApply={(n) => { setT({ ...n, memo: t.memo }); setSel(null); setMsg('Plan aplicado. Retoca lo que quieras.'); }} />}
      {(tab === 'ataque' || tab === 'defensa') && <><h3>Planes rápidos</h3><PlanChips now={planNow} onPick={(k) => { if (k !== 'mio') { setInstr(PLANS[k].instr); setMsg(`${PLANS[k].name}: ${PLANS[k].what}`); } }} /></>}
      <Tabs value={tab} onChange={setTab} small options={[['once', 'Once'], ['ataque', 'Ataque'], ['defensa', 'Defensa'], ['balon', 'Balón parado']]} />
      {initial.rival && tab !== 'balon' && <FitBox t={t} squad={players} rival={initial.rival} />}
      {initial.changes.length > 0 && tab === 'once' && <p className="small warn">{initial.changes.join('; ')}.</p>}
      {tab === 'once' && (
        <>
          <div className="tinfo">
            <span>Media <Ovr v={teamRating} /></span>
            {maxExt ? <span className={ext > maxExt ? 'bad' : 'muted'}>Extracom. {ext}/{maxExt}</span> : null}
            <button className="sec small-btn" onClick={suggest}>Mejor once</button>
            <button className="sec small-btn" onClick={suggestAll}>Once habitual</button>
          </div>
          <LineupBoard
            slots={t.slots} players={bp} bench={bench} rest={rest} kit={initial.kit} sel={sel} setSel={setSel}
            onMove={(i, row, col) => moveSlot(i, row, col)}
            onSwap={(i, j) => {
              if ((t.slots[i]!.row === 0) !== (t.slots[j]!.row === 0)) return setMsg('El portero solo puede ir en la portería.');
              setT({ ...t, slots: swapPids(t.slots, i, j, byId) });
            }}
            onPut={put}
            onBench={(b, r) => {
              const p = byId.get(r);
              if (!p?.available) return setMsg('No está disponible para este partido.');
              setT({ ...t, bench: t.bench.map((x) => (x === b ? r : x)) });
            }}
            panel={sel && selP ? (
              <div className="selbar">
                <div className="sbh">
                  <b>{selP.short}</b>
                  <span className="muted small">{selP.positions.map(posEs).join(' · ')} · {selP.age} años · {selP.height} cm</span>
                  <button className="linkbtn" onClick={() => openPlayer(selP.id)}>Ver ficha</button>
                  <button className="xbtn" aria-label="Cerrar" onClick={() => setSel(null)}>✕</button>
                </div>
                {selPos && selIdx !== null ? (
                  <>
                    <RolePicker p={selP} slot={t.slots[selIdx]!} onPick={(role) => setT({ ...t, slots: t.slots.map((q, i) => (i === selIdx ? { ...q, role } : q)) })} />
                    <p className="small muted">Arrástralo o toca dónde va: una zona, un compañero o alguien de abajo. Los números son su media en cada sitio.</p>
                  </>
                ) : (
                  <p className="small muted">Toca a quién sustituye. Los números del campo son lo que rendiría en cada sitio.{bench.includes(selP.id) || t.bench.length >= 9 ? '' : ' '}
                    {!bench.includes(selP.id) && selP.available && t.bench.length < 9 && <button className="linkbtn" onClick={() => { setT({ ...t, bench: [...t.bench, selP.id] }); setSel(null); }}>Convocar</button>}
                    {bench.includes(selP.id) && <button className="linkbtn" onClick={() => { setT({ ...t, bench: t.bench.filter((x) => x !== selP.id) }); setSel(null); }}>Quitar de la convocatoria</button>}
                  </p>
                )}
              </div>
            ) : <p className="lhint">Arrastra a un jugador para moverlo o tócalo para ver dónde rinde.</p>}
          />
          <button className="sec small-btn" onClick={() => setT({ ...t, bench: pickBench(t.slots, players) })}>Banquillo automático</button>
          <p className="small muted">{styleText(t.instr, t.formation)}</p>
        </>
      )}
      {tab === 'ataque' && (
        <section>
          <div className="tend">
            <div className="tl"><span>Mentalidad</span></div>
            <div className="seg five">{MENTAL.map((l, i) => <button key={l} className={t.instr.mentality === i + 1 ? 'on' : ''} onClick={() => setInstr({ mentality: i + 1 })}>{l}</button>)}</div>
            <div className="small muted">Cuántos jugadores se suman al ataque y lo alto que juega el bloque.</div>
          </div>
          <ShapePicker kind="att" slots={t.slots} I={t.instr} onPick={setInstr} />
          <Slider label="Estilo de pase" v={t.instr.passing} lo="Toque corto" hi="Directo" onChange={(v) => setInstr({ passing: v })} help="Corto: más posesión y menos riesgo. Directo: busca rápido a los de arriba." />
          <Slider label="Ritmo" v={t.instr.tempo} lo="Pausado" hi="Rápido" onChange={(v) => setInstr({ tempo: v })} help="Lo rápido que se decide con el balón." />
          <Slider label="Amplitud" v={t.instr.width} lo="Estrecho" hi="Ancho" onChange={(v) => setInstr({ width: v })} help="Ancho abre el campo para extremos y laterales." />
          <Slider label="Centros" v={t.instr.crosses} lo="Pocos" hi="Muchos" onChange={(v) => setInstr({ crosses: v })} help="Útil con un ariete bueno de cabeza." />
          <Slider label="Tiros lejanos" v={t.instr.longShots} lo="Menos" hi="Más" onChange={(v) => setInstr({ longShots: v })} />
          <Slider label="Regate" v={t.instr.dribble} lo="Menos" hi="Más" onChange={(v) => setInstr({ dribble: v })} help="Libertad para encarar: más bicicletas, recortes y caños, y más pérdidas." />
          <div className="row">
            <span>Jugar por</span>
            <Tabs value={t.instr.focus} small onChange={(v) => setInstr({ focus: v })} options={[['mix', 'Mixto'], ['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']]} />
          </div>
          <label className="row"><input type="checkbox" checked={t.instr.counter} onChange={(e) => setInstr({ counter: e.target.checked })} /> Contragolpe al robar</label>
        </section>
      )}
      {tab === 'defensa' && (
        <section>
          <ShapePicker kind="def" slots={t.slots} I={t.instr} onPick={setInstr} />
          <Slider label="Línea defensiva" v={t.instr.line} lo="Hundida" hi="Adelantada" onChange={(v) => setInstr({ line: v })} help="Adelantada achica espacios pero deja la espalda; necesitas centrales rápidos." />
          <Slider label="Presión" v={t.instr.press} lo="Bloque bajo" hi="Presión alta" onChange={(v) => setInstr({ press: v })} help="Cuánto y dónde presionas. La alta cansa más." />
          <Slider label="Compactación" v={t.instr.compact} lo="Abierto" hi="Muy junto" onChange={(v) => setInstr({ compact: v })} help="Junto cierra el centro y deja las bandas." />
          <div className="row">
            <span>Entradas</span>
            <Tabs value={t.instr.tackling} small onChange={(v) => setInstr({ tackling: v })} options={[['suave', 'Suaves'], ['normal', 'Normales'], ['duro', 'Duras']]} />
          </div>
          <label className="row"><input type="checkbox" checked={t.instr.offside} onChange={(e) => setInstr({ offside: e.target.checked })} /> Tirar el fuera de juego</label>
          <label className="row"><input type="checkbox" checked={t.instr.manMark !== 'no'} onChange={(e) => setInstr({ manMark: e.target.checked ? 'auto' : 'no' })} /> Marcar al hombre a su estrella si hace falta (lo decide tu entrenador)</label>
          <label className="row"><input type="checkbox" checked={t.instr.double !== 'no'} onChange={(e) => setInstr({ double: e.target.checked ? 'auto' : 'no' })} /> Dos contra uno a quien se vaya siempre de su par (también lo decide él)</label>
          <label className="row"><input type="checkbox" checked={t.instr.timeWasting} onChange={(e) => setInstr({ timeWasting: e.target.checked })} /> Perder tiempo si ganamos</label>
          <button className="sec small-btn" onClick={() => setT({ ...t, instr: { ...DEFAULT_INSTR } })}>Restablecer instrucciones</button>
        </section>
      )}
      {tab === 'balon' && (
        <section>
          <p className="muted small">El número ya cuenta el efecto y la pierna: desde cada lado gana quien cierra la rosca hacia la portería (diestro desde la izquierda, zurdo desde la derecha).</p>
          {TAKERS.map((k) => {
            const on = t.slots.filter((s) => s.pid).map((s) => byId.get(s.pid!)!).filter((p) => p && p.positions[0] !== 'GK').sort((a, b) => takerRating(b, k) - takerRating(a, k));
            return (
              <div key={k} className="taker">
                <span>{TAKER_NAME[k]}</span>
                <select aria-label={TAKER_NAME[k]} value={t.takers[k] ?? t.takers[k === 'fkR' ? 'fk' : k === 'ckR' ? 'ck' : k] ?? ''} onChange={(e) => setT({ ...t, takers: { ...t.takers, [k]: Number(e.target.value) } })}>
                  {on.map((p) => <option key={p.id} value={p.id}>{p.short} · {Math.round(takerRating(p, k))}{k === 'pk' ? '' : p.foot === 'I' ? ' · zurdo' : ' · diestro'}</option>)}
                </select>
              </div>
            );
          })}
          <div className="row">
            <span style={{ minWidth: '7em' }}>Capitán</span>
            <select value={t.captain ?? ''} onChange={(e) => setT({ ...t, captain: Number(e.target.value) })}>
              {t.slots.filter((s) => s.pid).map((s) => byId.get(s.pid!)!).filter(Boolean).map((p) => <option key={p.id} value={p.id}>{p.short}</option>)}
            </select>
          </div>
        </section>
      )}
      <Toast text={msg} />
    </div>
  );
}

/**
 * Barra de ajuste a prueba de dedos: tocar o deslizar por encima no la mueve. Solo cambia si arrastras el botón
 * hacia los lados, o con − y +.
 */
export function Slider({ label, v, lo, hi, onChange, help }: { label: string; v: number; lo: string; hi: string; onChange: (v: number) => void; help?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x0: number; v0: number; on: boolean } | null>(null);
  const [live, setLive] = useState<number | null>(null);
  const x = live ?? v;
  const clampV = (q: number) => Math.max(0, Math.min(100, Math.round(q / 5) * 5));
  const step = (d: number) => { const n = clampV(v + d); if (n !== v) onChange(n); };
  return (
    <div className="tend">
      <div className="tl"><span>{label}</span><span className="muted small">{x < 35 ? lo : x > 65 ? hi : 'Normal'}</span></div>
      <div className="sld">
        <button className="sec" aria-label={`${label}: menos`} onClick={() => step(-5)} disabled={v <= 0}>−</button>
        <div className="sldt" ref={track}>
          <i style={{ width: `${x}%` }} />
          <span
            role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={x} aria-valuetext={x < 35 ? lo : x > 65 ? hi : 'Normal'}
            className={live !== null ? 'on' : ''} style={{ left: `${x}%` }}
            onKeyDown={(e) => { const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key]; if (d) { e.preventDefault(); step(d); } }}
            onPointerDown={(e) => { drag.current = { id: e.pointerId, x0: e.clientX, v0: v, on: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              const dx = e.clientX - d.x0;
              if (!d.on) { if (Math.abs(dx) < 8) return; d.on = true; d.x0 = e.clientX; navigator.vibrate?.(8); }
              setLive(clampV(d.v0 + ((e.clientX - d.x0) / track.current!.clientWidth) * 100));
            }}
            onPointerUp={() => { const d = drag.current; drag.current = null; if (d?.on && live !== null && live !== v) onChange(live); setLive(null); }}
            onPointerCancel={() => { drag.current = null; setLive(null); }}
          />
        </div>
        <button className="sec" aria-label={`${label}: más`} onClick={() => step(5)} disabled={v >= 100}>+</button>
      </div>
      {help && <div className="small muted">{help}</div>}
    </div>
  );
}
