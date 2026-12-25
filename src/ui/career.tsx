/** Pantallas de la versión 2: cantera, entrenamiento, economía, cesiones, seguimiento, plan del entrenador y club propio. */
import { type ReactNode, useEffect, useState } from 'react';
import { call } from '../db/client';
import { FACILITY, FOCUS, type FocusKey, TRAIN } from '../core/career';
import type { Kit, Pattern } from '../core/clubs';
import { type NewClub, SQUADS, checkClub } from '../core/myclub';
import { Face } from './face';
import { FORMATION_NAMES, styleText } from '../core/tactics';
import { Bar, Loading, Modal, Ovr, PosTag, Rating, Shirt, Tabs, Toast, f0, f2, money, notifyChange, posEs, seasonLabel, useData, useSticky, type Nav } from './kit';

type Res = { ok: boolean; msg: string };
/** Ejecuta una operación, enseña lo que contesta y refresca las pantallas. */
function useAct() {
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const act = async (op: string, args: unknown, ok = '') => {
    try {
      const r = await call<Res | string | null | undefined>(op, args);
      const t = typeof r === 'string' ? r : r && typeof r === 'object' && 'msg' in r ? r.msg : ok;
      const good = !(r && typeof r === 'object' && 'ok' in r && !r.ok);
      if (t) setMsg({ t, ok: good });
      notifyChange();
      return good;
    } catch (e) { setMsg({ t: (e as Error).message, ok: false }); return false; }
  };
  return { act, toast: <Toast text={msg?.t} ok={msg?.ok} /> };
}
const Dots = ({ n, of = 5 }: { n: number; of?: number }) => <span className="dots" aria-label={`${n} de ${of}`}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</span>;
export const loadCls = (v: number) => (v >= 65 ? 'bad' : v >= 45 ? 'warn' : v >= 28 ? 'mid' : 'good');
export function LoadTag({ v }: { v: number }) {
  return <span className={`ltag ${loadCls(v)}`}>{v >= 65 ? 'Fundido' : v >= 45 ? 'Cargado' : v >= 28 ? 'Algo cargado' : 'Fresco'}</span>;
}

/* ================= Cantera ================= */
type Ac = ReturnType<typeof import('../core/queries').academy>;
export function AcademyScreen({ nav }: { nav: Nav }) {
  const { data, error } = useData<Ac>('academy', {}, []);
  const { act, toast } = useAct();
  const [sel, setSel] = useState<Ac['list'][number] | null>(null);
  if (!data) return <Loading error={error} />;
  return (
    <div>
      <div className="facrow"><span>Cantera <Dots n={data.level} /></span><span>Ojeadores <Dots n={data.scouting} /></span></div>
      <p className="small muted">Cada verano llega una hornada nueva. Crecen solos con las semanas; con 19 años, o suben o se marchan. El potencial es un margen: se afina con el tiempo y con mejores ojeadores.</p>
      {data.list.length === 0 && <p className="muted">Ahora no hay juveniles.</p>}
      <div className="lineup">
        {data.list.map((p) => (
          <button key={p.id} className="prow" onClick={() => setSel(p)}>
            <Face seed={p.face} nat={p.nat} age={p.age} kit={data.kit} size={38} />
            <PosTag p={p.pos} />
            <span className="ri"><b>{p.name}</b><small>{p.age} años · {p.height} cm{p.last ? ' · último año' : ''}{p.positions.length > 1 ? ` · ${p.positions.slice(1).map(posEs).join(', ')}` : ''}</small></span>
            <span className="potr"><small>Potencial</small><b>{p.lo}–{p.hi}</b></span>
            <Ovr v={p.ovr} />
          </button>
        ))}
      </div>
      {sel && (
        <Modal title={sel.name} onClose={() => setSel(null)}>
          <p className="small muted">{posEs(sel.pos)} · {sel.age} años · {sel.height} cm · media {sel.ovr} · puede llegar a {sel.lo}–{sel.hi}</p>
          <p className="small">En el primer equipo crecerá mucho más rápido si juega (o si lo cedes a un club donde tenga minutos).</p>
          <button onClick={async () => {
            const r = await call<Res & { pid?: number }>('promote', { id: sel.id }).catch((e: Error) => ({ ok: false, msg: e.message, pid: undefined }));
            setSel(null);
            notifyChange();
            if (r.ok && r.pid) nav.player(r.pid);
          }}>Subir al primer equipo</button>
          <button className="sec" onClick={async () => { await act('dropProspect', { id: sel.id }, `${sel.short} deja la cantera.`); setSel(null); }}>Dejarlo marchar</button>
        </Modal>
      )}
      {toast}
    </div>
  );
}

/* ================= Entrenamiento ================= */
type Tr = ReturnType<typeof import('../core/queries').training>;
export function TrainingScreen({ nav }: { nav: Nav }) {
  const { data, error } = useData<Tr>('training', {}, []);
  const { act, toast } = useAct();
  const [sort, setSort] = useSticky<'load' | 'young'>('trSort', 'load');
  if (!data) return <Loading error={error} />;
  const set = (o: Partial<Tr['plan']>) => act('setTraining', { ...data.plan, ...o });
  const list = [...data.players].sort((a, b) => (sort === 'load' ? b.load - a.load : a.age - b.age || b.pot - a.pot));
  return (
    <div>
      <section>
        <h3>Trabajo de la semana</h3>
        <div className="opts">{(Object.keys(FOCUS) as FocusKey[]).map((k) => <button key={k} className={data.plan.focus === k ? 'on' : ''} onClick={() => set({ focus: k })}>{FOCUS[k].name}<small>{FOCUS[k].desc}</small></button>)}</div>
        <h4>Intensidad</h4>
        <div className="seg">{(['Suave', 'Normal', 'Fuerte'] as const).map((l, i) => <button key={l} className={data.plan.intensity === i + 1 ? 'on' : ''} onClick={() => set({ intensity: (i + 1) as 1 | 2 | 3 })}>{l}</button>)}</div>
        <p className="small muted">Fuerte: progresan antes, pero llegan más cansados y se lesionan más. Suave: al revés.</p>
      </section>
      <section>
        <h3>Jugadores</h3>
        <p className="small muted">El cansancio se acumula partido a partido: con mucho, rinden menos y se lesionan más. Rotar lo baja. Toca a uno para darle un plan propio.</p>
        <Tabs value={sort} onChange={setSort} small options={[['load', 'Más cansados'], ['young', 'Más jóvenes']]} />
        <div className="lineup">
          {list.map((p) => (
            <button key={p.id} className="prow" onClick={() => nav.player(p.id)}>
              <PosTag p={p.pos} />
              <span className="ri"><b>{p.short}{p.injury ? ' 🚑' : ''}</b><small>{p.age} años · {p.train ? <>{p.train.startsWith('pos:') ? `aprende ${posEs(p.train.slice(4))}` : TRAIN[p.train]?.name} {Math.round(p.prog * 100)} %</> : 'sin plan propio'}{p.sdev ? <em className={p.sdev > 0 ? 'good' : 'bad'}> · {p.sdev > 0 ? '+' : ''}{p.sdev} este año</em> : null}</small></span>
              <LoadTag v={p.load} />
              <Ovr v={p.ovr} />
            </button>
          ))}
        </div>
      </section>
      {toast}
    </div>
  );
}
/** Plan individual desde la ficha del jugador. */
export function PlayerTraining({ id, gk, train, weeks, onDone }: { id: number; gk: boolean; train: { k: string; p: number } | null; weeks: { pos: string; weeks: number }[]; onDone: () => void }) {
  const set = async (k: string | null) => { await call('setPlayerTrain', { pid: id, k }); notifyChange(); onDone(); };
  const keys = Object.keys(TRAIN).filter((k) => (gk ? k === 'porteria' || k === 'fisico' || k === 'aereo' : k !== 'porteria'));
  const on = train?.k ?? '';
  return (
    <section>
      <h3>Entrenamiento individual</h3>
      <div className="chips wrap">
        <button className={`chip ${!on ? 'on' : ''}`} onClick={() => set(null)}>Ninguno</button>
        {keys.map((k) => <button key={k} className={`chip ${on === k ? 'on' : ''}`} onClick={() => set(k)}>{TRAIN[k]!.name}</button>)}
      </div>
      {weeks.length > 0 && <><h4>Aprender otro puesto</h4><div className="chips wrap">{weeks.map((w) => <button key={w.pos} className={`chip ${on === `pos:${w.pos}` ? 'on' : ''}`} onClick={() => set(`pos:${w.pos}`)}>{posEs(w.pos)} <small>{w.weeks} sem.</small></button>)}</div></>}
      {on && <><Bar v={Math.round((train?.p ?? 0) * 100)} cls="" /><p className="small muted">{on.startsWith('pos:') ? `Lleva un ${Math.round((train?.p ?? 0) * 100)} % aprendido.` : `Próxima mejora: ${Math.round((train?.p ?? 0) * 100)} %. Sube a la vez sus dos atributos más flojos de ese grupo.`}</p></>}
    </section>
  );
}

/* ================= Economía ================= */
type Fi = ReturnType<typeof import('../core/finance').financeView>;
export function FinanceScreen() {
  const { data, error } = useData<Fi>('finance', {}, []);
  const { act, toast } = useAct();
  const [ask, setAsk] = useState<{ t: string; cost: number; op: string; args: unknown } | null>(null);
  if (!data) return <Loading error={error} />;
  const inn = data.lines.filter((l) => l.total > 0), out = data.lines.filter((l) => l.total < 0);
  const sum = (a: Fi['lines']) => a.reduce((s, l) => s + l.total, 0);
  const max = Math.max(1, ...data.lines.map((l) => Math.abs(l.total)));
  const Line = ({ l }: { l: Fi['lines'][number] }) => <div className="finl"><span>{l.name}</span><i className={l.total > 0 ? 'in' : 'out'} style={{ width: `${(Math.abs(l.total) / max) * 100}%` }} /><b>{money(l.total)}</b></div>;
  return (
    <div>
      <div className="budget"><div><small>En caja, para fichar</small><b>{money(data.budget)}</b></div><div><small>Sueldos al año</small><b>{money(data.wages)}<span className="small muted"> de {money(data.wageBudget)}</span></b></div></div>
      <section>
        <h3>Esta temporada</h3>
        {data.lines.length === 0 && <p className="muted small">Todavía no hay movimientos. La televisión, el patrocinio y los sueldos entran cada mes; la taquilla, en cada partido en casa.</p>}
        {inn.length > 0 && <><h4>Entra <b className="good">{money(sum(inn))}</b></h4>{inn.map((l) => <Line key={l.kind} l={l} />)}</>}
        {out.length > 0 && <><h4>Sale <b className="bad">{money(-sum(out))}</b></h4>{[...out].reverse().map((l) => <Line key={l.kind} l={l} />)}</>}
      </section>
      <section>
        <h3>Estadio</h3>
        <p className="small">Caben {f0(data.capacity)}.{data.avg ? ` Media esta temporada: ${f0(data.avg)}.` : ''} A un partido normal querrían ir unas {f0(data.demand)} personas.</p>
        <div className="offrow"><span>Precio de la entrada<small>media de {Math.round(data.price)} €</small></span>
          <span className="kinput"><button className="sec small-btn" aria-label="Bajar el precio" onClick={() => act('setTicket', { v: data.ticket - 0.1 })} disabled={data.ticket <= 0.5}>−</button><b>{Math.round(data.ticket * 100)} %</b><button className="sec small-btn" aria-label="Subir el precio" onClick={() => act('setTicket', { v: data.ticket + 0.1 })} disabled={data.ticket >= 1.8}>+</button></span></div>
        {data.demand > data.capacity ? <p className="small warn">Se queda gente fuera: puedes subir el precio o ampliar.</p> : data.demand < data.capacity * 0.7 ? <p className="small muted">Sobran asientos. Ganar partidos, mejorar el equipo o bajar el precio trae más gente.</p> : null}
        {data.works ? <p className="small">🏗 Obras en marcha: {f0(data.works.cap)} asientos más en {data.works.days} días.</p> : <button className="sec" onClick={() => setAsk({ t: `¿Ampliar el estadio con ${f0(data.stadium.seats)} asientos? Tarda unos cuatro meses.`, cost: data.stadium.cost, op: 'expandStadium', args: {} })}>Ampliar {f0(data.stadium.seats)} asientos · {money(data.stadium.cost)}</button>}
      </section>
      <section>
        <h3>Instalaciones</h3>
        {data.facilities.map((x) => (
          <div key={x.k} className="facline">
            <span><b>{FACILITY[x.k].name}</b> <Dots n={x.level} /><small className="muted">{FACILITY[x.k].desc}</small></span>
            {x.cost === null ? <span className="small good">Al máximo</span> : <button className="sec small-btn" onClick={() => setAsk({ t: `¿Mejorar «${FACILITY[x.k].name}» al nivel ${x.level + 1}?`, cost: x.cost!, op: 'upgradeFacility', args: { k: x.k } })}>{money(x.cost)}</button>}
          </div>
        ))}
      </section>
      {ask && (
        <Modal title="Inversión" onClose={() => setAsk(null)}>
          <p>{ask.t}</p>
          <p className="small muted">Cuesta {money(ask.cost)}. En caja tienes {money(data.budget)}.</p>
          <button disabled={ask.cost > data.budget} onClick={async () => { await act(ask.op, ask.args); setAsk(null); }}>Pagar {money(ask.cost)}</button>
          <button className="sec" onClick={() => setAsk(null)}>Cancelar</button>
        </Modal>
      )}
      {toast}
    </div>
  );
}

/* ================= Cesiones ================= */
type Lo = ReturnType<typeof import('../core/queries').loans>;
export function LoansView({ nav }: { nav: Nav }) {
  const { data, error } = useData<Lo>('loans', {}, []);
  const { act, toast } = useAct();
  if (!data) return <Loading error={error} />;
  const Row = ({ p, sub, right }: { p: { id: number; pos: string; short: string; ovr: number; pot: number; age: number }; sub: ReactNode; right?: ReactNode }) => (
    <div className="prow">
      <button className="prin" onClick={() => nav.player(p.id)}><PosTag p={p.pos} /><span className="ri"><b>{p.short}</b><small>{sub}</small></span><Ovr v={p.ovr} /></button>
      {right}
    </div>
  );
  return (
    <>
      <section>
        <h3>Les vendría bien salir</h3>
        <p className="small muted">{data.window ? 'Jóvenes con margen que aquí apenas juegan. Entra en su ficha y pulsa «Ceder» para ver qué clubes los quieren.' : 'Jóvenes con margen que aquí apenas juegan. Con el mercado abierto (verano y enero) podrás cederlos desde su ficha.'}</p>
        {data.cand.length === 0 && <p className="small">Nadie por ahora.</p>}
        {data.cand.map((p) => <Row key={p.id} p={p} sub={`${p.age} años · pot. ${p.pot} · ${f0(p.mins)} minutos`} />)}
      </section>
      <section>
        <h3>Cedidos fuera</h3>
        {data.out.length === 0 && <p className="small">No tienes a nadie cedido.</p>}
        {data.out.map((p) => <Row key={p.id} p={p} sub={<>{p.at}{p.live ? <> · {p.gp} PJ{p.goals ? ` · ${p.goals} ⚽` : ''}{p.rating ? <> · <Rating v={p.rating} /></> : null}</> : ''}{p.sdev > 0 ? <em className="good"> · +{p.sdev} este año</em> : null}</>} right={data.window && !p.ext ? <button className="sec small-btn" onClick={() => act('recallLoan', { pid: p.id })}>Traer</button> : null} />)}
      </section>
      {data.inn.length > 0 && (
        <section>
          <h3>Prestados aquí</h3>
          {data.inn.map((p) => <Row key={p.id} p={p} sub={`del ${p.of}${p.opt ? ` · opción de ${money(p.opt)}` : ''}`} right={p.opt ? <button className="sec small-btn" onClick={() => act('useOption', { pid: p.id })}>Comprar</button> : null} />)}
        </section>
      )}
      {toast}
    </>
  );
}

/* ================= Seguimiento ================= */
type Wa = ReturnType<typeof import('../core/queries').watchList>;
export function WatchView({ nav }: { nav: Nav }) {
  const { data, error } = useData<Wa>('watchList', {}, []);
  const { act, toast } = useAct();
  if (!data) return <Loading error={error} />;
  return (
    <section>
      {data.length === 0 ? <p className="muted">Aún no sigues a nadie. En la ficha de cualquier jugador, toca la estrella ☆. Te avisaremos si sale a la venta, cambia de equipo, mejora o acaba contrato.</p> : <p className="small muted">Te avisamos en la bandeja si salen a la venta, cambian de equipo, mejoran o acaban contrato.</p>}
      {data.map((p) => (
        <div key={p.id} className="prow">
          <button className="prin" onClick={() => nav.player(p.id)}>
            {p.made !== null && <Face seed={p.made} nat={p.nat} age={p.age} size={32} />}
            <PosTag p={p.pos} />
            <span className="ri"><b>{p.short}</b><small>{p.club} · {p.age} años · pot. {p.pot}{p.tag ? <em className="tagw"> {p.tag}</em> : null}</small></span>
            <span className="rm"><b>{p.ask ? money(p.ask) : 'Libre'}</b><small>{p.ok ? `${money(p.wage)}/año` : 'no quiere venir'}</small></span>
            <Ovr v={p.ovr} />
          </button>
          <button className="star on" aria-label={`Dejar de seguir a ${p.short}`} onClick={() => act('toggleWatch', { pid: p.id })}>★</button>
        </div>
      ))}
      {toast}
    </section>
  );
}

/* ================= Plan del entrenador ================= */
type Pl = NonNullable<ReturnType<typeof import('../core/game').coachPlan>>;
export function CoachPlan({ onClose, onApply }: { onClose: () => void; onApply?: (t: Pl['tactic']) => void }) {
  const [p, setP] = useState<Pl | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { call<Pl | null>('coachPlan', {}).then((r) => (r ? setP(r) : setErr('No tienes partidos pendientes.'))).catch((e: Error) => setErr(e.message)); }, []);
  return (
    <Modal title={p ? `Plan contra ${p.rival}` : 'Estudiando al rival…'} onClose={onClose}>
      {err && <p className="bad small">{err}</p>}
      {!p && !err && <p className="muted">Tu entrenador está viendo sus partidos.</p>}
      {p && (
        <>
          <p className="small muted">{p.coach.name} · táctica {p.coach.tactics}{p.missed > 0 ? `. ${p.coach.tactics >= 80 ? 'Conoce bien a este rival.' : p.coach.tactics >= 65 ? 'Quizá se le escape algún detalle.' : 'Uno mejor vería más cosas.'}` : '. No se le ha escapado nada.'}</p>
          <ul className="plan">{p.notes.length ? p.notes.map((n) => <li key={n.t}><b>{n.t}</b><span>{n.why}</span></li>) : <li><b>Jugar a lo nuestro</b><span>No ve nada especial que cambiar contra este rival.</span></li>}</ul>
          <p className="small">{styleText(p.tactic.instr, p.tactic.formation)}</p>
          <button disabled={busy} onClick={async () => {
            setBusy(true);
            if (onApply) onApply(p.tactic); else { await call('saveTactic', { tactic: p.tactic }); notifyChange(); }
            onClose();
          }}>Aplicar plan y once</button>
          <button className="sec" onClick={onClose}>Dejarlo como está</button>
          <p className="small muted">Después puedes retocar lo que quieras en Táctica.</p>
        </>
      )}
    </Modal>
  );
}

/* ================= Crear club ================= */
const COLORS = ['#d8202f', '#8e1f2f', '#f07818', '#ffd200', '#b7ee4e', '#0a8a48', '#0c5a3c', '#5ab4e8', '#1a52b0', '#14285c', '#6b3fa0', '#e85fa0', '#f4f4f4', '#9aa3a8', '#1b1e27', '#6b4a2b'];
const PATTERNS: [Pattern, string][] = [['solid', 'Lisa'], ['stripes', 'Rayas'], ['hoops', 'Aros'], ['halves', 'Mitades'], ['sash', 'Banda']];
const lum = (h: string) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11;
const Swatch = ({ v, on }: { v: string; on: (c: string) => void }) => <div className="swatch">{COLORS.map((c) => <button key={c} aria-label={`Color ${c}`} className={c === v ? 'on' : ''} style={{ background: c }} onClick={() => on(c)} />)}</div>;
type Opt = { id: number; name: string; comp_id: number; level: number };
export function CreateClub({ clubs, comps, onDone, onBack }: { clubs: Opt[]; comps: [string, string][]; onDone: () => void; onBack: () => void }) {
  const [comp, setComp] = useState(comps[comps.length - 1]![0]);
  const inComp = clubs.filter((c) => String(c.comp_id) === comp).sort((a, b) => a.level - b.level);
  const [f, setF] = useState({ name: '', short: '', city: '', stadium: '', capacity: 12000 });
  const [shirt, setShirt] = useState('#0c5a3c'), [shirt2, setShirt2] = useState('#f4f4f4'), [shorts, setShorts] = useState('#f4f4f4'), [pattern, setPattern] = useState<Pattern>('solid');
  const [rep, setRep] = useState<number | null>(null);
  const [squad, setSquad] = useState<NewClub['squad']>('media'), [cash, setCash] = useState<NewClub['money']>('normal'), [formation, setFormation] = useState('4-3-3');
  const [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null), [touched, setTouched] = useState(false);
  const replace = inComp.some((c) => c.id === rep) ? rep! : inComp[0]?.id ?? 0;
  const auto = f.name.normalize('NFD').replace(/[^\p{L} ]/gu, '').split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w));
  const short = (f.short || (auto.length >= 3 ? auto.slice(0, 3).map((w) => w[0]).join('') : (auto[0] ?? '').slice(0, 3))).toUpperCase();
  const home: Kit = { shirt, shirt2, shorts, socks: shirt, pattern };
  const alt = Math.abs(lum(shirt) - lum(shirt2)) > 60 ? shirt2 : lum(shirt) > 130 ? '#1b1e27' : '#f4f4f4';
  const away: Kit = { shirt: alt, shirt2: shirt, shorts: alt, socks: alt, pattern: 'solid' };
  const full: NewClub = { name: f.name, short, city: f.city, stadium: f.stadium || (f.name ? `Estadio ${f.city || f.name}` : ''), capacity: f.capacity, home, away, replace, squad, money: cash, formation };
  const bad = checkClub(full);
  const Seg = <T extends string>({ v, set, o }: { v: T; set: (x: T) => void; o: [T, string][] }) => <div className="seg">{o.map(([k, l]) => <button key={k} className={k === v ? 'on' : ''} onClick={() => set(k)}>{l}</button>)}</div>;
  return (
    <div className="mkclub">
      <button className="back" onClick={onBack}>‹ Elegir un club que ya existe</button>
      <h1>Crea tu club</h1>
      <div className="mkprev"><Shirt kit={home} size={84} num={10} /><Shirt kit={away} size={60} num={10} /><div><b>{f.name || 'Tu equipo'}</b><small>{short || '···'} · {full.stadium || 'tu estadio'}</small></div></div>
      <section>
        <label className="field">Nombre<input type="text" maxLength={28} value={f.name} placeholder="Ej.: Atlético Aldeano" onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <div className="two"><label className="field">Abreviatura<input type="text" maxLength={4} value={f.short} placeholder={short || 'ATA'} onChange={(e) => setF({ ...f, short: e.target.value.toUpperCase() })} /></label>
          <label className="field">Ciudad o pueblo<input type="text" maxLength={24} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label></div>
        <label className="field">Estadio<input type="text" maxLength={32} value={f.stadium} placeholder={full.stadium || 'Municipal'} onChange={(e) => setF({ ...f, stadium: e.target.value })} /></label>
        <label className="field">Aforo<Seg v={String(f.capacity)} set={(v) => setF({ ...f, capacity: Number(v) })} o={[['5000', '5.000'], ['12000', '12.000'], ['25000', '25.000'], ['45000', '45.000']]} /></label>
      </section>
      <section>
        <h3>Equipación</h3>
        <Seg v={pattern} set={setPattern} o={PATTERNS} />
        <h4>Camiseta</h4><Swatch v={shirt} on={setShirt} />
        <h4>{pattern === 'solid' ? 'Color secundario (y visitante)' : 'Segundo color'}</h4><Swatch v={shirt2} on={setShirt2} />
        <h4>Pantalón</h4><Swatch v={shorts} on={setShorts} />
      </section>
      <section>
        <h3>Dónde empieza</h3>
        {comps.length > 1 && <Seg v={comp} set={setComp} o={comps} />}
        <label className="field">Ocupa la plaza de<select value={replace} onChange={(e) => setRep(Number(e.target.value))}>{inComp.map((c) => <option key={c.id} value={c.id}>{c.name} (nivel {c.level})</option>)}</select></label>
        <p className="small muted">Ese equipo baja a las categorías inferiores con sus jugadores, y podrás ficharlos.</p>
        <h4>Plantilla</h4>
        <div className="opts">{(Object.keys(SQUADS) as NewClub['squad'][]).map((k) => <button key={k} className={squad === k ? 'on' : ''} onClick={() => setSquad(k)}>{SQUADS[k].split(':')[0]}<small>{SQUADS[k].split(':')[1] ?? ''}</small></button>)}</div>
        <h4>Dinero</h4>
        <Seg v={cash} set={setCash} o={[['justo', 'Lo justo'], ['normal', 'Normal'], ['rico', 'Dueño rico']]} />
        <label className="field">Dibujo de la casa<select value={formation} onChange={(e) => setFormation(e.target.value)}>{FORMATION_NAMES.map((x) => <option key={x}>{x}</option>)}</select></label>
      </section>
      {touched && bad && <p className="bad small">{bad}</p>}
      {err && <p className="bad small">{err}</p>}
      <button className="mkgo" disabled={busy} onClick={async () => {
        setTouched(true);
        if (bad) return;
        setBusy(true);
        try { await call('createClub', full); notifyChange(); onDone(); } catch (e) { setErr((e as Error).message); setBusy(false); }
      }}>{busy ? 'Fundando el club…' : 'Fundar el club'}</button>
    </div>
  );
}

/* ================= Resumen de la temporada ================= */
type Rc = NonNullable<ReturnType<typeof import('../core/queries').recap>>;
const AWARD: Record<string, [string, string, (v: number) => string]> = {
  mvp: ['⭐', 'Mejor jugador', (v) => `nota ${f2(v)}`], goles: ['⚽', 'Máximo goleador', (v) => `${v} goles`], asist: ['🎯', 'Máximo asistente', (v) => `${v} asistencias`],
  portero: ['🧤', 'Mejor portero', (v) => `${f2(v)} goles por partido`], joven: ['🌱', 'Mejor joven', (v) => `nota ${f2(v)}`],
};
export function Recap({ onClose, nav }: { onClose: () => void; nav: Nav }) {
  const { data: r, error } = useData<Rc | null>('recap', {}, []);
  if (r === null) return null;
  const go = (id: number) => { onClose(); nav.player(id); };
  return (
    <Modal title={r ? `Así fue la ${seasonLabel(r.season)}` : 'Resumen'} onClose={onClose}>
      {!r ? <Loading error={error} /> : (
        <div className="recap">
          {r.pos && <p className="rpos"><b>{r.pos.pos}º</b><span>{r.compName}<br />{r.pos.pts} puntos</span></p>}
          <h4>Campeones</h4>
          <div className="rchamps">{r.champs.map((c) => <span key={c.comp} className={c.me ? 'me' : ''}><Shirt kit={c.kit} size={22} /><span><small>{c.comp}</small><b>{c.name}{c.me ? ' 🏆' : ''}</b></span></span>)}</div>
          {r.awards.length > 0 && <><h4>Premios</h4>
            {r.awards.map((a) => { const d = AWARD[a.kind]; return d ? <button key={a.kind} className={`raw ${a.me ? 'me' : ''}`} onClick={() => go(a.player_id)}><span>{d[0]}</span><span><small>{d[1]}</small><b>{a.short} <em>{a.club}</em></b></span><i>{d[2](a.value)}</i></button> : null; })}</>}
          <h4>Los tuyos</h4>
          {([['Más goles', r.mine.goals, (v: number) => `${v}`], ['Más asistencias', r.mine.assists, (v: number) => `${v}`], ['Mejor nota', r.mine.rating, f2]] as [string, { id: number; short: string; v: number } | null, (v: number) => string][]).map(([l, x, f]) => x && x.v > 0 ? <button key={l} className="raw" onClick={() => go(x.id)}><span><small>{l}</small><b>{x.short}</b></span><i>{f(x.v)}</i></button> : null)}
          {r.mine.up && <button className="raw" onClick={() => go(r.mine.up!.id)}><span><small>El que más ha mejorado</small><b>{r.mine.up.short}</b></span><i className="good">+{r.mine.up.d} (media {r.mine.up.now})</i></button>}
          {r.mine.down && <button className="raw" onClick={() => go(r.mine.down!.id)}><span><small>El que más ha bajado</small><b>{r.mine.down.short}</b></span><i className="bad">{r.mine.down.d} (media {r.mine.down.now})</i></button>}
          <h4>Novedades</h4>
          <ul className="plain">{r.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
          <button onClick={onClose}>A por la {seasonLabel(r.season + 1)}</button>
        </div>
      )}
    </Modal>
  );
}
