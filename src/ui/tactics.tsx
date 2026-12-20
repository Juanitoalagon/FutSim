/**
 * Pizarra: formación, once, roles e instrucciones. Al tocar un jugador, cada zona del campo
 * muestra la media que tendría allí y con qué rol rendiría mejor (el «mapa de calor»).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import { POS_NAME, type Pos, zonePos } from '../core/attributes';
import {
  DEFAULT_INSTR, FORMATION_NAMES, ROLE, type Instructions, type SquadPlayer, type Tactic, emptySlots, pickBench, pickLineup, roleRating, rolesFor, slotPos, styleText, zoneMap,
} from '../core/tactics';
import { Loading, Toast, Tabs, notifyChange, posEs, useData, Ovr, Cupo, Bar } from './kit';
import { cupoOf } from '../core/names';

type TPlayer = SquadPlayer & { name: string; shirt: number | null; morale: number; form: number; injury: number; ban: number; age: number; height: number };
interface Screen {
  tactic: Tactic;
  changes: string[];
  players: TPlayer[];
}

export function TacticsScreen({ openPlayer }: { openPlayer: (id: number) => void }) {
  const { data, error } = useData<Screen>('tacticScreen', {}, []);
  if (!data) return <Loading error={error} />;
  return <Board initial={data} openPlayer={openPlayer} />;
}

function zoneColor(v: number) {
  return v >= 80 ? '#2f9e57' : v >= 74 ? '#6fbf5a' : v >= 68 ? '#c7cf5a' : v >= 62 ? '#e4a654' : v >= 55 ? '#e07c52' : '#b9534a';
}

function Board({ initial, openPlayer }: { initial: Screen; openPlayer: (id: number) => void }) {
  const [t, setT] = useState<Tactic>(initial.tactic);
  const [sel, setSel] = useState<number | null>(null);
  const [tab, setTab] = useState<'once' | 'ataque' | 'defensa' | 'balon' | 'banquillo'>('once');
  const [msg, setMsg] = useState<string | null>(null);
  const players = initial.players;
  const byId = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const first = useRef(true);
  // guardado automático
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const h = setTimeout(() => {
      call('saveTactic', { tactic: t }).then(() => notifyChange());
    }, 350);
    return () => clearTimeout(h);
  }, [t]);

  const selSlot = sel !== null ? t.slots[sel] : null;
  const selPlayer = selSlot?.pid ? byId.get(selSlot.pid) : undefined;
  const zones = useMemo(() => (selPlayer ? zoneMap(selPlayer.attrs, selPlayer.positions, selPlayer.foot, selPlayer.weak_foot) : null), [selPlayer]);
  const used = new Set(t.slots.map((s) => s.pid));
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

  return (
    <div>
      <div className="row tight">
        <select value={FORMATION_NAMES.includes(t.formation) ? t.formation : ''} onChange={(e) => setFormation(e.target.value)}>
          {!FORMATION_NAMES.includes(t.formation) && <option value="">{t.formation}</option>}
          {FORMATION_NAMES.map((f) => <option key={f}>{f}</option>)}
        </select>
        <span className="muted small">Media del once</span> <Ovr v={teamRating} />
        <span className={`small ${ext > 3 ? 'bad' : 'muted'}`}>EXT {ext}/3</span>
      </div>
      <div className="row tight">
        <button className="sec small-btn" onClick={suggest}>🧑‍💼 Mejor once</button>
        <button className="sec small-btn" onClick={suggestAll}>🧑‍💼 Propuesta completa</button>
      </div>
      {initial.changes.length > 0 && <p className="small warn">{initial.changes.join('; ')}.</p>}
      <p className="small muted">{styleText(t.instr, t.formation)}</p>

      <div className="tboard">
        <svg viewBox="0 0 100 132" className="tpitch">
          <rect x="0" y="0" width="100" height="132" fill="#2e7a36" rx="2" />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x="0" y={k * 22} width="100" height="11" fill="#337f3b" />)}
          <rect x="2" y="2" width="96" height="128" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
          <line x1="2" y1="66" x2="98" y2="66" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
          <circle cx="50" cy="66" r="9" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
          <rect x="25" y="108" width="50" height="22" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
          <rect x="25" y="2" width="50" height="22" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
          {/* zonas: con un jugador elegido, su media en cada sitio */}
          {[0, 1, 2, 3, 4, 5].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const pos = zonePos(row, col);
              if (!pos) return null;
              const { x, y } = zxy(row, col);
              const z = zones?.find((q) => q.row === row && q.col === col);
              const occupied = t.slots.some((s) => s.row === row && s.col === col);
              return (
                <g key={`${row}-${col}`} onClick={() => sel !== null && !occupied && moveSlot(sel, row, col)} className={sel !== null && !occupied ? 'tap' : ''}>
                  <rect x={x - 9.5} y={y - 9} width="19" height="18" rx="2" fill={z ? zoneColor(z.best) : 'rgba(255,255,255,0.04)'} fillOpacity={z ? 0.85 : 1} stroke="rgba(0,0,0,0.25)" strokeWidth="0.3" />
                  {z && !occupied && (
                    <>
                      <text x={x} y={y + 1} fontSize="6" fontWeight="800" textAnchor="middle" fill="#111">{Math.round(z.best)}</text>
                      <text x={x} y={y + 6.2} fontSize="2.9" textAnchor="middle" fill="#111">{ROLE[z.roles[0]!.key]!.short}</text>
                      <text x={x} y={y - 4.5} fontSize="2.8" textAnchor="middle" fill="#111" opacity="0.7">{posEs(pos)}</text>
                    </>
                  )}
                  {!z && !occupied && <text x={x} y={y + 1.5} fontSize="3" textAnchor="middle" fill="#fff" opacity="0.35">{posEs(pos)}</text>}
                </g>
              );
            }),
          )}
          {t.slots.map((s, i) => {
            const { x, y } = zxy(s.row, s.col);
            const p = s.pid ? byId.get(s.pid) : undefined;
            const v = p ? ratingIn(p, i) : 0;
            const z = zones?.find((q) => q.row === s.row && q.col === s.col);
            return (
              <g key={i} className="tap" onClick={() => {
                if (sel === null) return setSel(i);
                if (sel === i) return setSel(null);
                // intercambiar jugadores entre dos huecos
                const a = t.slots[sel]!.pid, b = s.pid;
                const slots = t.slots.map((q) => ({ ...q }));
                slots[sel]!.pid = b;
                slots[i]!.pid = a;
                setT({ ...t, slots });
                setSel(null);
              }}>
                <circle cx={x} cy={y - 1} r="7" fill={sel === i ? '#ffd54a' : p ? '#f4f4f4' : '#888'} stroke="#111" strokeWidth="0.5" />
                <text x={x} y={y + 1.2} fontSize="5.2" fontWeight="800" textAnchor="middle" fill="#111">{p ? Math.round(v) : '?'}</text>
                <text x={x} y={y - 4.2} fontSize="2.6" textAnchor="middle" fill="#111">{ROLE[s.role]?.short}</text>
                <text x={x} y={y + 9.5} fontSize="3.4" fontWeight="700" textAnchor="middle" fill="#fff" stroke="#000" strokeWidth="0.25" paintOrder="stroke">{p ? p.short.split(' ').slice(-1)[0] : 'vacío'}</text>
                {z && sel !== i && <text x={x + 7} y={y - 5} fontSize="3.4" fontWeight="800" fill="#111">{Math.round(z.best)}</text>}
                {p && (p.condition < 75 || p.injury > 0 || p.ban > 0) && <text x={x - 8} y={y - 5} fontSize="4">{p.injury > 0 ? '🚑' : p.ban > 0 ? '⛔' : '🔋'}</text>}
              </g>
            );
          })}
        </svg>
        <p className="small muted">{sel === null ? 'Toca un jugador para ver dónde rinde (número = su media en esa zona con el mejor rol). Luego toca otra zona para moverlo o a otro jugador para intercambiarlos.' : 'Zonas coloreadas: verde rinde, rojo no. Toca una zona libre para mover el hueco.'}</p>
      </div>

      {selSlot && <SlotPanel t={t} idx={sel!} players={players} used={used} onRole={(r) => setT({ ...t, slots: t.slots.map((s, i) => (i === sel ? { ...s, role: r } : s)) })} onAssign={(pid) => assign(sel!, pid)} openPlayer={openPlayer} />}

      <Tabs value={tab} onChange={setTab} small options={[['once', 'Plantilla'], ['ataque', 'Ataque'], ['defensa', 'Defensa'], ['balon', 'Balón parado'], ['banquillo', 'Banquillo']]} />
      {tab === 'once' && <SquadFit t={t} players={players} openPlayer={openPlayer} />}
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
      {tab === 'banquillo' && (
        <section>
          <p className="small muted">Hasta 9 suplentes (5 cambios por partido). Toca para quitar o añadir.</p>
          <div className="lineup">
            {t.bench.map((id) => byId.get(id)).filter((p): p is TPlayer => !!p).map((p) => (
              <div key={p.id} className="lrow tap" onClick={() => setT({ ...t, bench: t.bench.filter((b) => b !== p.id) })}>
                <span className="pp">{posEs(p.positions[0]!)}</span>
                <span className="nm">{p.short}</span>
                <Ovr v={p.ovr} />
                <span className="small bad">quitar</span>
              </div>
            ))}
          </div>
          <h3>Fuera de la convocatoria</h3>
          <div className="lineup">
            {players.filter((p) => !used.has(p.id) && !t.bench.includes(p.id)).sort((a, b) => b.ovr - a.ovr).map((p) => (
              <div key={p.id} className={`lrow tap ${p.available ? '' : 'off'}`} onClick={() => p.available && t.bench.length < 9 && setT({ ...t, bench: [...t.bench, p.id] })}>
                <span className="pp">{posEs(p.positions[0]!)}</span>
                <span className="nm">{p.short}{p.injury > 0 ? ' 🚑' : p.ban > 0 ? ' ⛔' : ''}</span>
                <Ovr v={p.ovr} />
                <span className="small good">{p.available && t.bench.length < 9 ? 'añadir' : ''}</span>
              </div>
            ))}
          </div>
          <button className="sec small-btn" onClick={() => setT({ ...t, bench: pickBench(t.slots, players) })}>Banquillo automático</button>
        </section>
      )}
      <Toast text={msg} />
    </div>
  );
}

function zxy(row: number, col: number) {
  return { x: 12 + col * 19, y: 121 - row * 21.5 };
}

function guessFormation(slots: Tactic['slots']): string {
  const def = slots.filter((s) => s.row === 1 || (s.row === 2 && (s.col === 0 || s.col === 4) && slots.filter((q) => q.row === 1).length === 3)).length;
  const fw = slots.filter((s) => s.row === 5).length;
  const mid = 10 - def - fw;
  return `${def}-${mid}-${fw}`;
}

function Slider({ label, v, lo, hi, onChange, help }: { label: string; v: number; lo: string; hi: string; onChange: (v: number) => void; help?: string }) {
  return (
    <div className="tend">
      <div className="tl"><span>{label}</span><span className="muted small">{v < 35 ? lo : v > 65 ? hi : 'Normal'}</span></div>
      <input type="range" min={0} max={100} step={5} value={v} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}><span>{lo}</span><span>{hi}</span></div>
      {help && <div className="small muted">{help}</div>}
    </div>
  );
}

function SlotPanel({ t, idx, players, used, onRole, onAssign, openPlayer }: { t: Tactic; idx: number; players: TPlayer[]; used: Set<number | null>; onRole: (r: string) => void; onAssign: (pid: number) => void; openPlayer: (id: number) => void }) {
  const s = t.slots[idx]!;
  const pos = slotPos(s);
  const cur = s.pid ? players.find((p) => p.id === s.pid) : undefined;
  const roles = rolesFor(pos);
  const cands = players
    .filter((p) => (pos === 'GK') === (p.positions[0] === 'GK') || p.positions.includes(pos))
    .map((p) => ({ p, v: roleRating(p.attrs, p.positions, pos, s.role, p.foot, p.weak_foot) }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 12);
  return (
    <section className="slotpanel">
      <h3>{POS_NAME[pos]} ({posEs(pos)})</h3>
      <div className="roles">
        {roles.map((r) => {
          const v = cur ? roleRating(cur.attrs, cur.positions, pos, r.key, cur.foot, cur.weak_foot) : null;
          return (
            <button key={r.key} className={`rolebtn ${s.role === r.key ? 'on' : ''}`} onClick={() => onRole(r.key)}>
              <b>{r.name}</b>
              {v !== null && <span className="rv">{Math.round(v)}</span>}
              <small>{r.desc}</small>
            </button>
          );
        })}
      </div>
      {cur && <button className="sec small-btn" onClick={() => openPlayer(cur.id)}>Ver ficha de {cur.short}</button>}
      <h4>Quién rinde mejor aquí ({ROLE[s.role]?.name})</h4>
      <div className="lineup">
        {cands.map(({ p, v }) => (
          <div key={p.id} className={`lrow tap ${p.id === s.pid ? 'sel' : ''} ${p.available ? '' : 'off'}`} onClick={() => p.available && onAssign(p.id)}>
            <span className="pp">{posEs(p.positions[0]!)}</span>
            <span className="nm">{p.short}{used.has(p.id) && p.id !== s.pid ? ' ·en el once' : ''}{p.injury > 0 ? ' 🚑' : p.ban > 0 ? ' ⛔' : ''}</span>
            <Cupo c={cupoOf(p.nationality)} />
            <span className="en"><Bar v={p.condition} /></span>
            <b className="rv">{Math.round(v)}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function SquadFit({ t, players, openPlayer }: { t: Tactic; players: TPlayer[]; openPlayer: (id: number) => void }) {
  const inXi = new Map(t.slots.map((s, i) => [s.pid, i]));
  return (
    <section>
      <div className="lineup">
        {[...players].sort((a, b) => (inXi.has(a.id) ? 0 : t.bench.includes(a.id) ? 1 : 2) - (inXi.has(b.id) ? 0 : t.bench.includes(b.id) ? 1 : 2) || b.ovr - a.ovr).map((p) => {
          const si = inXi.get(p.id);
          return (
            <div key={p.id} className={`lrow tap ${p.available ? '' : 'off'}`} onClick={() => openPlayer(p.id)}>
              <span className="num">{p.shirt ?? ''}</span>
              <span className="pp">{posEs(p.positions[0]!)}</span>
              <span className="nm">{p.short}{p.injury > 0 ? ` 🚑${p.injury}d` : p.ban > 0 ? ' ⛔' : ''}</span>
              <span className="small muted">{si !== undefined ? `Titular (${posEs(slotPos(t.slots[si]!))})` : t.bench.includes(p.id) ? 'Banquillo' : ''}</span>
              <span className="en"><Bar v={p.condition} /></span>
              <Ovr v={p.ovr} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
