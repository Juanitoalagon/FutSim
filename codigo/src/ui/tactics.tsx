/**
 * Táctica: formación, once, roles e instrucciones. Al tocar o arrastrar a un jugador, cada zona del
 * campo muestra la media que tendría allí (el «mapa de calor»).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import { type Pos, zonePos } from '../core/attributes';
import {
  DEFAULT_INSTR, FORMATION_NAMES, type Instructions, type SquadPlayer, type Tactic, emptySlots, pickBench, pickLineup, roleRating, rolesFor, slotPos, styleText,
} from '../core/tactics';
import { Loading, Toast, Tabs, notifyChange, posEs, useData, Ovr } from './kit';
import { type BP, LineupBoard, type Pick } from './pitch';
import type { Kit } from '../core/clubs';
import { cupoOf } from '../core/names';

type TPlayer = SquadPlayer & { name: string; shirt: number | null; morale: number; form: number; injury: number; ban: number; age: number; height: number };
interface Screen {
  tactic: Tactic;
  changes: string[];
  players: TPlayer[];
  kit: Kit;
  extLimit: number | null;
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

  const ratingIn = (p: TPlayer, i: number) => roleRating(p.attrs, p.positions, slotPos(t.slots[i]!), t.slots[i]!.role, p.foot, p.weak_foot);
  const teamRating = Math.round(t.slots.reduce((s, sl, i) => s + (sl.pid && byId.get(sl.pid) ? ratingIn(byId.get(sl.pid)!, i) : 40), 0) / 11);

  const setFormation = (f: string) => {
    // se mantiene a los jugadores: cada uno, al hueco nuevo donde mejor rinde
    const xi = t.slots.map((s) => s.pid).filter((x): x is number => x !== null).map((id) => byId.get(id)!).filter(Boolean);
    const slots = pickLineup(emptySlots(f), xi);
    const left = pickLineup(slots, players.filter((p) => p.available), true);
    setT({ ...t, formation: f, slots: left });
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
  const bestRole = (p: TPlayer | undefined, pos: Pos) => {
    const rs = rolesFor(pos);
    if (!p) return rs[0]!.key;
    return rs.map((r) => ({ k: r.key, v: roleRating(p.attrs, p.positions, pos, r.key, p.foot, p.weak_foot) })).sort((a, b) => b.v - a.v)[0]!.k;
  };
  const suggest = async () => {
    const s = await call<Tactic>('suggestTactic', { formation: t.formation });
    setT({ ...s, instr: t.instr });
    setMsg('Tu entrenador ha colocado el mejor once para esta formación.');
    setSel(null);
  };
  const suggestAll = async () => {
    const s = await call<Tactic>('suggestTactic', {});
    setT(s);
    setMsg('Tu entrenador propone formación, once y estilo según la plantilla.');
    setSel(null);
  };
  const setInstr = (o: Partial<Instructions>) => setT({ ...t, instr: { ...t.instr, ...o } });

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
        <div className="fchips">
          {(FORMATION_NAMES.includes(t.formation) ? FORMATION_NAMES : [t.formation, ...FORMATION_NAMES]).map((f) => (
            <button key={f} className={f === t.formation ? 'on' : ''} onClick={() => f !== t.formation && setFormation(f)}>{f}</button>
          ))}
        </div>
      </div>
      <Tabs value={tab} onChange={setTab} small options={[['once', 'Once'], ['ataque', 'Ataque'], ['defensa', 'Defensa'], ['balon', 'Balón parado']]} />
      {initial.changes.length > 0 && tab === 'once' && <p className="small warn">{initial.changes.join('; ')}.</p>}
      {tab === 'once' && (
        <>
          <div className="tinfo">
            <span>Media <Ovr v={teamRating} /></span>
            {maxExt ? <span className={ext > maxExt ? 'bad' : 'muted'}>Extracom. {ext}/{maxExt}</span> : null}
            <button className="sec small-btn" onClick={suggest}>Mejor once</button>
            <button className="sec small-btn" onClick={suggestAll}>Propuesta completa</button>
          </div>
          <LineupBoard
            slots={t.slots} players={bp} bench={bench} rest={rest} kit={initial.kit} sel={sel} setSel={setSel}
            onMove={(i, row, col) => moveSlot(i, row, col)}
            onSwap={(i, j) => {
              if ((t.slots[i]!.row === 0) !== (t.slots[j]!.row === 0)) return setMsg('El portero solo puede ir en la portería.');
              const slots = t.slots.map((q) => ({ ...q }));
              [slots[i]!.pid, slots[j]!.pid] = [slots[j]!.pid, slots[i]!.pid];
              setT({ ...t, slots });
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
                    <div className="rolescroll">
                      {rolesFor(selPos).map((r) => {
                        const v = roleRating(selP.attrs, selP.positions, selPos, r.key, selP.foot, selP.weak_foot);
                        return (
                          <button key={r.key} className={t.slots[selIdx]!.role === r.key ? 'on' : ''} onClick={() => setT({ ...t, slots: t.slots.map((q, i) => (i === selIdx ? { ...q, role: r.key } : q)) })}>
                            <Ovr v={v} /> <b>{r.name}</b><small>{r.desc}</small>
                          </button>
                        );
                      })}
                    </div>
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
          <Slider label="Mentalidad" v={(t.instr.mentality - 1) * 25} lo="Muy defensiva" hi="Muy ofensiva" onChange={(v) => setInstr({ mentality: Math.round(v / 25) + 1 })} help="Cuántos jugadores se suman al ataque y lo alto que juega el bloque." />
          <Slider label="Estilo de pase" v={t.instr.passing} lo="Toque corto" hi="Directo" onChange={(v) => setInstr({ passing: v })} help="Corto: más posesión y menos riesgo. Directo: busca rápido a los de arriba." />
          <Slider label="Ritmo" v={t.instr.tempo} lo="Pausado" hi="Rápido" onChange={(v) => setInstr({ tempo: v })} help="Lo rápido que se decide con el balón." />
          <Slider label="Amplitud" v={t.instr.width} lo="Estrecho" hi="Ancho" onChange={(v) => setInstr({ width: v })} help="Ancho abre el campo para extremos y laterales." />
          <Slider label="Centros" v={t.instr.crosses} lo="Pocos" hi="Muchos" onChange={(v) => setInstr({ crosses: v })} help="Útil con un ariete bueno de cabeza." />
          <Slider label="Tiros lejanos" v={t.instr.longShots} lo="Menos" hi="Más" onChange={(v) => setInstr({ longShots: v })} />
          <Slider label="Regate" v={t.instr.dribble} lo="Menos" hi="Más" onChange={(v) => setInstr({ dribble: v })} help="Libertad para encarar." />
          <div className="row">
            <span>Jugar por</span>
            <Tabs value={t.instr.focus} small onChange={(v) => setInstr({ focus: v })} options={[['mix', 'Mixto'], ['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']]} />
          </div>
          <label className="row"><input type="checkbox" checked={t.instr.counter} onChange={(e) => setInstr({ counter: e.target.checked })} /> Contragolpe al robar</label>
        </section>
      )}
      {tab === 'defensa' && (
        <section>
          <Slider label="Línea defensiva" v={t.instr.line} lo="Hundida" hi="Adelantada" onChange={(v) => setInstr({ line: v })} help="Adelantada achica espacios pero deja la espalda; necesitas centrales rápidos." />
          <Slider label="Presión" v={t.instr.press} lo="Bloque bajo" hi="Presión alta" onChange={(v) => setInstr({ press: v })} help="Cuánto y dónde presionas. La alta cansa más." />
          <Slider label="Compactación" v={t.instr.compact} lo="Abierto" hi="Muy junto" onChange={(v) => setInstr({ compact: v })} help="Junto cierra el centro y deja las bandas." />
          <div className="row">
            <span>Entradas</span>
            <Tabs value={t.instr.tackling} small onChange={(v) => setInstr({ tackling: v })} options={[['suave', 'Suaves'], ['normal', 'Normales'], ['duro', 'Duras']]} />
          </div>
          <label className="row"><input type="checkbox" checked={t.instr.offside} onChange={(e) => setInstr({ offside: e.target.checked })} /> Tirar el fuera de juego</label>
          <label className="row"><input type="checkbox" checked={t.instr.timeWasting} onChange={(e) => setInstr({ timeWasting: e.target.checked })} /> Perder tiempo si ganamos</label>
          <button className="sec small-btn" onClick={() => setT({ ...t, instr: { ...DEFAULT_INSTR } })}>Restablecer instrucciones</button>
        </section>
      )}
      {tab === 'balon' && (
        <section>
          {(['pk', 'fk', 'ck'] as const).map((k) => (
            <div key={k} className="row">
              <span style={{ minWidth: '7em' }}>{{ pk: 'Penaltis', fk: 'Faltas', ck: 'Córners' }[k]}</span>
              <select value={t.takers[k] ?? ''} onChange={(e) => setT({ ...t, takers: { ...t.takers, [k]: Number(e.target.value) } })}>
                {t.slots.filter((s) => s.pid).map((s) => byId.get(s.pid!)!).filter(Boolean).sort((a, b) => (k === 'pk' ? b.attrs.penalties - a.attrs.penalties : k === 'fk' ? b.attrs.fk_accuracy - a.attrs.fk_accuracy : b.attrs.crossing - a.attrs.crossing)).map((p) => (
                  <option key={p.id} value={p.id}>{p.short} ({k === 'pk' ? p.attrs.penalties : k === 'fk' ? p.attrs.fk_accuracy : p.attrs.crossing})</option>
                ))}
              </select>
            </div>
          ))}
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

export function guessFormation(slots: Tactic['slots']): string {
  const def = slots.filter((s) => s.row === 1 || (s.row === 2 && (s.col === 0 || s.col === 4) && slots.filter((q) => q.row === 1).length === 3)).length;
  const fw = slots.filter((s) => s.row === 5).length;
  const mid = 10 - def - fw;
  return `${def}-${mid}-${fw}`;
}

export function Slider({ label, v, lo, hi, onChange, help }: { label: string; v: number; lo: string; hi: string; onChange: (v: number) => void; help?: string }) {
  return (
    <div className="tend">
      <div className="tl"><span>{label}</span><span className="muted small">{v < 35 ? lo : v > 65 ? hi : 'Normal'}</span></div>
      <input type="range" min={0} max={100} step={5} value={v} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}><span>{lo}</span><span>{hi}</span></div>
      {help && <div className="small muted">{help}</div>}
    </div>
  );
}
