/** Pantallas: inicio, plantilla, ficha, competición, partido, mercado, club y datos. */
import { CLIMA } from '../core/weather';
import { useEffect, useMemo, useState } from 'react';
import { call, setProgressListener } from '../db/client';
import { ATTR_GROUPS, ATTR_LABEL, POS_NAME, type Pos, attrColor } from '../core/attributes';
import { ROLE, rolesFor } from '../core/tactics';
import { styleEs, styleWhat } from '../core/styles';
import type { AdvanceResult } from '../core/game';
import { clearLive, savedLive } from './livegame';
import type { FixtureView } from '../core/queries';
import {
  Back, Bar, Confirm, Modal, barColor, Cupo, Loading, Ovr, RoleOvr, PosTag, Rating, Shirt, Table, Tabs, Toast, country, f0, f1, f2, money, notifyChange, pct, posEs, seasonLabel, useData, useSticky, type Nav, type Col, EV_ICON, posRank,
} from './kit';
import type { Kit } from '../core/clubs';
import { zonePos } from '../core/attributes';
import { Face } from './face';
import { CupsScreen, NationsScreen, ShirtPicker, ShirtTools, flag } from './world';
import { CoachPlan, LoadTag, LoansView, PlayerTraining, Recap, WatchView } from './career';

/* ================= Inicio ================= */
type HomeData = NonNullable<Awaited<ReturnType<typeof import('../core/queries').home>>> & { club: { id: number; name: string; short: string; comp: number; budget: number; wageBudget: number; wages: number; kit: Kit; stadium: string; level: number } };

export function HomeScreen({ nav, playLive }: { nav: Nav; playLive: (fixtureId: number) => void }) {
  const { data, error, reload } = useData<HomeData>('home', {}, []);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [season, setSeason] = useState(false);
  const [plan, setPlan] = useState(false);
  const w = useWorld();
  if (!data) return <Loading error={error} />;
  const today = data.next && data.next.day === data.universe.day && !data.next.played;
  const advance = async (mode: 'match' | 'day' | 'week') => {
    setBusy('Avanzando…');
    setProgressListener((p) => setBusy((p as unknown as { msg: string }).msg));
    try {
      const r = await call<AdvanceResult>('advance', { mode });
      notifyChange();
      if (r.stop === 'season') setMsg('Temporada terminada: revisa el resumen y empieza la siguiente.');
      if (r.stop === 'market') setMsg('Hoy es el último día de mercado. Si no quieres hacer nada, pulsa otra vez «Continuar».');
      reload();
    } catch (e) {
      setMsg((e as Error).message);
    }
    setProgressListener(null);
    setBusy(null);
  };
  const simulate = async () => {
    setBusy('Simulando tu partido…');
    setProgressListener((p) => setBusy((p as unknown as { msg: string }).msg));
    try {
      const r = await call<{ fixtureId: number | null }>('simulateMine', {});
      clearLive();
      notifyChange();
      if (r.fixtureId) nav.match(r.fixtureId);
    } catch (e) {
      setMsg((e as Error).message);
    }
    setProgressListener(null);
    setBusy(null);
  };
  const newSeason = async () => {
    setBusy('Preparando la nueva temporada…');
    try {
      await call<string[]>('nextSeason', {});
      notifyChange();
      setSeason(true);
    } catch (e) {
      setMsg((e as Error).message);
    }
    setBusy(null);
  };
  const c = data.club;
  const pv = data.preview;
  return (
    <div>
      <div className="club-head">
        <Shirt kit={c.kit} size={40} />
        <div>
          <h1>{c.name}</h1>
          <div className="muted small">{data.universe.date} · {seasonLabel(data.universe.season)} · {data.compName}{data.table.find((r) => r.club_id === c.id)?.pj ? ` · ${data.pos}º` : ''}</div>
        </div>
      </div>
      <div className="moneybar">
        <span><small className="muted">Fichajes</small><b>{money(c.budget)}</b></span>
        <span><small className="muted">Sueldos</small><b className={c.wages > c.wageBudget ? 'bad' : ''}>{money(c.wages)} / {money(c.wageBudget)}</b></span>
        <span><small className="muted">Mercado</small><b className={data.universe.window ? 'good' : 'muted'}>{data.universe.window ? 'Abierto' : 'Cerrado'}</b></span>
      </div>

      {data.seasonEnded ? (
        <section className="hero">
          <h3>Fin de temporada</h3>
          <>
              {data.expiring.length > 0 && <Expiring list={data.expiring} nav={nav} last />}
              <p>Se han jugado todas las competiciones. Al empezar la siguiente: ascensos y descensos, evolución de los jugadores (los jóvenes mejoran, los veteranos bajan), retiradas, contratos que acaban y canteranos nuevos.</p>
              <button onClick={newSeason} disabled={!!busy}>Empezar la temporada {seasonLabel(data.universe.season + 1)}</button>
          </>
        </section>
      ) : data.next ? (
        <section className="hero nextmatch">
          <div className="small muted">{today ? 'HOY' : 'Próximo partido'} · {data.next.compName} · {data.next.label} · {data.next.date}</div>
          <div className="vsline">
            <span className="tm"><Shirt kit={data.next.home.kit} size={34} /><b>{data.next.home.name}</b></span>
            <span className="vs">vs</span>
            <span className="tm"><Shirt kit={data.next.away.kit} size={34} /><b>{data.next.away.name}</b></span>
          </div>
          {data.next.clima && <p className="small climaline">{CLIMA[data.next.clima].icon} <b>{CLIMA[data.next.clima].name}</b>{CLIMA[data.next.clima].what ? `. ${CLIMA[data.next.clima].what}` : ''}</p>}
          {data.next.agg && <p className="small aggline">Ida: {data.next.agg[0]}–{data.next.agg[1]}. Si acaba igualada, prórroga y penaltis.</p>}
          {pv && (
            <div className="preview small">
              <div><b>{pv.rival.name}</b>: {pv.rival.pj > 0 ? `${pv.rival.pos}º, forma ${pv.rival.form} · ` : ''}{pv.style}</div>
              <div>Claves: {pv.key.map((k) => `${k.short} (${posEs(k.pos!)} ${k.ovr})`).join(', ')}</div>
              {pv.tips.length > 0 && <div className="tips">{pv.tips.join(' ')}</div>}
            </div>
          )}
          {today ? (
            <div className="row">
              <button onClick={() => playLive(data.next!.id)} disabled={!!busy}>{savedLive()?.fixture === data.next.id ? 'Retomar el partido' : 'Jugar en directo'}</button>
              <button className="sec" onClick={simulate} disabled={!!busy}>Simular</button>
              <button className="sec" onClick={() => nav.tab('tactica')}>Táctica</button>
              <button className="planbtn" onClick={() => setPlan(true)} disabled={!!busy}>Plan del entrenador<small>Prepara el partido contra este rival</small></button>
            </div>
          ) : (
            <div className="row">
              <button onClick={() => advance('match')} disabled={!!busy}>Continuar hasta el partido</button>
              <button className="sec" onClick={() => advance('day')} disabled={!!busy}>Un día</button>
            </div>
          )}
        </section>
      ) : (
        <section className="hero">
          <p>No te quedan partidos esta temporada.</p>
          <div className="row">
            <button onClick={() => advance('match')} disabled={!!busy}>Continuar hasta el final</button>
            <button className="sec" onClick={() => advance('week')} disabled={!!busy}>Una semana</button>
          </div>
        </section>
      )}
      {busy && <p className="muted busyline">{busy}</p>}
      {plan && <CoachPlan onClose={() => setPlan(false)} onApply={(t) => { void call('saveTactic', { tactic: t }).then(() => { notifyChange(); setMsg('Plan aplicado. Puedes retocarlo en Táctica.'); }); }} />}
      {data.closes !== null && data.closes <= 7 && !data.seasonEnded && (
        <section className="closing tap" onClick={() => nav.tab('mercado')}>
          <b>{data.closes === 0 ? 'Hoy cierra el mercado' : data.closes === 1 ? 'El mercado cierra mañana' : `El mercado cierra en ${data.closes} días`}</b>
          <span className="small">Si te falta alguien, es ahora. Toca para ir al Mercado.</span>
        </section>
      )}
      {data.pause && (
        <section className="pausebox small tap" onClick={() => nav.nations()}>
          <b>{data.pause.on ? `Parón de selecciones hasta el ${data.pause.to.replace(/ \d{4}$/, '')}` : `Parón de selecciones desde el ${data.pause.from.replace(/ \d{4}$/, '')}`}</b>
          <p className="muted">{data.pause.who.length ? `Se van: ${data.pause.who.map((p) => `${p.short} (${p.nat})`).join(', ')}.` : 'No se va ninguno de los tuyos.'}</p>
        </section>
      )}
      {data.talks.map((t) => <Talk key={t.id} t={t} nav={nav} onSay={(m) => { setMsg(m); reload(); }} />)}
      {season && <Recap onClose={() => setSeason(false)} nav={nav} />}
      {!season && !data.seasonEnded && data.universe.day < 30 && data.last.length === 0 && data.hasRecap && <button className="sec" onClick={() => setSeason(true)}>Ver el resumen de la temporada pasada</button>}

      {(data.injured.length > 0 || data.banned.length > 0) && (
        <section className="alerts small">
          {data.injured.map((p) => <div key={p.short}>🚑 {p.short}: {p.injury_days} días</div>)}
          {data.banned.map((p) => <div key={p.short}>⛔ {p.short}: sancionado ({p.ban})</div>)}
        </section>
      )}
      {data.tired.length > 0 && !data.seasonEnded && (
        <section className="tiredbox small">
          <b>Les vendría bien descansar</b>
          <div className="chips wrap">{data.tired.slice(0, 8).map((p) => <button key={p.id} className="chip" onClick={() => nav.player(p.id)}>{p.short} <LoadTag v={p.load} /></button>)}</div>
        </section>
      )}
      {!data.seasonEnded && data.expiring.length > 0 && <section><Expiring list={data.expiring} nav={nav} /></section>}
      {data.offers > 0 && (
        <section className="tap" onClick={() => nav.tab('mercado')}>💼 Tienes {data.offers} oferta{data.offers > 1 ? 's' : ''} por tus jugadores. Tócalo para verlas.</section>
      )}

      <section>
        <h3>Clasificación</h3>
        <table className="minitbl">
          <thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th><th>Racha</th></tr></thead>
          <tbody>
            {data.table.flatMap((r, i) => [
              ...(i && r.pos !== data.table[i - 1]!.pos + 1 ? [<tr key={`c${r.pos}`} className="cutrow"><td colSpan={6}>···</td></tr>] : []),
              <tr key={r.club_id} className={r.club_id === c.id ? 'me' : ''} onClick={() => nav.club(r.club_id)}>
                <td><span className={`zone ${w ? zoneOf(w, c.comp, r.pos, data.tableSize) : ''}`}>{r.pos}</span></td><td>{r.name}</td><td>{r.pj}</td><td>{r.gf - r.gc > 0 ? '+' : ''}{r.gf - r.gc}</td><td><b>{r.pts}</b></td><td><Form f={r.form} /></td>
              </tr>,
            ])}
          </tbody>
        </table>
        <button className="sec small-btn" onClick={() => nav.tab('competicion')}>Ver la clasificación entera</button>
        <p className="small muted">Objetivo de la directiva: <b>{data.objective.text}</b>. No te van a despedir: si lo superas, más presupuesto; si no, menos.</p>
      </section>

      {data.last.length > 0 && (
        <section>
          <h3>Últimos resultados</h3>
          <FixtureList list={data.last} me={c.id} onOpen={nav.match} />
        </section>
      )}

      <section>
        <h3>Novedades</h3>
        <ul className="plain news">
          {data.news.map((n) => {
            const [body, ref] = n.body.split('§');
            return (
              <li key={n.id} className={ref ? 'tap' : ''} onClick={() => ref && nav.match(Number(ref))}>
                <b>{n.title}</b>
                {body && <div className="small muted">{body}</div>}
              </li>
            );
          })}
        </ul>
        <button className="sec small-btn" onClick={() => nav.tab('club')}>Ver todas</button>
      </section>
      <Toast text={msg} />
    </div>
  );
}

function Talk({ t, nav, onSay }: { t: HomeData['talks'][number]; nav: Nav; onSay: (m: string) => void }) {
  return (
    <section className="talk">
      <b className={t.pid ? 'tap' : ''} onClick={() => t.pid && nav.player(t.pid)}>{t.title}</b>
      <p className="small">{t.text}</p>
      {t.choices.map((c) => <button key={c.k} className="sec" onClick={async () => { const m = await call<string>('decide', { id: t.id, k: c.k }).catch((e: Error) => e.message); notifyChange(); onSay(m); }}>{c.label}<small>{c.hint}</small></button>)}
    </section>
  );
}

function Expiring({ list, nav, last }: { list: HomeData['expiring']; nav: Nav; last?: boolean }) {
  return (
    <div className="expiring small">
      <b>📄 {list.length === 1 ? 'Un contrato acaba' : `${list.length} contratos acaban`} en junio</b>
      <p className="muted">{last ? 'Última oportunidad: si no renuevan antes de empezar la nueva temporada, se van gratis.' : 'Si no renuevan, se irán gratis; desde enero ya pueden firmar con otro club.'} Toca para renovar.</p>
      <div className="chips wrap">{list.map((p) => <button key={p.id} className="chip" onClick={() => nav.player(p.id)}>{p.short} <b>{p.ovr}</b> <small className="muted">{p.age}</small></button>)}</div>
    </div>
  );
}

export function FixtureList({ list, me, onOpen }: { list: FixtureView[]; me?: number; onOpen: (id: number) => void }) {
  return (
    <div className="fixtures">
      {list.map((f) => {
        const res = f.played && me ? (f.home.id === me ? f.hg! - f.ag! : f.ag! - f.hg!) : null;
        return (
          <div key={f.id} className={`fx ${f.played ? 'tap' : ''} ${f.home.id === me || f.away.id === me ? 'me' : ''}`} onClick={() => f.played && onOpen(f.id)}>
            <span className="fd small muted">{f.date}<br /><span className={`compbadge c${f.comp < 100 ? f.comp : 4}`}>{f.comp === 1 ? '1ª' : f.comp === 2 ? '2ª' : f.comp === 3 ? 'Copa' : f.comp === 8 ? 'Superc.' : f.comp === 9 ? 'Superc.' : f.comp === 13 ? 'M. Clubes' : f.comp === 14 ? 'Interc.' : f.comp === 10 ? 'UCL' : f.comp === 11 ? 'UEL' : f.comp === 12 ? 'UECL' : f.compName}</span></span>
            <span className="fh"><Shirt kit={f.home.kit} size={16} /> {f.home.short}</span>
            <span className={`fs ${res === null ? '' : res > 0 ? 'win' : res < 0 ? 'loss' : 'draw'}`}>{f.played ? `${f.hg}-${f.ag}${f.hp !== null ? ` (${f.hp}-${f.ap})` : ''}` : '–'}</span>
            <span className="fa">{f.away.short} <Shirt kit={f.away.kit} size={16} /></span>
          </div>
        );
      })}
    </div>
  );
}

/* ================= Plantilla ================= */
type SquadRow = ReturnType<typeof import('../core/queries').squad>[number];
export function SquadScreen({ clubId, nav, mine }: { clubId: number; nav: Nav; mine?: boolean }) {
  const { data, error } = useData<SquadRow[]>('squad', { clubId }, [clubId]);
  const [view, setView] = useSticky<'gen' | 'stats' | 'card' | 'contr'>('squadView', 'gen');
  const [msg, setMsg] = useState<string | null>(null);
  const w = useWorld();
  if (!data) return <Loading error={error} />;
  const base: Col<SquadRow>[] = [
    { key: 'n', label: 'Jugador', left: true, value: (r) => r.short, render: (r) => <span className="pname"><span className="num">{r.shirt ?? ''}</span> {r.made !== null && <Face seed={r.made} nat={r.nat} age={r.age} size={20} />}{r.short}{r.injury > 0 ? ' 🚑' : r.ban > 0 ? ' ⛔' : ''}{r.listed ? ' 💲' : ''}{r.loanFrom ? ' 🔁' : ''}{r.next ? ' 👋' : ''}{r.sdev ? <em className={`sdev ${r.sdev > 0 ? 'good' : 'bad'}`}>{r.sdev > 0 ? `▲${r.sdev}` : `▼${-r.sdev}`}</em> : null}</span> },
    { key: 'pos', label: 'Pos', value: (r) => posRank(r.pos), render: (r) => <PosTag p={r.pos} />, asc: true },
    { key: 'ovr', label: 'Med', value: (r) => r.ovr, render: (r) => <Ovr v={r.ovr} /> },
  ];
  const cols: Record<string, Col<SquadRow>[]> = {
    gen: [...base,
      { key: 'pot', label: 'Pot', value: (r) => r.pot },
      { key: 'age', label: 'Edad', value: (r) => r.age },
      { key: 'cond', label: 'Físico', value: (r) => r.condition, render: (r) => <span style={{ display: 'inline-block', width: 44 }}><Bar v={r.condition} /></span> },
      { key: 'load', label: 'Cansancio', value: (r) => r.load, render: (r) => <LoadTag v={r.load} /> },
      { key: 'mor', label: 'Moral', value: (r) => r.morale },
      { key: 'cupo', label: 'Cupo', value: (r) => r.cupo, render: (r) => <Cupo c={r.cupo} /> },
    ],
    stats: [...base,
      { key: 'gp', label: 'PJ', value: (r) => r.gp },
      { key: 'min', label: 'Min', value: (r) => r.mins },
      { key: 'g', label: 'Gol', value: (r) => r.goals },
      { key: 'a', label: 'Asis', value: (r) => r.assists },
      { key: 'r', label: 'Nota', value: (r) => r.rating, render: (r) => <Rating v={r.rating} /> },
    ],
    card: [...base,
      ...(['pac', 'sho', 'pas', 'dri', 'def', 'phy'] as const).map((k) => ({ key: k, label: { pac: 'RIT', sho: 'TIR', pas: 'PAS', dri: 'REG', def: 'DEF', phy: 'FÍS' }[k], value: (r: SquadRow) => r.card[k] })),
    ],
    contr: [...base,
      { key: 'val', label: 'Valor', value: (r) => r.value, render: (r) => money(r.value) },
      { key: 'wage', label: 'Sueldo', value: (r) => r.wage, render: (r) => money(r.wage) },
      { key: 'ct', label: 'Hasta', value: (r) => r.contract, render: (r) => String(r.contract + 1) },
      { key: 'nat', label: 'País', value: (r) => country(r.nat), left: true },
    ],
  };
  return (
    <div>
      <Tabs value={view} onChange={setView} small options={[['gen', 'General'], ['stats', 'Estadísticas'], ['card', 'Carta'], ['contr', 'Contratos']]} />
      <Table id={`squad-${view}`} cols={cols[view]!} rows={data} rowKey={(r) => r.id} onRow={(r) => nav.player(r.id)} />
      <p className="small muted">{data.length} jugadores{w?.extLimit ? ` · extracomunitarios: ${data.filter((p) => p.cupo === 'EXT').length} (máx. ${w.extLimit} en el once)` : ''} · media de edad {f1(data.reduce((s, p) => s + p.age, 0) / Math.max(1, data.length))}</p>
      {mine && <ShirtTools onMsg={setMsg} />}
      <Toast text={msg} />
    </div>
  );
}

/* ================= Ficha de jugador ================= */
type PD = NonNullable<ReturnType<typeof import('../core/queries').playerDetail>>;

export function PlayerScreen({ id, nav }: { id: number; nav: Nav }) {
  const { data, error, reload } = useData<PD>('player', { id }, [id]);
  const [tab0, setTab] = useSticky<'sum' | 'attr' | 'games' | 'train'>('ptab2', 'sum');
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [zone, setZone] = useState<string | null>(null);
  const [field, setField] = useState(false);
  const [allG, setAllG] = useState(false);
  const [num, setNum] = useState(false);
  if (!data) return <Loading error={error} />;
  const p = data;
  const isGk = p.positions[0] === 'GK';
  const seenPos = new Set<string>();
  const posBest = (isGk ? p.zones.filter((z) => z.pos === 'GK') : [...p.zones].filter((z) => z.pos !== 'GK').sort((a, b) => b.best - a.best)).filter((z) => !seenPos.has(z.pos) && seenPos.add(z.pos)).slice(0, 4);
  const canTrain = p.mine && !p.loanFrom && !p.mineAway;
  const tab = tab0 === 'train' && !canTrain ? 'sum' : tab0;
  // lo que lleva este año, sumando todas las competiciones
  const S = Math.max(0, ...p.seasons.map((r) => Number(r.season)));
  const yr = p.seasons.filter((r) => Number(r.season) === S), tot = (k: string) => yr.reduce((t, r) => t + Number((r as Record<string, unknown>)[k] ?? 0), 0);
  const gp = tot('gp'), note = gp ? yr.reduce((t, r) => t + Number(r.rating) * Number(r.gp), 0) / gp : 0;
  const games = allG ? p.games : p.games.slice(0, 6);
  return (
    <div>
      <Back onBack={nav.back} />
      <div className="phead2">
        <div className={`pcard ${p.made !== null ? 'withface' : ''}`}>
          {p.made !== null && <Face seed={p.made} nat={p.nat} age={p.age} kit={p.club?.kit} size={64} />}
          <Ovr v={p.ovr} big={p.made === null} />
          <div className="small">{posEs(p.positions[0]!)}</div>
        </div>
        <div>
          <h1>{p.name}{!p.mine && <button className={`star ${p.watched ? 'on' : ''}`} aria-label={p.watched ? 'Dejar de seguir' : 'Seguir a este jugador'} onClick={async () => { const on = await call<boolean>('toggleWatch', { pid: p.id }); setMsg({ t: on ? 'En seguimiento: te avisaremos de lo que le pase.' : 'Ya no lo sigues.', ok: true }); reload(); notifyChange(); }}>{p.watched ? '★' : '☆'}</button>}</h1>
          <div className="small muted">
            {p.positions.map((x) => posEs(x)).join(' / ')} · {p.age} años · {country(p.nat)} <Cupo c={p.cupo} />
          </div>
          <div className="pbody"><b>{p.height} cm</b> · {p.foot === 'I' ? 'Zurdo' : 'Diestro'} · Pierna mala {p.weakFoot}/5</div>
          <div className="small muted">
            {p.club ? <span className="tap link" onClick={() => nav.club(p.club!.id)}>{p.club.name}</span> : 'Agente libre'}{p.shirt && !(p.mine && !p.mineAway) ? ` · dorsal ${p.shirt}` : ''}{p.made !== null ? ' · inventado' : ''}
            {p.mine && !p.mineAway && <button className="shirtbtn" onClick={() => setNum(true)}>Dorsal {p.shirt ?? '—'} · cambiar</button>}
          </div>
        </div>
      </div>
      {(p.injury > 0 || p.ban > 0) && <p className="warn small">{p.injury > 0 ? `${p.injuryName ?? 'Lesionado'}: ${p.injury} días de baja` : ''}{p.ban > 0 ? ` Sancionado ${p.ban} partido${p.ban > 1 ? 's' : ''}` : ''}</p>}
      {(p.loanFrom || p.loanExt) && <p className="small">{p.loanExt ? `Cedido al ${p.loanExt} (vuelve a final de temporada)` : `Cedido por el ${p.loanFrom!.name} hasta final de temporada`}</p>}
      {(p.surplus || p.nextClub) && <p className="small tagline">{p.nextClub ? (p.nextMine ? 'Ha firmado contigo: llega en julio.' : `Ha firmado con el ${p.nextClub} para la próxima temporada.`) : 'Su club no cuenta con él: sale rebajado.'}</p>}
      <div className="pfacts">
        <div><div className="kv">{money(p.value)}</div><div className="kk">Valor</div></div>
        <div><div className="kv">{money(p.wage)}</div><div className="kk">Sueldo/año</div></div>
        <div><div className="kv">{p.contract + 1}</div><div className="kk">Fin contrato</div></div>
        <div><div className="kv">{p.pot}</div><div className="kk">Potencial</div></div>
      </div>
      {num && <ShirtPicker pid={p.id} name={p.short} now={p.shirt} onClose={() => setNum(false)} onDone={(t, ok) => { setNum(false); setMsg({ t, ok }); reload(); }} />}
      <PlayerActions p={p} onMsg={(t, ok) => { setMsg({ t, ok }); reload(); notifyChange(); }} />
      <Tabs value={tab} onChange={setTab} small options={[['sum', 'Resumen'], ['attr', 'Atributos'], ['games', 'Partidos'], ...(canTrain ? [['train', 'Entrenar'] as ['train', string]] : [])]} />
      {tab === 'sum' && (
        <>
          <section>
          <div className="cardstats">
            {isGk
              ? ([['gk_diving', 'EST'], ['gk_handling', 'PAR'], ['gk_kicking', 'SAQ'], ['gk_reflexes', 'REF'], ['reactions', 'REA'], ['gk_positioning', 'COL']] as const).map(([k, l]) => <div key={k}><b>{p.attrs[k]}</b><small>{l}</small></div>)
              : (['pac', 'sho', 'pas', 'dri', 'def', 'phy'] as const).map((k) => (
                <div key={k}><b>{p.card[k]}</b><small>{{ pac: 'RIT', sho: 'TIR', pas: 'PAS', dri: 'REG', def: 'DEF', phy: 'FÍS' }[k]}</small></div>
              ))}
          </div>
            {p.yellows === 4 && p.mine && <p className="small warn">Apercibido: con otra amarilla en liga se pierde un partido.</p>}
            {p.noSell && p.mine && <p className="small muted">Intransferible.</p>}
            {p.styles.length > 0 && <details className="traits"><summary className="styles">{p.styles.map((st) => <span key={st} className={`chip mini ${st.endsWith('+') ? 'plus' : ''}`}>{styleEs(st)}</span>)}<i>Qué hacen</i></summary><ul>{p.styles.map((st) => <li key={st}><b>{styleEs(st)}</b><span>{styleWhat(st)}{st.endsWith('+') ? ' Con «+» se nota casi el doble.' : ''}</span></li>)}</ul></details>}
            {p.learning.some((l) => l.p >= 0.05) && <div className="learn"><small className="muted">Está cogiendo</small>{p.learning.filter((l) => l.p >= 0.05).slice(0, 3).map((l) => <div key={l.k}><span>{styleEs(l.k)}{l.plus ? '+' : ''}</span><Bar v={Math.round(l.p * 100)} cls="" /><em>{Math.round(l.p * 100)} %</em></div>)}</div>}
            {p.mine && (
              <div className="pstate">
                <div><small>Físico</small><b>{p.condition} %</b></div>
                <div><small>Cansancio</small><LoadTag v={p.load} /></div>
                <div><small>Moral</small><b>{p.morale >= 75 ? 'Alta' : p.morale >= 50 ? 'Normal' : 'Baja'}</b></div>
              </div>
            )}
          </section>
          {(p.mine || gp > 0 || p.progress.length > 0 || p.trend.length > 1) && <section>
            <h3>{S ? seasonLabel(S) : 'Esta temporada'}</h3>
            {!gp ? <p className="muted small">Aún no ha jugado.</p> : (
              <div className="pyear">
                <div><b>{gp}</b><small>partidos</small></div>
                {isGk ? <><div><b>{tot('saves')}</b><small>paradas</small></div><div><b>{tot('conceded')}</b><small>encajados</small></div></> : <><div><b>{tot('goals')}</b><small>goles</small></div><div><b>{tot('assists')}</b><small>asistencias</small></div></>}
                <div><b>{f1(note)}</b><small>nota</small></div>
              </div>
            )}
            {p.progress.length > 0 && <p className="small pprog">{p.progress.map((d, i) => <span key={i} className={d.delta > 0 ? 'good' : 'bad'}>{i ? ' · ' : ''}{d.delta > 0 ? '▲' : '▼'} {d.ovr} <small className="muted">({d.date}, {d.why})</small></span>)}</p>}
            {p.trend.length > 1 && <p className="small muted">Media: {p.trend.map((t) => `${seasonLabel(t.season)} ${t.ovr}`).join(' → ')}</p>}
          </section>}
          <section>
            <h3>Dónde rinde</h3>
            <div className="pbest">{posBest.map((z) => <span key={z.pos}><RoleOvr v={z.best} ovr={p.ovr} /><small>{posEs(z.pos)}</small></span>)}</div>
            {posBest.some((z) => Math.round(z.best) > p.ovr) && <p className="small muted">El + es lo que gana sobre su media en el rol que mejor le va ({posBest.filter((z) => Math.round(z.best) > p.ovr).map((z) => z.role.toLowerCase()).filter((x, i, l) => l.indexOf(x) === i).join(', ')}).</p>}
            {!isGk && <button className="sec" aria-expanded={field} onClick={() => setField(!field)}>{field ? 'Ocultar el campo' : 'Ver todo el campo'}</button>}
            {field && !isGk && <p className="small muted">Su media en cada zona con el mejor rol. Toca una para ver los demás.</p>}
          {field && !isGk && <svg viewBox="0 0 100 132" className="tpitch">
            <rect x="0" y="0" width="100" height="132" fill="#2e7a36" rx="2" />
            <rect x="2" y="2" width="96" height="128" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.5" />
            <line x1="2" y1="66" x2="98" y2="66" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.5" />
            {p.zones.map((z) => {
              const x = 12 + z.col * 19, y = 121 - z.row * 21.5;
              const v = z.best;
              const col = v >= 80 ? '#2f9e57' : v >= 74 ? '#6fbf5a' : v >= 68 ? '#c7cf5a' : v >= 62 ? '#e4a654' : v >= 55 ? '#e07c52' : '#b9534a';
              const key = `${z.row}-${z.col}`;
              return (
                <g key={key} className="tap" onClick={() => setZone(zone === key ? null : key)}>
                  <rect x={x - 9.5} y={y - 9} width="19" height="18" rx="2" fill={col} stroke={zone === key ? '#ffd54a' : 'rgba(0,0,0,0.25)'} strokeWidth={zone === key ? 1 : 0.3} />
                  <text x={x} y={y - 4.3} fontSize="2.8" textAnchor="middle" fill="#111" opacity="0.75">{posEs(z.pos)}</text>
                  <text x={x} y={y + 1.5} fontSize="6.2" fontWeight="800" textAnchor="middle" fill="#111">{Math.round(v)}</text>
                  <text x={x} y={y + 6.4} fontSize="2.8" textAnchor="middle" fill="#111">{ROLE[z.roles[0]!.key]!.short}</text>
                </g>
              );
            })}
          </svg>}
          {field && zone && (() => {
            const z = p.zones.find((q) => `${q.row}-${q.col}` === zone)!;
            return (
              <div className="lineup">
                <h4>{POS_NAME[z.pos]}</h4>
                {z.roles.map((r) => (
                  <div key={r.key} className="an rolerow"><span>{r.name}<small className="muted">{ROLE[r.key]!.desc}</small></span><b className={attrColor(Math.round(r.v))}>{Math.round(r.v) > p.ovr ? <>{p.ovr} <em className="upn">+{Math.round(r.v) - p.ovr}</em></> : Math.round(r.v)}</b></div>
                ))}
              </div>
            );
          })()}
          </section>
        </>
      )}
      {tab === 'attr' && (
        <section className="agrid">
          {(isGk ? [...ATTR_GROUPS.filter(([g]) => g === 'gk'), ...ATTR_GROUPS.filter(([g]) => g !== 'gk')] : ATTR_GROUPS.filter(([g]) => g !== 'gk')).map(([g, label, keys]) => (
            <div key={g}>
              <h4>{label}</h4>
              {keys.map((k) => <div key={k} className="an"><span>{ATTR_LABEL[k]}</span><b className={attrColor(p.attrs[k])}>{p.attrs[k]}</b></div>)}
            </div>
          ))}
        </section>
      )}
      {tab === 'games' && (
        <>
          <section>
            <h3>Últimos partidos</h3>
            {p.games.length === 0 && <p className="muted small">Aún no ha jugado.</p>}
            <div className="lineup">
              {games.map((g) => (
                <div key={String(g.fixture_id)} className="lrow tap" onClick={() => nav.match(Number(g.fixture_id))}>
                  <span className="nm">{g.home ? 'vs' : '@'} {String(g.vs)} <small className="muted">{String(g.hg)}-{String(g.ag)} · {String(g.date).replace(/ \d{4}$/, '')}</small></span>
                  <span className="small">{Number(g.goals) ? `⚽${g.goals} ` : ''}{Number(g.assists) ? `🅰${g.assists} ` : ''}{Number(g.minutes)}′</span>
                  <Rating v={Number(g.rating)} />
                </div>
              ))}
            </div>
            {p.games.length > 6 && <button className="sec" onClick={() => setAllG(!allG)}>{allG ? 'Ver menos' : `Ver los ${p.games.length}`}</button>}
          </section>
          {(p.intl.length > 0 || p.calledUp) && <section>
            <h3>{flag(p.nat)} Con {p.nation}</h3>
            <p className="small muted">{p.calledUp ? 'Está entre los convocados ahora mismo.' : 'Ahora mismo no va convocado.'}</p>
            {p.intl.length > 0 && <>
              <div className="pyear"><div><b>{p.intl.reduce((t, r) => t + r.gp, 0)}</b><small>partidos</small></div>{isGk ? <div><b>{p.intl.reduce((t, r) => t + r.cs, 0)}</b><small>porterías a 0</small></div> : <div><b>{p.intl.reduce((t, r) => t + r.goals, 0)}</b><small>goles</small></div>}<div><b>{p.intl.reduce((t, r) => t + r.assists, 0)}</b><small>asistencias</small></div></div>
              <table className="mini"><tbody>{p.intl.slice(0, 14).map((r) => <tr key={`${r.season}${r.comp}`}><td>{r.name} <small className="muted">{seasonLabel(r.season)}</small></td><td>{r.gp} PJ</td><td>{isGk ? `${r.cs} a 0` : `${r.goals} g`}</td></tr>)}</tbody></table>
            </>}
          </section>}
          {p.seasons.length > 0 && <section>
            <h3>Por competición</h3>
            <Table id="pseasons" rows={p.seasons} rowKey={(r) => `${r.season}-${r.comp_id}-${r.club}`} cols={[
              { key: 's', label: 'Temp.', left: true, value: (r) => Number(r.season), render: (r) => `${seasonLabel(Number(r.season))} ${r.comp} ${r.club}` },
              { key: 'gp', label: 'PJ', value: (r) => Number(r.gp) },
              { key: 'min', label: 'Min', value: (r) => Number(r.mins) },
              { key: 'g', label: 'Gol', value: (r) => Number(r.goals) },
              { key: 'a', label: 'Asis', value: (r) => Number(r.assists) },
              { key: 'xg', label: 'xG', value: (r) => Number(r.xg), render: (r) => f1(Number(r.xg)) },
              { key: 'sh', label: 'Tiros', value: (r) => Number(r.shots) },
              { key: 'kp', label: 'P.clave', value: (r) => Number(r.kp) },
              { key: 'pp', label: 'Pase %', value: (r) => Number(r.passes_ok) / Math.max(1, Number(r.passes)), render: (r) => pct(Number(r.passes_ok), Number(r.passes)) },
              { key: 'drb', label: 'Regates', value: (r) => Number(r.drb) },
              { key: 'tk', label: 'Duelos', value: (r) => Number(r.tkl) },
              { key: 'int', label: 'Interc.', value: (r) => Number(r.ints) },
              ...(p.positions[0] === 'GK' ? [{ key: 'sv', label: 'Paradas', value: (r: Record<string, number | string>) => Number(r.saves) }, { key: 'gc', label: 'Encaj.', value: (r: Record<string, number | string>) => Number(r.conceded) }] : []),
              { key: 'yc', label: '🟨', value: (r) => Number(r.yc) },
              { key: 'r', label: 'Nota', value: (r) => Number(r.rating), render: (r) => <Rating v={Number(r.rating)} /> },
            ]} />
          </section>}
          {p.heat.some((v) => v > 0) && <section><h3>Por dónde se mueve</h3><HeatMap heat={p.heat} /><p className="small muted">Ataca hacia la derecha.</p></section>}
        </>
      )}
      {tab === 'train' && <PlayerTraining id={p.id} gk={isGk} train={p.train} weeks={p.posWeeks} onDone={reload} />}
      <Toast text={msg?.t} ok={msg?.ok} />
    </div>
  );
}

export function HeatMap({ heat }: { heat: number[] }) {
  const max = Math.max(1, ...heat);
  return (
    <svg viewBox="0 0 120 80" className="heat">
      <rect x="0" y="0" width="120" height="80" fill="#2e7a36" />
      {heat.map((v, i) => {
        const cx = i % 12, cy = Math.floor(i / 12);
        const a = v / max;
        return <rect key={i} x={cx * 10} y={cy * 10} width="10" height="10" fill={`rgba(255,${Math.round(220 - a * 200)},0,${a * 0.85})`} />;
      })}
      <rect x="0.5" y="0.5" width="119" height="79" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
      <line x1="60" y1="0" x2="60" y2="80" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
      <rect x="0.5" y="20" width="18" height="40" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
      <rect x="101.5" y="20" width="18" height="40" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
      <circle cx="60" cy="40" r="10" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
    </svg>
  );
}

function PlayerActions({ p, onMsg }: { p: PD; onMsg: (t: string, ok: boolean) => void }) {
  const [open, setOpen] = useState<null | 'out' | 'renew' | 'sell' | 'loan' | 'release' | 'offer' | 'loanin' | 'pre'>(null);
  const [opt, setOpt] = useState(true);
  const [talk, setTalk] = useState({ fee: p.talk?.fee ?? p.ask, wage: p.talk?.wage ?? p.demand, patience: p.talk?.patience ?? 4 });
  const [fee, setFee] = useState(p.talk?.fee ?? p.ask);
  const [wage, setWage] = useState(p.talk?.wage ?? (p.mine ? p.renewDemand : p.demand));
  const [years, setYears] = useState(3);
  const [say, setSay] = useState<string | null>(null);
  useEffect(() => {
    setFee(p.talk?.fee ?? p.ask);
    setWage(p.talk?.wage ?? (p.mine ? p.renewDemand : p.demand));
    setTalk({ fee: p.talk?.fee ?? p.ask, wage: p.talk?.wage ?? p.demand, patience: p.talk?.patience ?? 4 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id, p.ask, p.demand, p.renewDemand, p.mine]);
  const close = () => { setOpen(null); setSay(null); };
  /** Si sale bien se cierra; si contraofertan, se queda abierto con lo que piden. */
  const run = async (op: string, args: unknown) => {
    try {
      const r = await call<{ ok: boolean; msg: string; counterFee?: number; counterWage?: number; patience?: number } | string>(op, args);
      if (typeof r === 'string') { close(); return onMsg(r, true); }
      // lo que piden cambia; lo que tú ofreces se queda como lo dejaste
      setTalk((t) => ({ fee: r.counterFee ?? t.fee, wage: r.counterWage ?? t.wage, patience: r.patience ?? t.patience }));
      if (r.ok) { close(); onMsg(r.msg, true); } else setSay(r.msg);
    } catch (e) { setSay((e as Error).message); }
  };
  const yearsSel = <Tabs value={String(years)} small onChange={(v) => setYears(Number(v))} options={['1', '2', '3', '4', '5'].map((y) => [y, `${y} año${y === '1' ? '' : 's'}`] as [string, string])} />;
  const cash = p.money;
  if (p.mineAway) return p.window ? <div className="pacts"><button className="sec" onClick={() => run('recallLoan', { pid: p.id })}>Traer de vuelta</button></div> : <p className="small muted">Está cedido. Puedes traerlo de vuelta en enero o esperar a final de temporada.</p>;
  if (p.loanExt || (p.loanFrom && !p.mine)) return null;
  if (p.mine && p.loanFrom) return p.option ? <div className="pacts"><button onClick={() => run('useOption', { pid: p.id })}>Comprar por {money(p.option)}</button></div> : <p className="small muted">Es del {p.loanFrom.name}: ni venta ni renovación. En verano podrás intentar ficharlo.</p>;
  if (p.mine) {
    return (
      <>
        <div className="pacts">
          <button onClick={() => setOpen('renew')}>Renovar</button>
          <button className="sec" onClick={() => setOpen('out')}>{p.listed ? 'En venta · cambiar' : 'Vender o ceder'}</button>
        </div>
        {open === 'out' && (
          <Modal title={`¿Qué hacemos con ${p.short}?`} onClose={close}>
            <div className="stackb">
              <button className="sec loanbtn" onClick={() => setOpen('sell')}><b>{p.listed ? 'Está en venta' : 'Vender'}</b><small>{p.listed ? 'Ver o quitarlo de la venta' : `Vale ${money(p.value)}. Llegan ofertas y tú decides`}</small></button>
              <button className="sec loanbtn" onClick={() => setOpen('loan')}><b>Ceder</b><small>Se va a jugar a otro club hasta final de temporada</small></button>
              <button className="sec loanbtn" onClick={() => setOpen('release')}><b>Rescindir</b><small>Se va gratis y le pagas {money(p.releaseCost)}</small></button>
            </div>
            <button className="sec" onClick={close}>Cancelar</button>
          </Modal>
        )}
        {open === 'renew' && (
          <Modal title={`Renovar a ${p.short}`} onClose={close}>
            <p className="small muted">Cobra {money(p.wage)} al año hasta {p.contract + 1}. Pide <b>{money2(talk.wage)}</b>. Ofrece menos y regatea: si te pasas, se cansará.</p>
            <Patience n={talk.patience} />
            <div className="offrow"><span>Sueldo al año</span><MoneyInput v={wage} onChange={setWage} label="Sueldo" /></div>
            <Share ask={talk.wage} v={wage} onChange={setWage} />
            {yearsSel}
            {say && <p className="small warn">{say}</p>}
            <button disabled={!!p.talk?.closed} onClick={() => run('renew', { pid: p.id, wage, years })}>Ofrecer {money2(wage)} · {years} año{years > 1 ? 's' : ''}</button>
            <button className="sec" onClick={close}>Cancelar</button>
          </Modal>
        )}
        {open === 'sell' && (
          <Modal title={p.listed ? `${p.short} está en venta` : `Vender a ${p.short}`} onClose={close}>
            <p className="small muted">{p.listed ? 'Las ofertas llegan a Mercado › Ofertas.' : `Vale ${money(p.value)}. Si lo pones en venta, los clubes interesados harán ofertas y tú decides.`}</p>
            <button onClick={async () => { await call('setListed', { pid: p.id, listed: !p.listed }); close(); onMsg(p.listed ? 'Ya no está en venta.' : 'En venta: llegarán ofertas.', true); }}>{p.listed ? 'Quitar de la venta' : 'Poner en venta'}</button>
            <button className="sec" onClick={async () => { await call('setNoSell', { pid: p.id, v: !p.noSell }); close(); onMsg(p.noSell ? 'Vuelve a escuchar ofertas.' : 'Intransferible: no te llegarán ofertas por él.', true); }}>{p.noSell ? 'Volver a escuchar ofertas' : 'Hacerlo intransferible'}</button>
            <button className="sec" onClick={close}>Cancelar</button>
          </Modal>
        )}
        {open === 'loan' && (
          <Modal title={`Ceder a ${p.short}`} onClose={close}>
            {!p.window ? <p className="muted">El mercado está cerrado: podrás cederlo en enero o en verano. Lo tienes apuntado en Mercado › Cesiones.</p> : p.suitors.length === 0 ? <p className="muted">Ahora mismo ningún club le daría minutos. Prueba otra semana.</p> : <p className="small muted">Hasta final de temporada. Si juega, crecerá más que en tu banquillo.</p>}
            <div className="stackb">
              {p.suitors.map((c) => (
                <button key={c.id} className="sec loanbtn" onClick={() => run('loanOut', { pid: p.id, clubId: c.id })}><b>{c.name}</b><small>{c.comp} · {c.role} · paga el {Math.round(c.share * 100)} % del sueldo</small></button>
              ))}
            </div>
            {say && <p className="small warn">{say}</p>}
            <button className="sec" onClick={close}>Cancelar</button>
          </Modal>
        )}
        {open === 'release' && <Confirm text={`¿Rescindir el contrato de ${p.short}? Le pagarás ${money(p.releaseCost)} de indemnización.`} onYes={() => { setOpen(null); void call<string>('release', { pid: p.id }).then((m) => onMsg(m, true)).catch((e: Error) => onMsg(e.message, false)); }} onNo={close} />}
      </>
    );
  }
  const no = p.interest && !p.interest.ok ? p.interest.why : null;
  return (
    <>
      {!p.window ? <p className="small muted">Mercado cerrado: abre en verano (del 1 de julio al 1 de septiembre) y en enero.</p> : (
        <div className="pacts">
          <button onClick={() => setOpen('offer')} disabled={!!no}>Hacer oferta</button>
          {p.loanTerms?.ok && <button className="sec" onClick={() => setOpen('loanin')}>Pedir cedido</button>}
        </div>
      )}
      {no && <p className="small warn">{no}</p>}
      {p.pre && (p.pre.ok ? <div className="pacts"><button onClick={() => { setWage(p.pre!.wage); setOpen('pre'); }}>Fichar gratis para julio</button></div> : p.pre.why && !p.nextClub ? <p className="small muted">{p.pre.why}</p> : null)}
      {open === 'pre' && p.pre && (
        <Modal title={`${p.short}, para la próxima temporada`} onClose={close}>
          <p className="small muted">Acaba contrato en junio: no hay que pagar a su club. Quiere {money(p.pre.wage)} al año{p.pre.bonus ? ` y ${money(p.pre.bonus)} de prima al firmar` : ''}. Llegará el 1 de julio.</p>
          <div className="offrow"><span>Sueldo al año</span><MoneyInput v={wage} onChange={setWage} label="Sueldo" /></div>
          {yearsSel}
          {say && <p className="small warn">{say}</p>}
          <button onClick={() => run('preSign', { pid: p.id, wage, years })}>Firmar para julio</button>
          <button className="sec" onClick={close}>Cancelar</button>
        </Modal>
      )}
      {open === 'offer' && (
        <Modal title={`Oferta por ${p.short}`} onClose={close}>
          {cash && <p className="small muted">Tienes {money(cash.budget)} para fichar y {money(cash.wageRoom)} al año para sueldos.</p>}
          {p.club && <div className="offrow"><span>Traspaso<small>piden {money2(talk.fee)}</small></span><MoneyInput v={fee} onChange={setFee} label="Traspaso" /></div>}
          {p.club && <Share ask={talk.fee} v={fee} onChange={setFee} />}
          <div className="offrow"><span>Sueldo al año<small>quiere {money2(talk.wage)}</small></span><MoneyInput v={wage} onChange={setWage} label="Sueldo" /></div>
          <Share ask={talk.wage} v={wage} onChange={setWage} />
          {yearsSel}
          <Patience n={talk.patience} />
          {p.talk && p.talk.closed > 0 && <p className="small warn">Rompieron la negociación: podrás volver en {p.talk.closed} días.</p>}
          {cash && p.club && fee > cash.budget && <p className="small warn">El traspaso se pasa de tu presupuesto.</p>}
          {cash && wage > cash.wageRoom && <p className="small warn">Ese sueldo no te cabe en el límite salarial.</p>}
          {say && <p className="small warn">{say}</p>}
          <p className="small muted">Escribe la cantidad que quieras. Cada vuelta que te acerques bajan algo; con ofertas ridículas se levantan.</p>
          <button disabled={!!p.talk?.closed} onClick={() => run('buy', { pid: p.id, fee: p.club ? fee : 0, wage, years })}>Enviar oferta</button>
          <button className="sec" onClick={close}>Cancelar</button>
        </Modal>
      )}
      {open === 'loanin' && (
        <Modal title={`Pedir cedido a ${p.short}`} onClose={close}>
          <p>Hasta final de temporada. Pagas {p.loanTerms?.fee ? money(p.loanTerms.fee) : 'nada'} por la cesión y su sueldo, {money(p.wage)} al año.</p>
          <label className="row"><input type="checkbox" checked={opt} onChange={(e) => setOpt(e.target.checked)} /> Con opción de compra: {money(p.optionFee)}</label>
          {say && <p className="small warn">{say}</p>}
          <button onClick={() => run('loanIn', { pid: p.id, option: opt })}>Pedir cesión</button>
          <button className="sec" onClick={close}>Cancelar</button>
        </Modal>
      )}
    </>
  );
}

/** Cantidad libre: se escribe (en millones o en miles) o se ajusta con los botones, que cambian un 1 % más o menos. */
export function MoneyInput({ v, onChange, label = 'Cantidad' }: { v: number; onChange: (v: number) => void; label?: string }) {
  const mil = v < 1e6;
  const unit = mil ? 1e3 : 1e6;
  const show = (x: number) => (x / unit).toLocaleString('es-ES', { maximumFractionDigits: mil ? 0 : x < 1e7 ? 3 : 2, useGrouping: false });
  const [txt, setTxt] = useState<string | null>(null);
  const step = v >= 5e7 ? 5e5 : v >= 1e7 ? 1e5 : v >= 2e6 ? 5e4 : v >= 2e5 ? 1e4 : 5e3;
  const done = () => {
    if (txt === null) return;
    const n = Number(txt.replace(',', '.').replace(/[^\d.]/g, ''));
    if (txt.trim() && Number.isFinite(n)) onChange(Math.round((n * unit) / 1e3) * 1e3);
    setTxt(null);
  };
  return (
    <span className="minput">
      <button className="sec small-btn" aria-label={`${label}: menos`} onClick={() => onChange(Math.max(0, v - step))}>−</button>
      <span className="mfield"><input type="text" inputMode="decimal" aria-label={`${label}, en ${mil ? 'miles de euros' : 'millones de euros'}`} value={txt ?? show(v)} onFocus={(e) => { setTxt(show(v)); const t = e.target; setTimeout(() => t.select(), 0); }} onChange={(e) => setTxt(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} /><i>{mil ? 'mil €' : 'M€'}</i></span>
      <button className="sec small-btn" aria-label={`${label}: más`} onClick={() => onChange(v + step)}>+</button>
    </span>
  );
}
const money2 = (x: number) => (x >= 1e6 ? `${(x / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 2 })} M€` : `${Math.round(x / 1e3).toLocaleString('es-ES')} mil €`);
/** Atajos: qué parte de lo que piden se ofrece. */
function Share({ ask, v, onChange }: { ask: number; v: number; onChange: (v: number) => void }) {
  if (!ask) return null;
  return <div className="sharebar">{[70, 80, 90, 100].map((k) => <button key={k} className={Math.abs(v / ask - k / 100) < 0.004 ? 'on' : ''} onClick={() => onChange(Math.round((ask * k) / 100 / 1e3) * 1e3)}>{k} %</button>)}<span className="small muted">{Math.round((v / ask) * 100)} % de lo que piden</span></div>;
}
const Patience = ({ n }: { n: number }) => <p className="small patience">Paciencia <span aria-label={`${n} de 4`}>{[0, 1, 2, 3].map((i) => <i key={i} className={i < n ? (n <= 1 ? 'low' : 'on') : ''} />)}</span></p>;

/* ================= Competición ================= */
export type WorldInfo = ReturnType<typeof import('../core/queries').worldInfo>;
export function useWorld() {
  return useData<WorldInfo>('world', {}, []).data;
}
export function CompetitionScreen({ nav, myComp, myEuro, myId }: { nav: Nav; myComp: number; myEuro: number | null; myId: number }) {
  const [comp, setComp] = useSticky<number>('comp', myComp);
  const [nat, setNat] = useSticky<boolean>('compNat', false);
  const [view, setView] = useSticky<'table' | 'results' | 'leaders' | 'teams' | 'xi'>('compView', 'table');
  const w = useWorld();
  if (!w) return <Loading />;
  const tabs: [string, string][] = [['1', w.l1Short]];
  if (w.hasL2 && w.l2Short) tabs.push(['2', w.l2Short]);
  const isThird = !!w.third && (comp === 4 || comp === 6);
  if (w.third) tabs.push([isThird ? String(comp) : 't', '1ª Federación']);
  tabs.push(['3', 'Copas']);
  tabs.push(['n', 'Selecciones']);
  const isEuro = comp >= 10 && comp <= 12;
  if (w.euroComps.length) tabs.push([isEuro ? String(comp) : 'e', 'Europa']);
  if (w.foreign.length) tabs.push([comp >= 100 ? String(comp) : 'f', 'Otras ligas']);
  const isForeign = comp >= 100;
  return (
    <div>
      <Tabs value={nat ? 'n' : String(comp)} onChange={(v) => { setNat(v === 'n'); if (v !== 'n') setComp(v === 'f' ? w.foreign[0]!.id : v === 'e' ? myEuro ?? 10 : v === 't' ? (myComp === 6 ? 6 : 4) : Number(v)); }} options={tabs} />
      {nat ? <NationsScreen nav={nav} /> : <>
      {isThird && <Tabs value={String(comp)} onChange={(v) => setComp(Number(v))} small options={[['4', 'Grupo 1'], ['6', 'Grupo 2']]} />}
      {isForeign && (
        <select value={comp} onChange={(e) => setComp(Number(e.target.value))}>
          {w.foreign.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      )}
      {isForeign ? (
        <>
          <Tabs value={view === 'results' ? view : 'table'} onChange={setView} small options={[['table', 'Clasificación'], ['results', 'Jornadas']]} />
          {view !== 'results' && <TableView comp={comp} nav={nav} />}
          {view === 'results' && <RoundsView comp={comp} nav={nav} />}
          <p className="small muted">Liga simulada en modo rápido (resultados sin estadísticas de jugadores). Sus jugadores están en el mercado.</p>
        </>
      ) : isEuro ? <EuroScreen w={w} comp={comp} setComp={setComp} nav={nav} /> : comp === 3 ? <CupsScreen nav={nav} list={(g) => <FixtureList list={g} me={myId} onOpen={nav.match} />} /> : isThird && comp !== myComp ? (
        <>
          <Tabs value={view === 'results' ? view : 'table'} onChange={setView} small options={[['table', 'Clasificación'], ['results', 'Jornadas']]} />
          {view === 'results' ? <RoundsView comp={comp} nav={nav} /> : <TableView comp={comp} nav={nav} />}
        </>
      ) : (
        <>
          <Tabs value={view} onChange={setView} small options={[['table', 'Clasificación'], ['results', 'Jornadas'], ['leaders', 'Líderes'], ['xi', 'Once'], ['teams', 'Equipos']]} />
          {view === 'table' && <TableView comp={comp} nav={nav} />}
          {view === 'results' && <RoundsView comp={comp} nav={nav} />}
          {view === 'leaders' && <LeadersView comp={comp} nav={nav} />}
          {view === 'teams' && <TeamStatsView comp={comp} nav={nav} />}
          {view === 'xi' && <BestXI comp={comp} nav={nav} />}
        </>
      )}
      </>}
    </div>
  );
}

/** Racha de los últimos partidos: victoria en verde, empate en gris y derrota en rojo. */
export const Form = ({ f }: { f: string }) => <span className="form">{f.split('').map((c, i) => <i key={i} className={c}>{c}</i>)}</span>;
/** Color de un puesto de la tabla: Europa, ascenso, play-off o descenso. */
export function zoneOf(w: WorldInfo, comp: number, pos: number, n: number): string {
  const [cl, el, co] = w.euro;
  if (comp >= 10 && comp <= 12) return pos <= 8 ? 'ucl' : pos <= 24 ? 'uecl' : '';
  if (comp >= 100) return pos === 1 ? 'ucl' : '';
  if (comp === 1) return pos <= cl ? 'ucl' : pos <= cl + el ? 'uel' : pos <= cl + el + co ? 'uecl' : w.rel1 && pos > n - w.rel1 ? 'down' : '';
  if (comp === 4 || comp === 6) return pos === 1 ? 'up' : pos <= 5 ? 'po' : pos > n - 5 ? 'down' : '';
  return pos <= w.up2Direct ? 'up' : w.playoff && pos <= w.up2Direct + 4 ? 'po' : w.rel2 && pos > n - w.rel2 ? 'down' : '';
}
type TRow = ReturnType<typeof import('../core/queries').table>[number];
function TableView({ comp, nav }: { comp: number; nav: Nav }) {
  const { data, error } = useData<TRow[]>('table', { comp }, [comp]);
  const w = useWorld();
  if (!data || !w) return <Loading error={error} />;
  const n = data.length;
  const [cl, el, co] = w.euro;
  const euro = comp >= 10 && comp <= 12;
  const zone = (pos: number) => zoneOf(w, comp, pos, n);
  const legend = euro ? 'Del 1 al 8, a octavos. Del 9 al 24, play-off. El resto, eliminados.' : comp >= 100 ? '' : comp === 1
    ? [cl ? `Champions (1-${cl})` : '', el ? `Europa League (${cl + 1}-${cl + el})` : '', co ? `Conference (${cl + el + co})` : '', el ? `el campeón de la ${w.cupShort}, a la Europa League` : '', w.rel1 ? `descenso (${n - w.rel1 + 1}-${n})` : ''].filter(Boolean).join(', ') + '.'
    : comp === 4 || comp === 6 ? 'Sube el primero. Del 2.º al 5.º, play-off por otra plaza. Los cinco últimos bajan a Segunda Federación.'
    : [`Ascenso directo (1-${w.up2Direct})`, w.playoff ? `play-off (${w.up2Direct + 1}-${w.up2Direct + 4})` : '', w.rel2 ? `descenso a ${w.pool} (${n - w.rel2 + 1}-${n})` : ''].filter(Boolean).join(', ') + '.';
  return (
    <>
      <Table id={`tbl${comp}`} rows={data} rowKey={(r) => r.club_id} highlight={(r) => r.me} onRow={(r) => nav.club(r.club_id)} cols={[
        { key: 'pos', label: '#', value: (r) => r.pos, asc: true, render: (r) => <span className={`zone ${zone(r.pos)}`}>{r.pos}</span> },
        { key: 'n', label: 'Equipo', left: true, value: (r) => r.name },
        { key: 'pj', label: 'PJ', value: (r) => r.pj },
        { key: 'pg', label: 'G', value: (r) => r.pg },
        { key: 'pe', label: 'E', value: (r) => r.pe },
        { key: 'pp', label: 'P', value: (r) => r.pp },
        { key: 'gf', label: 'GF', value: (r) => r.gf },
        { key: 'gc', label: 'GC', value: (r) => r.gc },
        { key: 'dg', label: 'DG', value: (r) => r.gf - r.gc },
        { key: 'pts', label: 'Pts', value: (r) => r.pts, render: (r) => <b>{r.pts}</b> },
        ...(comp < 10 && data.some((r) => r.xgf > 0) ? [{ key: 'xg', label: 'xG', value: (r: TRow) => r.xgf, render: (r: TRow) => f1(r.xgf) }, { key: 'xga', label: 'xGC', value: (r: TRow) => r.xga, render: (r: TRow) => f1(r.xga) }] : []),
        { key: 'f', label: 'Racha', value: (r) => r.form, render: (r) => <Form f={r.form} /> },
      ]} />
      {legend && <p className="small muted">{legend}</p>}
    </>
  );
}

type Rounds = ReturnType<typeof import('../core/queries').results>;
function RoundsView({ comp, nav }: { comp: number; nav: Nav }) {
  const [round, setRound] = useState<number | null>(null);
  const { data, error } = useData<Rounds>('results', { comp, round }, [comp, round]);
  if (!data) return <Loading error={error} />;
  const i = data.rounds.findIndex((r) => r.round === data.round);
  return (
    <section>
      <div className="row tight">
        <button className="sec small-btn" disabled={i <= 0} onClick={() => setRound(data.rounds[i - 1]!.round)}>‹</button>
        <select value={data.round} onChange={(e) => setRound(Number(e.target.value))}>{data.rounds.map((r) => <option key={r.round} value={r.round}>{r.label}</option>)}</select>
        <button className="sec small-btn" disabled={i >= data.rounds.length - 1} onClick={() => setRound(data.rounds[i + 1]!.round)}>›</button>
      </div>
      <FixtureList list={data.fixtures} onOpen={nav.match} />
    </section>
  );
}

type Lead = ReturnType<typeof import('../core/queries').leaders>[number];
function LeadersView({ comp, nav }: { comp: number; nav: Nav }) {
  const [stat, setStat] = useSticky('leadStat', 'goals');
  const { data, error } = useData<Lead[]>('leaders', { comp, stat }, [comp, stat]);
  const opts: [string, string][] = [['goals', 'Goles'], ['assists', 'Asistencias'], ['ga', 'Gol+asist.'], ['rating', 'Nota media'], ['xg', 'xG'], ['key_passes', 'Pases clave'], ['dribbles', 'Regates'], ['tackles', 'Duelos ganados'], ['interceptions', 'Intercepciones'], ['clean', 'Porterías a cero'], ['saves', 'Paradas'], ['passes', 'Pases buenos'], ['yellow', 'Amarillas']];
  return (
    <section>
      <select value={stat} onChange={(e) => setStat(e.target.value)}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      {!data ? <Loading error={error} /> : (
        <ol className="leaders">
          {data.map((l) => (
            <li key={l.id} className={`tap ${l.me ? 'me' : ''}`} onClick={() => nav.player(l.id)}>
              <span>{l.short} <small className="muted">{l.club} · {posEs(l.pos)} · {l.gp} PJ</small></span>
              <b>{stat === 'rating' ? f2(l.v) : stat === 'xg' ? f1(l.v) : f0(l.v)}</b>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

type TS = ReturnType<typeof import('../core/queries').teamStats>[number];
function TeamStatsView({ comp, nav }: { comp: number; nav: Nav }) {
  const { data, error } = useData<TS[]>('teamStats', { comp }, [comp]);
  if (!data) return <Loading error={error} />;
  const per = (r: TS, k: string) => (r[k as keyof TS] as number) / Math.max(1, r.gp);
  return (
    <Table id={`ts${comp}`} rows={data} rowKey={(r) => r.id} highlight={(r) => r.me} onRow={(r) => nav.club(r.id)} defaultSort={{ key: 'xg', desc: true }} cols={[
      { key: 'n', label: 'Equipo', left: true, value: (r) => r.short },
      { key: 'gf', label: 'GF', value: (r) => r.gf },
      { key: 'ga', label: 'GC', value: (r) => r.ga },
      { key: 'xg', label: 'xG', value: (r) => r.xg, render: (r) => f1(r.xg) },
      { key: 'xga', label: 'xGC', value: (r) => r.xga, render: (r) => f1(r.xga) },
      { key: 'pos', label: 'Pos %', value: (r) => r.poss, render: (r) => f0(r.poss) },
      { key: 'sh', label: 'Tiros/p', value: (r) => per(r, 'shots'), render: (r) => f1(per(r, 'shots')) },
      { key: 'pp', label: 'Pase %', value: (r) => r.passOk / Math.max(1, r.pass), render: (r) => pct(r.passOk, r.pass) },
      { key: 'cs', label: 'P. a 0', value: (r) => r.clean },
      { key: 'y', label: '🟨', value: (r) => r.yellow },
      { key: 'r', label: '🟥', value: (r) => r.red },
    ]} />
  );
}

function EuroScreen({ w, comp, setComp, nav }: { w: WorldInfo; comp: number; setComp: (c: number) => void; nav: Nav }) {
  const [view, setView] = useSticky<'table' | 'ko' | 'results'>('euroView', 'table');
  const c = w.euroComps.find((x) => x.id === comp);
  return (
    <>
      <Tabs value={String(comp)} onChange={(v) => setComp(Number(v))} small options={w.euroComps.map((x) => [String(x.id), x.short] as [string, string])} />
      <Tabs value={view} onChange={setView} small options={[['table', 'Fase de liga'], ['ko', 'Eliminatorias'], ['results', 'Jornadas']]} />
      {view === 'table' && <TableView comp={comp} nav={nav} />}
      {view === 'results' && <RoundsView comp={comp} nav={nav} />}
      {view === 'ko' && <Bracket comp={comp} nav={nav} />}
      <p className="small muted">La final se juega en {c?.final}. Tus partidos se juegan con el motor; los demás, en modo rápido.</p>
    </>
  );
}
type Br = ReturnType<typeof import('../core/queries').euroBracket>;
function Bracket({ comp, nav }: { comp: number; nav: Nav }) {
  const { data, error } = useData<Br>('bracket', { comp }, [comp]);
  if (!data) return <Loading error={error} />;
  if (!data.length) return <p className="muted">El cuadro sale al acabar la fase de liga.</p>;
  return (
    <>
      {[...data].reverse().map((r) => (
        <section key={r.name}>
          <h3>{r.name}</h3>
          <div className="ties">
            {r.ties.map((t) => (
              <div key={t.legs[0]!.id} className={`tie ${t.me ? 'me' : ''}`}>
                {([t.a, t.b] as const).map((c, k) => (
                  <div key={c.id} className={`tap ${t.winner === c.id ? 'won' : t.winner ? 'lost' : ''}`} onClick={() => nav.club(c.id)}>
                    <Shirt kit={c.kit} size={20} /><span>{c.name}</span>
                    {t.legs.map((l, i) => <small key={l.id}>{l.hg === null ? '·' : t.legs.length > 1 && i === 0 ? (k === 0 ? l.ag : l.hg) : k === 0 ? l.hg : l.ag}</small>)}
                    <b>{t.total ? t.total[k] : ''}{t.pens ? <sup>{t.pens[k]}</sup> : null}</b>
                  </div>
                ))}
                {!t.winner && <div className="small muted">{t.legs.map((l) => l.date).join(' y ')}</div>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

type XI = ReturnType<typeof import('../core/queries').bestXI>;
/** El once de la jornada y el de la temporada. */
function BestXI({ comp, nav }: { comp: number; nav: Nav }) {
  const rounds = useData<Rounds>('results', { comp, round: null }, [comp]).data;
  const [mode, setMode] = useState<'round' | 'season'>('round');
  const [pick, setPick] = useState<number | null>(null);
  const round = pick ?? rounds?.round ?? 1;
  const { data, error } = useData<XI>('bestXI', { comp, round: mode === 'round' ? round : null }, [comp, mode, round]);
  const ROWS = [['LW', 'ST', 'RW'], ['CDM', 'CAM', 'CM'], ['LB', 'CB', 'CB', 'RB'], ['GK']];
  if (!data || !rounds) return <Loading error={error} />;
  const left = [...data];
  const take = (slot: string) => { const i = left.findIndex((p) => p.slot === slot); return i >= 0 ? left.splice(i, 1)[0]! : null; };
  return (
    <section>
      <div className="row tight">
        <Tabs value={mode} onChange={setMode} small options={[['round', 'De la jornada'], ['season', 'De la temporada']]} />
        {mode === 'round' && <select value={round} onChange={(e) => setPick(Number(e.target.value))}>{rounds.rounds.map((r) => <option key={r.round} value={r.round}>{r.label}</option>)}</select>}
      </div>
      {data.length < 11 ? <p className="muted">{mode === 'round' ? 'Esa jornada aún no se ha jugado.' : 'Todavía es pronto: hacen falta más jornadas.'}</p> : (
        <div className="xi">
          {ROWS.map((row, i) => (
            <div key={i}>{row.map((slot, k) => { const p = take(slot); return p ? (
              <button key={k} className={p.me ? 'me' : ''} onClick={() => nav.player(p.id)}>
                <Rating v={p.r} /><b>{p.short}</b><small>{p.club}{p.g ? ` ⚽${p.g > 1 ? p.g : ''}` : ''}{p.a ? ` 🅰${p.a > 1 ? p.a : ''}` : ''}</small>
              </button>
            ) : null; })}</div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ================= Partido ================= */
type MD = NonNullable<ReturnType<typeof import('../core/queries').matchDetail>>;
export function MatchScreen({ id, nav }: { id: number; nav: Nav }) {
  const { data, error } = useData<MD>('match', { id }, [id]);
  const [tab, setTab] = useState<'stats' | 'players' | 'events'>('stats');
  if (!data) return <Loading error={error} />;
  const st = data.stats;
  const s = st?.st as { goals: number; shots: number; sot: number; xg: number; poss: number; passes: number; passes_ok: number; corners: number; fouls: number; yellow: number; red: number; offsides: number; saves: number; tackles: number; bigChances: number }[] | undefined;
  const goals = (st?.goals ?? []) as { m: string; t: number; p: number; a: number | null }[];
  const mySide = data.me === data.away.id ? 1 : 0;
  return (
    <div>
      <Back onBack={nav.back} />
      <section className="hero">
        <div className="small muted">{data.compName} · {data.label} · {data.date}{data.agg ? ` · ida ${data.agg[0]}-${data.agg[1]}` : ''}</div>
        <div className="vsline big">
          <span className="tm tap" onClick={() => nav.club(data.home.id)}><Shirt kit={data.home.kit} size={30} /><b>{data.home.name}</b></span>
          <span className="vs"><b className="score">{data.hg}-{data.ag}</b>{data.hp !== null && <small> ({data.hp}-{data.ap} pen.)</small>}</span>
          <span className="tm tap" onClick={() => nav.club(data.away.id)}><Shirt kit={data.away.kit} size={30} /><b>{data.away.name}</b></span>
        </div>
        <div className="goals small">
          <div>{goals.filter((g) => g.t === 0).map((g, i) => <div key={i}>⚽ {data.names[g.p] ?? '?'} {g.m}</div>)}</div>
          <div style={{ textAlign: 'right' }}>{goals.filter((g) => g.t === 1).map((g, i) => <div key={i}>{g.m} {data.names[g.p] ?? '?'} ⚽</div>)}</div>
        </div>
      </section>
      <Tabs value={tab} onChange={setTab} small options={[['stats', 'Estadísticas'], ['players', 'Jugadores'], ['events', 'Relato']]} />
      {tab === 'stats' && s && (
        <section>
          {([['Posesión', 'poss', '%'], ['Goles merecidos', 'xg', ''], ['Tiros', 'shots', ''], ['A puerta', 'sot', ''], ['Ocasiones claras', 'bigChances', ''], ['Pases', 'passes', ''], ['Córners', 'corners', ''], ['Faltas', 'fouls', ''], ['Fueras de juego', 'offsides', ''], ['Paradas', 'saves', ''], ['Amarillas', 'yellow', ''], ['Rojas', 'red', '']] as [string, keyof (typeof s)[0], string][]).map(([l, k, u]) => {
            const a = Number(s[0]![k]), b = Number(s[1]![k]);
            return (
              <div key={l} className="cmpline">
                <span>{k === 'xg' ? f2(a) : f0(a)}{u}</span>
                <div><small>{l}</small><div className="dual"><i className="l" style={{ width: `${(a / Math.max(1e-9, a + b)) * 100}%`, background: barColor(data.home.kit.shirt) }} /><i className="r" style={{ width: `${(b / Math.max(1e-9, a + b)) * 100}%`, background: barColor(data.away.kit.shirt) }} /></div></div>
                <span>{k === 'xg' ? f2(b) : f0(b)}{u}</span>
              </div>
            );
          })}
          {st?.xg && <Momentum flow={st.xg} goals={goals} home={{ name: data.home.short, color: barColor(data.home.kit.shirt) }} away={{ name: data.away.short, color: barColor(data.away.kit.shirt) }} />}
        </section>
      )}
      {tab === 'players' && (
        <>
          {[data.home, data.away].map((club) => (
            <section key={club.id}>
              <h3><Shirt kit={club.kit} size={18} /> {club.name}</h3>
              <div className="lineup">
                {data.players.filter((p) => Number(p.club_id) === club.id).map((p) => (
                  <div key={String(p.player_id)} className={`lrow tap ${Number(p.started) ? '' : 'sub'}`} onClick={() => nav.player(Number(p.player_id))}>
                    <span className="num">{String(p.shirt ?? '')}</span>
                    <span className="pp">{posEs(String(p.pos))}</span>
                    <span className="nm">{String(p.short)}{Number(p.goals) ? ` ⚽${Number(p.goals) > 1 ? '×' + p.goals : ''}` : ''}{Number(p.assists) ? ` 🅰` : ''}{Number(p.yellow) ? ' 🟨' : ''}{Number(p.red) ? ' 🟥' : ''}{st?.motm === Number(p.player_id) ? ' ⭐' : ''}</span>
                    <span className="small muted">{String(p.minutes)}′</span>
                    <Rating v={Number(p.rating)} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
      {tab === 'events' && (
        <section>
          {st?.ev ? (
            <ul className="feed">
              {(st.ev as { m: string; k: string; tm: number; x: string }[]).filter((e) => e.k !== 'foul').map((e, i) => (
                <li key={i} className={`${e.k} ${e.tm < 0 ? '' : e.tm === mySide ? 'mine' : 'rival'}`}><span className="t">{e.m}</span><span className="ic">{EV_ICON[e.k] ?? '·'}</span><span>{e.x}{e.tm >= 0 && !['tactic', 'sub'].includes(e.k) && <small className="muted"> · {(e.tm ? data.away : data.home).short}</small>}</span></li>
              ))}
            </ul>
          ) : <p className="muted small">El relato completo solo se guarda de tus partidos.</p>}
        </section>
      )}
    </div>
  );
}

/**
 * Quién apretaba en cada momento: una barra por cada cinco minutos, hacia arriba el de casa y hacia abajo el de fuera,
 * según el peligro que creó. Con los goles encima se ve si el resultado siguió al partido.
 */
function Momentum({ flow, goals, home, away }: { flow: [number, number, number][]; goals: { m: string; t: number }[]; home: { name: string; color: string }; away: { name: string; color: string } }) {
  const end = Math.max(90, ...flow.map((f) => f[0])), bars: { a: number; b: number; h: number; w: number }[] = [];
  let last: [number, number, number] = [0, 0, 0];
  for (const f of flow) { if (f[0] <= last[0]) continue; bars.push({ a: last[0], b: f[0], h: Math.max(0, f[1] - last[1]), w: Math.max(0, f[2] - last[2]) }); last = f; }
  if (!bars.length) return null;
  const top = Math.max(0.35, ...bars.flatMap((b) => [b.h, b.w])), x = (t: number) => (t / end) * 320, y = (v: number) => Math.sqrt(v / top) * 40;
  const who = (from: number, to: number) => { const s = bars.filter((b) => b.a >= from && b.b <= to), h = s.reduce((q, b) => q + b.h, 0), w = s.reduce((q, b) => q + b.w, 0); return Math.abs(h - w) < 0.3 ? null : h > w ? home.name : away.name; };
  const p1 = who(0, 45), p2 = who(45, end);
  return (
    <div className="mom">
      <h4>Quién apretaba en cada momento</h4>
      <svg viewBox="0 0 320 108" role="img" aria-label={`Peligro de ${home.name} y ${away.name} cada cinco minutos`}>
        <line x1={x(45)} x2={x(45)} y1="6" y2="102" stroke="var(--line-strong)" strokeDasharray="3 3" />
        {bars.map((b) => <g key={b.a}><rect x={x(b.a) + 1.5} width={Math.max(2, x(b.b) - x(b.a) - 3)} y={54 - y(b.h)} height={y(b.h)} rx="2" fill={home.color} /><rect x={x(b.a) + 1.5} width={Math.max(2, x(b.b) - x(b.a) - 3)} y={54} height={y(b.w)} rx="2" fill={away.color} /></g>)}
        <line x1="0" x2="320" y1="54" y2="54" stroke="var(--muted)" strokeWidth="1" />
        {goals.map((g, i) => <text key={i} x={x(Math.min(end - 2, parseInt(g.m, 10) || 0))} y={g.t ? 105 : 12} textAnchor="middle" fontSize="12">⚽</text>)}
      </svg>
      <div className="momk small"><span><i style={{ background: home.color }} />{home.name} arriba</span><span><i style={{ background: away.color }} />{away.name} abajo</span></div>
      <p className="small muted">{p1 === p2 ? (p1 ? `${p1} creó más peligro en las dos partes.` : 'Partido igualado de principio a fin.') : `Primera parte: ${p1 ? `mejor ${p1}` : 'igualada'}. Segunda: ${p2 ? `mejor ${p2}` : 'igualada'}.`} «Goles merecidos» son los que se suelen marcar con las ocasiones que tuvo cada uno.</p>
    </div>
  );
}

/* ================= Club ================= */
type CI = ReturnType<typeof import('../core/queries').clubInfo>;
export function ClubScreen({ id, nav }: { id: number; nav: Nav }) {
  const { data, error } = useData<CI>('clubInfo', { id }, [id]);
  const [tab, setTab] = useState<'squad' | 'info' | 'cal'>('squad');
  if (!data) return <Loading error={error} />;
  return (
    <div>
      <Back onBack={nav.back} />
      <div className="club-head">
        <Shirt kit={data.kit.home} size={44} />
        <div>
          <h1>{data.full}</h1>
          <div className="small muted">{data.city} · {data.stadium} ({f0(data.capacity)}) · nivel {data.level}</div>
          <div className="small muted">{data.compName}{data.coach ? ` · entrenador: ${data.coach.name} (${data.coach.overall}, ${data.coach.formation})` : ''}{data.rival ? ` · rival: ${data.rival}` : ''}</div>
          <div className="small muted">{data.style}</div>
        </div>
      </div>
      <Tabs value={tab} onChange={setTab} small options={[['squad', 'Plantilla'], ['cal', 'Calendario'], ['info', 'Historia y finanzas']]} />
      {tab === 'squad' && <SquadScreen clubId={id} nav={nav} />}
      {tab === 'squad' && data.loaned.length > 0 && (
        <section>
          <h4>Cedidos ({data.loaned.length})</h4>
          <ul className="plain">{data.loaned.map((l) => <li key={l.id} className="tap" onClick={() => nav.player(l.id)}><b>{l.short}</b> <span className="small muted">{posEs(l.pos)} · {l.ovr}/{l.pot} · {l.age} años · en {l.at}</span></li>)}</ul>
        </section>
      )}
      {tab === 'cal' && <CalendarView clubId={id} nav={nav} />}
      {tab === 'info' && (
        <section>
          <div className="moneybar">
            <span><small className="muted">Fichajes</small><b>{money(data.budget)}</b></span>
            <span><small className="muted">Sueldos</small><b>{money(data.wages)}</b></span>
            <span><small className="muted">Límite</small><b>{money(data.wageBudget)}</b></span>
          </div>
          <h4>Historial en el juego</h4>
          {data.hist.length === 0 && <p className="muted small">Aún no ha terminado ninguna temporada.</p>}
          <ul className="plain">{data.hist.map((h) => <li key={`${h.season}-${h.comp_id}`}>{seasonLabel(h.season)}: {h.pos}º en {h.compName} ({h.pts} pts)</li>)}</ul>
          {data.cups.length > 0 && <p>🏆 Copa: {data.cups.map((s) => seasonLabel(s)).join(', ')}</p>}
          {data.euroCups.map((e) => <p key={`${e.name}${e.season}`}>🏆 {e.name}: {seasonLabel(e.season)}</p>)}
        </section>
      )}
    </div>
  );
}

function CalendarView({ clubId, nav }: { clubId: number; nav: Nav }) {
  const { data, error } = useData<FixtureView[]>('calendar', { clubId }, [clubId]);
  if (!data) return <Loading error={error} />;
  return <section><FixtureList list={data} me={clubId} onOpen={nav.match} /></section>;
}

/* ================= Mercado ================= */
type SP = ReturnType<typeof import('../core/queries').searchPlayers>[number];
export function MarketScreen({ nav }: { nav: Nav }) {
  const [tab, setTab] = useSticky<'rec' | 'want' | 'search' | 'watch' | 'loans' | 'offers' | 'moves'>('mkTab', 'rec');
  const { data: cash } = useData<ReturnType<typeof import('../core/queries').moneyOf>>('money', {}, []);
  return (
    <div>
      {cash && (
        <div className="budget">
          <div><small>Para fichar</small><b className={cash.budget < 5e5 ? 'low' : ''}>{money(cash.budget)}</b></div>
          <div><small>Libre para sueldos</small><b className={cash.wageRoom <= 0 ? 'low' : ''}>{money(cash.wageRoom)}<span className="small muted">/año</span></b></div>
          {!cash.window && <p className="small muted">Mercado cerrado: abre en verano y en enero. Mientras, puedes seguir a jugadores, renovar y, desde enero, firmar a quien acabe contrato.</p>}
        </div>
      )}
      <Tabs value={tab} onChange={setTab} options={[['rec', 'Recomendados'], ['want', 'Interesados'], ['search', 'Buscar'], ['watch', 'Seguimiento'], ['loans', 'Cesiones'], ['offers', 'Ofertas'], ['moves', 'Fichajes']]} />
      {tab === 'rec' && <Recommended nav={nav} />}
      {tab === 'want' && <Interested nav={nav} />}
      {tab === 'search' && <Search nav={nav} />}
      {tab === 'watch' && <WatchView nav={nav} />}
      {tab === 'loans' && <LoansView nav={nav} />}
      {tab === 'offers' && <Offers nav={nav} />}
      {tab === 'moves' && <Moves nav={nav} />}
    </div>
  );
}

const SEARCH_POS: Pos[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST'];
type Rec = ReturnType<typeof import('../core/queries').recommended>;
/** Los que han hecho saber que les gustaría venir, y por qué. */
type Want = ReturnType<typeof import('../core/queries').interested>;
function Interested({ nav }: { nav: Nav }) {
  const { data, error } = useData<Want>('interested', {}, []);
  const [line, setLine] = useSticky<string>('mkWant', '');
  if (!data) return <Loading error={error} />;
  const L: [string, string, string[]][] = [['p', 'Porteros', ['GK']], ['d', 'Defensas', ['CB', 'LB', 'RB', 'LWB', 'RWB']], ['m', 'Medios', ['CDM', 'CM', 'CAM', 'LM', 'RM']], ['a', 'Ataque', ['LW', 'RW', 'CF', 'ST']]];
  const list = data.list.filter((x) => !line || L.find((q) => q[0] === line)![2].includes(x.pos));
  return (
    <>
      <p className="small muted">Sus agentes han llamado: les gustaría jugar aquí. {data.window ? '' : 'Con el mercado cerrado puedes seguirlos y, desde enero, firmar a los que acaban contrato. '}La lista cambia en {data.days} {data.days === 1 ? 'día' : 'días'}.</p>
      <div className="chips wrap"><button className={`chip ${line ? '' : 'on'}`} onClick={() => setLine('')}>Todos</button>{L.map(([k, l]) => <button key={k} className={`chip ${line === k ? 'on' : ''}`} onClick={() => setLine(line === k ? '' : k)}>{l}</button>)}</div>
      <section className="recg">
        {list.length === 0 && <p className="small">Ahora mismo no ha llamado nadie{line ? ' de esa línea' : ''}. Ganar partidos y mejorar el club atrae a más gente.</p>}
        {list.map((x) => (
          <button key={x.id} className="recp want" onClick={() => nav.player(x.id)}>
            <Ovr v={x.ovr} />
            {x.made !== null && <Face seed={x.made} nat={x.nat} age={x.age} size={32} />}
            <span className="ri"><b>{x.short}</b><small>{x.positions.slice(0, 2).map(posEs).join('/')} · {x.age} años{x.pot > x.ovr + 1 ? ` · pot. ${x.pot}` : ''}{x.cupo === 'EXT' ? ' · EXT' : ''}</small><small className="why">{x.why}</small></span>
            <span className="rm"><b className={x.can ? '' : 'low'}>{x.fee ? money(x.fee) : 'Libre'}</b><small>{money(x.wage)}/año</small></span>
          </button>
        ))}
      </section>
    </>
  );
}

function Recommended({ nav }: { nav: Nav }) {
  const [at, setAt] = useSticky<Pos | ''>('mkRec', '');
  const [role, setRole] = useSticky<string>('mkRole', '');
  const useRole = at && rolesFor(at).some((r) => r.key === role) ? role : '';
  const { data, error } = useData<Rec>('recommended', { at: at || undefined, role: useRole || undefined }, [at, useRole]);
  const ready = data && (data.at ?? '') === at && ((data as { role?: string | null }).role ?? '') === useRole;
  return (
    <>
      <div className="chips wrap">
        <button className={`chip ${at ? '' : 'on'}`} onClick={() => setAt('')}>Lo que falta</button>
        {SEARCH_POS.map((p) => <button key={p} className={`chip ${at === p ? 'on' : ''}`} aria-label={POS_NAME[p]} onClick={() => setAt(at === p ? '' : p)}>{posEs(p)}</button>)}
      </div>
      {at && <RoleChips at={at} v={useRole} on={setRole} />}
      <p className="small muted">{at ? `${POS_NAME[at]}: gente que puedes pagar y que querría venir.` : 'Lo que más falta te hace, con gente que puedes pagar y que querría venir. Toca un puesto para buscar solo ahí.'}</p>
      {!ready ? <Loading error={error} /> : data.groups.map((g) => (
        <section key={g.title ?? g.pos} className="recg">
          <h3>{g.title ?? <>{POS_NAME[g.pos]} <span className="chip mini">{g.starter ? 'Titular' : 'Recambio'}</span></>}</h3>
          <p className="small muted">{g.why}</p>
          {g.list.length === 0 && <p className="small">{g.title && g.title !== 'Para jugar ya' ? 'Ahora mismo no hay nadie así a tu alcance.' : 'Nadie que lo mejore entra ahora en tu presupuesto.'}</p>}
          {g.list.map((x) => (
            <button key={x.id} className="recp" onClick={() => nav.player(x.id)}>
              <Ovr v={x.v} />
              {x.made !== null && <Face seed={x.made} nat={x.nat} age={x.age} size={32} />}
              <span className="ri"><b>{x.short}</b><small>{x.club} · {x.age} años{x.pot > x.ovr + 1 ? ` · pot. ${x.pot}` : ''}{x.cupo === 'EXT' ? ' · EXT' : ''}</small></span>
              <span className="rm"><b>{x.fee ? money(x.fee) : 'Libre'}</b><small>{money(x.wage)}/año</small></span>
            </button>
          ))}
        </section>
      ))}
    </>
  );
}

/** Estilo de juego dentro de un puesto: no es lo mismo un lateral que un carrilero. */
function RoleChips({ at, v, on }: { at: Pos; v: string; on: (r: string) => void }) {
  const list = rolesFor(at);
  if (list.length < 2) return null;
  return (
    <>
      <div className="chips wrap rolechips"><button className={`chip ${v ? '' : 'on'}`} onClick={() => on('')}>Cualquier estilo</button>{list.map((r) => <button key={r.key} className={`chip ${v === r.key ? 'on' : ''}`} onClick={() => on(v === r.key ? '' : r.key)}>{r.name}</button>)}</div>
      {v && <p className="small muted">{list.find((r) => r.key === v)?.desc}</p>}
    </>
  );
}

function Search({ nav }: { nav: Nav }) {
  const [q, setQ] = useSticky('mkQ', { text: '', pos: [] as string[], minOvr: 0, maxAge: 0, maxValue: 0, where: 'all' as string, role: '' });
  const role = q.pos.length === 1 && rolesFor(q.pos[0] as Pos).some((r) => r.key === q.role) ? q.role : '';
  const world = useWorld();
  const args = useMemo(() => ({ text: q.text || undefined, pos: q.pos, minOvr: q.minOvr || undefined, maxAge: q.maxAge || undefined, maxValue: q.maxValue || undefined, where: q.where, role: role || undefined }), [q, role]);
  const { data, error } = useData<SP[]>('search', args, [JSON.stringify(args)]);
  return (
    <section>
      <input type="text" placeholder="Nombre…" value={q.text} onChange={(e) => setQ({ ...q, text: e.target.value })} />
      <div className="chips wrap">
        {SEARCH_POS.map((p) => <button key={p} className={`chip ${q.pos.includes(p) ? 'on' : ''}`} onClick={() => setQ({ ...q, pos: q.pos.includes(p) ? q.pos.filter((x) => x !== p) : [...q.pos, p] })}>{posEs(p)}</button>)}
      </div>
      {q.pos.length === 1 && <RoleChips at={q.pos[0] as Pos} v={role} on={(r) => setQ({ ...q, role: r })} />}
      <div className="filters">
        <select value={q.where} onChange={(e) => setQ({ ...q, where: e.target.value as typeof q.where })}>
          <option value="all">Mi país</option><option value="l1">1.ª división</option><option value="l2">2.ª división</option><option value="foreign">Resto del mundo</option>{(world?.foreign ?? []).map((f) => <option key={f.id} value={`c${f.id}`}>{f.name}</option>)}<option value="free">Agentes libres</option><option value="listed">En venta (rebajados)</option><option value="ending">Acaban contrato</option>
        </select>
        <select value={q.minOvr} onChange={(e) => setQ({ ...q, minOvr: Number(e.target.value) })}>
          <option value={0}>Media</option>{[60, 65, 70, 75, 80, 85].map((v) => <option key={v} value={v}>Desde {v}</option>)}
        </select>
        <select value={q.maxAge} onChange={(e) => setQ({ ...q, maxAge: Number(e.target.value) })}>
          <option value={0}>Edad</option>{[21, 23, 25, 28, 31].map((v) => <option key={v} value={v}>≤ {v} años</option>)}
        </select>
        <select value={q.maxValue} onChange={(e) => setQ({ ...q, maxValue: Number(e.target.value) })}>
          <option value={0}>Precio</option>{[5e5, 1e6, 3e6, 5e6, 1e7, 2e7, 5e7].map((v) => <option key={v} value={v}>≤ {money(v)}</option>)}
        </select>
      </div>
      {!data ? <Loading error={error} /> : (
        <Table id="search" rows={data} rowKey={(r) => r.id} onRow={(r) => nav.player(r.id)} page={60} cols={[
          { key: 'n', label: 'Jugador', left: true, value: (r) => r.short, render: (r) => <span className="pname">{r.made !== null && <Face seed={r.made} nat={r.nat} age={r.age} size={20} />}{r.short}{r.listed ? ' 💲' : ''}{r.next ? ' 👋' : ''}</span> },
          { key: 'pos', label: 'Pos', value: (r) => posRank(r.pos), render: (r) => <PosTag p={r.pos} />, asc: true },
          { key: 'ovr', label: 'Med', value: (r) => r.ovr, render: (r) => <Ovr v={r.ovr} /> },
          ...(role ? [{ key: 'inrole', label: 'En ese rol', value: (r: SP) => r.inRole ?? 0, render: (r: SP) => <Ovr v={r.inRole ?? 0} /> }] : []),
          { key: 'pot', label: 'Pot', value: (r) => r.pot },
          { key: 'age', label: 'Edad', value: (r) => r.age },
          { key: 'club', label: 'Club', left: true, value: (r) => r.club ?? 'Libre' },
          ...(q.where === 'listed' || q.where === 'ending' ? [{ key: 'ask', label: 'Piden', value: (r: SP) => r.ask, render: (r: SP) => <b className={r.ask < r.value * 0.8 ? 'good' : ''}>{money(r.ask)}</b> }] : []),
          { key: 'val', label: 'Valor', value: (r) => r.value, render: (r) => money(r.value) },
          { key: 'cupo', label: 'Cupo', value: (r) => r.cupo, render: (r) => <Cupo c={r.cupo} /> },
        ]} />
      )}
    </section>
  );
}

type Off = ReturnType<typeof import('../core/queries').offers>[number];
function Offers({ nav }: { nav: Nav }) {
  const { data, error } = useData<Off[]>('offers', {}, []);
  const [msg, setMsg] = useState<string | null>(null);
  const answer = async (id: number, accept: boolean) => {
    try { setMsg(await call<string>('acceptOffer', { id, accept })); } catch (e) { setMsg((e as Error).message); }
    notifyChange();
  };
  const [more, setMore] = useState<{ o: Off; v: number } | null>(null);
  if (!data) return <Loading error={error} />;
  const Card = ({ o }: { o: Off }) => {
    const d = Math.round((o.fee / Math.max(1, o.value) - 1) * 100);
    return (
      <div className={`offer2 ${o.listed ? 'sale' : 'nosale'}`}>
        <div className="otag">{o.listed ? 'Lo tienes en venta' : 'No está en venta'}<span>caduca en {o.left} d</span></div>
        <button className="ohead" onClick={() => nav.player(o.player_id)}>
          <PosTag p={o.pos} />
          {o.made !== null && <Face seed={o.made} nat={o.nat} age={o.age} size={34} />}
          <span className="ri"><b>{o.short}</b><small>{o.age} años · pot. {o.pot} · {o.role}{o.mins ? ` · ${f0(o.mins)} min` : ''}{o.rating ? ` · nota ${o.rating.toFixed(2).replace('.', ',')}` : ''}</small></span>
          <Ovr v={o.ovr} />
        </button>
        <p>El <b>{o.club}</b> ofrece <b className={d >= 0 ? 'good' : 'bad'}>{money(o.fee)}</b> <span className="small muted">({d >= 0 ? '+' : ''}{d} % sobre su valor, {money(o.value)})</span></p>
        <p className="small muted">{o.cover < ({ GK: 1 } as Record<string, number>)[o.pos]! || o.cover < 3 && o.pos !== 'GK' ? '⚠️ Si se va, te quedas corto en su línea.' : o.role === 'Titular' ? 'Es titular: tendrás que sustituirlo.' : 'Tienes gente de sobra en su línea.'} Contrato hasta {o.contract + 1}, cobra {money(o.wage)}.</p>
        <div className="row tight">
          <button className="small-btn" onClick={() => answer(o.id, true)}>Aceptar</button>
          <button className="sec small-btn" onClick={() => setMore({ o, v: Math.round((o.fee * 1.15) / 5e4) * 5e4 })}>Pedir más</button>
          <button className="sec small-btn" onClick={() => answer(o.id, false)}>Rechazar</button>
        </div>
      </div>
    );
  };
  const sale = data.filter((o) => o.listed), rest = data.filter((o) => !o.listed);
  return (
    <section>
      {data.length === 0 && <p className="muted">No hay ofertas pendientes. Pon jugadores en venta desde su ficha para recibirlas.</p>}
      {sale.length > 0 && <><h3>Por los que tienes en venta</h3>{sale.map((o) => <Card key={o.id} o={o} />)}</>}
      {rest.length > 0 && <><h3>Por los que no vendes</h3><p className="small muted">Nadie los ha puesto en el mercado: preguntan ellos. Si no quieres oír hablar de uno, hazlo intransferible en su ficha.</p>{rest.map((o) => <Card key={o.id} o={o} />)}</>}
      {more && (
        <Modal title={`Pedir más por ${more.o.short}`} onClose={() => setMore(null)}>
          <p className="small muted">El {more.o.club} ofrece {money2(more.o.fee)}. Vale {money(more.o.value)}. Si pides demasiado, se retiran.</p>
          <div className="offrow"><span>Pides</span><MoneyInput v={more.v} onChange={(v) => setMore({ ...more, v })} label="Precio" /></div>
          <button onClick={async () => { const r = await call<{ ok: boolean; msg: string }>('counterOffer', { id: more.o.id, fee: more.v }).catch((e: Error) => ({ ok: false, msg: e.message })); setMsg(r.msg); setMore(null); notifyChange(); }}>Pedir {money2(more.v)}</button>
          <button className="sec" onClick={() => setMore(null)}>Cancelar</button>
        </Modal>
      )}
      <Toast text={msg} />
    </section>
  );
}

type Mv = ReturnType<typeof import('../core/queries').transfers>[number];
function Moves({ nav }: { nav: Nav }) {
  const { data, error } = useData<Mv[]>('transfers', {}, []);
  if (!data) return <Loading error={error} />;
  return (
    <section>
      {data.length === 0 && <p className="muted">Aún no hay movimientos esta temporada.</p>}
      <div className="lineup">
        {data.map((t) => (
          <div key={t.id} className="lrow tap" onClick={() => nav.player(t.player_id)}>
            <span className="small muted">{t.date}</span>
            <span className="nm">{t.short} <small className="muted">({t.ovr})</small></span>
            <span className="small">{t.from_c ?? 'Libre'} → {t.to_c ?? 'Libre'}</span>
            <b className="small">{t.kind === 'cesion' ? 'Cesión' : t.fee ? money(t.fee) : t.kind === 'rescision' ? 'Rescisión' : 'Libre'}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
export { f2 };
