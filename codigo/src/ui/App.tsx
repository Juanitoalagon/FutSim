/** Aplicación: arranque, partida nueva, elección de club y navegación. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { call, setReleasedListener } from '../db/client';
import { InstallCard } from './install';
import { clearLive, savedLive } from './livegame';
import type { Status } from '../db/protocol';
import { APP_VERSION } from '../core/schema';
import type { ImportSummary } from '../core/importer';
import { LiveScreen } from './live';
import { TacticsScreen } from './tactics';
import { ClubScreen, CompetitionScreen, HomeScreen, MarketScreen, MatchScreen, PlayerScreen, SquadScreen } from './screens';
import { AcademyScreen, CreateClub, FinanceScreen, TrainingScreen } from './career';
import { StadiumHome } from './club';
import { Icon, Loading, Shirt, Tabs, Toast, money, notifyChange, seasonLabel, setSticky, useData, usePersist, useSticky, type Nav } from './kit';
import { HistoryScreen } from './world';
import type { Kit } from '../core/clubs';
import { useBack } from './back';

type TabKey = 'inicio' | 'equipo' | 'tactica' | 'competicion' | 'mercado' | 'club';
type Detail = { kind: 'player' | 'match' | 'club'; id: number };

export function App() {
  const [status, setStatus] = useState<Status | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [theme] = usePersist<'auto' | 'dark' | 'light'>('theme', 'auto');
  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'auto' ? '' : theme;
  }, [theme]);
  const refresh = useCallback(() => {
    call<Status>('init').then(setStatus).catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(refresh, [refresh]);
  const [taken, setTaken] = useState(false);
  useEffect(() => { setReleasedListener(() => setTaken(true)); return () => setReleasedListener(null); }, []);
  if (taken) {
    return (
      <main className="resume">
        <h1>La partida está abierta en otra pestaña</h1>
        <p className="muted">Para no estropear el guardado, solo puede usarse en una a la vez.</p>
        <button onClick={() => { call<Status>('takeOver').then((s) => { setStatus(s); setTaken(false); notifyChange(); }).catch((e: Error) => setErr(e.message)); }}>Usarla aquí</button>
        {err && <p className="bad small">{err}</p>}
      </main>
    );
  }
  if (!status) {
    return err ? (
      <main className="resume">
        <h1>No se ha podido abrir la partida</h1>
        <p>{err}</p>
        <button onClick={() => { setErr(null); refresh(); }}>Volver a intentarlo</button>
      </main>
    ) : <main><Loading /></main>;
  }
  if (!status.universe) return <main><NewGame onDone={refresh} /></main>;
  if (!status.universe.user_club_id) return <main><ChooseClub onDone={refresh} /></main>;
  return <Game status={status} refresh={refresh} />;
}

type CountryOpt = { country: string; countryEs: string; leagues: { id: number; name: string; tier: number; clubs: number }[]; clubs: number; players: number };
type Summary = { ok: boolean; source?: string; extracted?: string; clubs: number; players: number; withAttrs: number; leagues: number; countries: CountryOpt[]; warnings: string[]; extra?: { clubs: number; players: number; third: number } | null };

function NewGame({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [sum, setSum] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [country, setCountry] = useState('Spain');
  // ¿hay una base real guardada de otra vez?
  useEffect(() => {
    call<Summary | null>('squadsPreview', {}).then((r) => {
      if (r) {
        setSum(r);
        if (!r.countries.some((c) => c.country === 'Spain') && r.countries[0]) setCountry(r.countries[0].country);
      }
    }).catch(() => {});
  }, []);
  const loadFile = async (f: File) => {
    setErr(null);
    setBusy('Leyendo el archivo de plantillas…');
    try {
      const r = await call<Summary>('squadsPreview', { text: await f.text() });
      setSum(r);
      if (!r.countries.some((c) => c.country === country) && r.countries[0]) setCountry(r.countries[0].country);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(null);
  };
  const sel = sum?.countries.find((c) => c.country === country);
  return (
    <div className="welcome">
      <h1>FutSim</h1>
      <p>Simulador y gestión de fútbol. Todo se guarda en tu dispositivo y funciona sin conexión.</p>
      <section className="card">
        <h3>Con plantillas reales</h3>
        <p className="small muted">Carga el archivo que genera el extractor (<code>tools/extraer-fifacm.js</code>). Se queda guardado en el móvil para próximas partidas.</p>
        <label className="btn ghost">
          {sum ? 'Cambiar archivo de plantillas' : 'Elegir archivo de plantillas (.json)'}
          <input type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void loadFile(f); e.target.value = ''; }} />
        </label>
        {sum && (
          <>
            <p className="small">{sum.clubs} clubes · {sum.players.toLocaleString('es-ES')} jugadores · {sum.leagues} ligas{sum.extracted ? ` · datos del ${sum.extracted.slice(0, 10)}` : ''}</p>
            {sum.extra ? <p className="small good">Con más ligas y jugadores: {sum.extra.players.toLocaleString('es-ES')} del resto de Europa y del mundo{sum.extra.third ? ` y ${sum.extra.third} de Primera Federación` : ''}.</p> : <p className="small muted">¿Tienes el archivo de más ligas? Elígelo con el mismo botón y se suma a este.</p>}
            {sum.warnings.map((w) => <p key={w} className="small muted">⚠️ {w}</p>)}
            <label className="small">País en el que juegas
              <select value={country} onChange={(e) => setCountry(e.target.value)}>
                {sum.countries.map((c) => <option key={c.country} value={c.country}>{c.countryEs} ({c.leagues.map((l) => l.name).join(', ')})</option>)}
              </select>
            </label>
            {sel && <p className="small muted">Se juegan con el motor: {sel.leagues.slice(0, 2).map((l) => `${l.name} (${l.clubs})`).join(' y ')} y la copa. El resto de ligas del mundo se simulan en rápido y sus jugadores están en el mercado.</p>}
            <button disabled={!!busy} onClick={async () => {
              setBusy('Creando el mundo con las plantillas reales…');
              try {
                await call('createReal', { country });
                onDone();
              } catch (e) {
                setErr((e as Error).message);
                setBusy(null);
              }
            }}>Nueva partida real en {sel?.countryEs ?? country}</button>
          </>
        )}
      </section>
      <section className="card">
        <h3>Partida rápida</h3>
        <p className="small muted">LaLiga y LaLiga Hypermotion con los clubes reales y plantillas inventadas.</p>
        <button className="ghost" disabled={!!busy} onClick={async () => {
          setBusy('Creando el mundo…');
          try {
            await call('newGame', {});
            onDone();
          } catch (e) {
            setErr((e as Error).message);
            setBusy(null);
          }
        }}>Nueva partida ficticia</button>
      </section>
      {busy && <p className="small">{busy}</p>}
      {err && <p className="bad small">{err}</p>}
      <InstallCard compact />
      <SlotsBox onDone={onDone} onlyLoad />
      <ImportSaveButton onDone={onDone} />
      <p className="small muted">Versión {APP_VERSION}</p>
    </div>
  );
}

type ClubOpt = { id: number; name: string; short: string; comp_id: number; level: number; budget: number; kit: Kit; stadium: string; city: string; coach: string | null };
type WorldInfo = ReturnType<typeof import('../core/queries').worldInfo>;
function ChooseClub({ onDone }: { onDone: () => void }) {
  const { data, error } = useData<ClubOpt[]>('clubs', {}, []);
  const { data: w } = useData<WorldInfo>('world', {}, []);
  const [comp, setComp] = useState('1');
  const [pick, setPick] = useState<ClubOpt | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [make, setMake] = useState(false);
  useBack(make, () => setMake(false));
  if (!data || !w) return <Loading error={error} />;
  const tabs: [string, string][] = [['1', w.l1Short]];
  if (w.hasL2 && w.l2Short) tabs.push(['2', w.l2Short]);
  if (w.third) tabs.push(['4', '1ª Fed. G1'], ['6', '1ª Fed. G2']);
  if (make) return <CreateClub clubs={data} comps={tabs} onDone={onDone} onBack={() => setMake(false)} />;
  return (
    <div>
      <h1>Elige tu club</h1>
      <button className="mkcta" onClick={() => setMake(true)}><b>Crear mi propio club</b><small>Nombre, colores, estadio y plantilla. Empieza desde abajo y ve subiendo.</small></button>
      <Tabs value={comp} onChange={setComp} options={tabs} />
      <div className="clubgrid">
        {data.filter((c) => String(c.comp_id) === comp).map((c) => (
          <button key={c.id} className={`clubbtn ${pick?.id === c.id ? 'on' : ''}`} onClick={() => setPick(c)}>
            <Shirt kit={c.kit} size={30} />
            <span><b>{c.name}</b><small>nivel {c.level}{c.coach ? ` · ${c.coach}` : ''}</small></span>
          </button>
        ))}
      </div>
      {pick && (
        <section className="hero sticky-bottom">
          <b>{pick.name}</b> · {pick.stadium} · presupuesto {money(pick.budget)}{pick.coach ? <> · entrenador: {pick.coach}</> : null}
          <div className="row"><button disabled={busy} onClick={async () => {
            setBusy(true);
            try { await call('chooseClub', { clubId: pick.id }); notifyChange(); onDone(); } catch (e) { setMsg((e as Error).message); setBusy(false); }
          }}>Dirigir al {pick.name}</button></div>
        </section>
      )}
      <Toast text={msg} ok={false} />
    </div>
  );
}

function Game({ status, refresh }: { status: Status; refresh: () => void }) {
  const [tab, setTab] = useSticky<TabKey>('tab', 'inicio');
  const [stack, setStack] = useState<Detail[]>([]);
  const [live, setLive] = useState<number | null>(null);
  const [again, setAgain] = useState(0);
  const clubId = status.universe!.user_club_id!;
  const { data: home } = useData<{ club: { comp: number }; next: { id: number } | null; offers: number; unread: number; talks: unknown[]; euro: { comp: number } | null }>('home', {}, []);
  useEffect(() => { if (savedLive() && home && !home.next) clearLive(); }, [home]);
  // al volver de una ficha se recupera la altura a la que estabas en la lista
  const scrolls = useRef<number[]>([]);
  const goBack = useRef<number | null>(null);
  const open = (d: Detail) => setStack((s) => { scrolls.current[s.length] = window.scrollY; return [...s, d]; });
  const nav: Nav = {
    player: (id) => open({ kind: 'player', id }),
    match: (id) => open({ kind: 'match', id }),
    club: (id) => open({ kind: 'club', id }),
    back: () => setStack((s) => { goBack.current = scrolls.current[s.length - 1] ?? 0; return s.slice(0, -1); }),
    tab: (k) => {
      // «Club» lleva siempre a su portada, también desde una de sus secciones
      if (k === 'club') { setSticky('clubTab2', 'home'); setAgain((x) => x + 1); }
      setStack([]);
      setTab(k as TabKey);
    },
    nations: () => { setSticky('compNat', true); setStack([]); setTab('competicion'); },
  };
  useBack(tab !== 'inicio', () => setTab('inicio'));
  useBack(stack.length, nav.back);
  useEffect(() => {
    const y = goBack.current;
    goBack.current = null;
    window.scrollTo(0, 0);
    if (!y) return;
    // la lista puede tardar un instante en pintarse
    let k = 0, h = 0;
    const go = () => {
      window.scrollTo(0, y);
      if (Math.abs(window.scrollY - y) > 2 && k++ < 30) h = requestAnimationFrame(go);
    };
    go();
    return () => cancelAnimationFrame(h);
  }, [stack.length, tab]);
  if (live !== null) {
    return (
      <main className="livemain">
        <LiveScreen fixtureId={live} onDone={(saved) => { setLive(null); notifyChange(); if (saved) setStack([{ kind: 'match', id: live }]); }} />
      </main>
    );
  }
  const top = stack[stack.length - 1];
  const badge: Partial<Record<TabKey, number>> = { inicio: home?.talks?.length ?? 0, mercado: home?.offers ?? 0, club: home?.unread ?? 0 };
  return (
    <>
      <main>
        {top ? (
          top.kind === 'player' ? <PlayerScreen key={`p${top.id}`} id={top.id} nav={nav} /> : top.kind === 'match' ? <MatchScreen key={`m${top.id}`} id={top.id} nav={nav} /> : <ClubScreen key={`c${top.id}`} id={top.id} nav={nav} />
        ) : (
          <>
            {tab === 'inicio' && <HomeScreen nav={nav} playLive={setLive} />}
            {tab === 'equipo' && <><h1>Plantilla</h1><SquadScreen clubId={clubId} nav={nav} mine /></>}
            {tab === 'tactica' && <><h1>Táctica</h1><TacticsScreen openPlayer={nav.player} /></>}
            {tab === 'competicion' && <CompetitionScreen nav={nav} myComp={home?.club.comp ?? 1} myEuro={home?.euro?.comp ?? null} myId={clubId} />}
            {tab === 'mercado' && <><h1>Mercado</h1><MarketScreen nav={nav} /></>}
            {tab === 'club' && <MyClub key={again} status={status} refresh={refresh} nav={nav} />}
          </>
        )}
      </main>
      <nav className="bottom">
        {([['inicio', 'home', 'Inicio'], ['equipo', 'squad', 'Plantilla'], ['tactica', 'board', 'Táctica'], ['competicion', 'cup', 'Competición'], ['mercado', 'market', 'Mercado'], ['club', 'club', 'Club']] as [TabKey, string, string][]).map(([k, ic, l]) => (
          <button key={k} className={tab === k && !top ? 'on' : ''} onClick={() => nav.tab(k)}>
            <span className="ic"><Icon n={ic} size={24} />{badge[k] ? <i className="nbadge">{Math.min(99, badge[k]!)}</i> : null}</span>
            {l}
          </button>
        ))}
      </nav>
    </>
  );
}

type NewsItem = { id: number; kind: string; title: string; body: string; ref: number | null; pid: number | null; date: string; unread: number };
type ClubTab = 'home' | 'news' | 'hist' | 'train' | 'acad' | 'money' | 'coach' | 'data' | 'opts' | 'help';
const CLUB_T: Record<Exclude<ClubTab, 'home'>, string> = { news: 'Bandeja', hist: 'Historia del club', train: 'Entrenamiento', acad: 'Cantera', money: 'Cuentas y entradas', coach: 'Entrenador', opts: 'Ajustes', data: 'Partida y datos', help: 'Ayuda' };
/** Portada con el estadio y una tarjeta por sección; lo de la aplicación (ajustes, copia de la partida y ayuda), aparte y pequeño. */
function MyClub({ status, refresh, nav }: { status: Status; refresh: () => void; nav: Nav }) {
  const [tab0, setTab] = useSticky<ClubTab>('clubTab2', 'home');
  const tab = tab0 in CLUB_T ? tab0 : 'home';
  const { data: home } = useData<{ club: { name: string; kit: Kit; budget: number }; unread: number; news: { title: string }[]; assistant: { name: string } | null }>('home', {}, []);
  useBack(tab !== 'home', () => setTab('home'));
  const go = (k: ClubTab) => { setTab(k); window.scrollTo(0, 0); };
  if (tab !== 'home') return (
    <div>
      <button className="back" onClick={() => go('home')}>‹ Club</button>
      <h1>{CLUB_T[tab]}</h1>
      {tab === 'news' && <News nav={nav} />}
      {tab === 'hist' && <HistoryScreen nav={nav} />}
      {tab === 'train' && <TrainingScreen nav={nav} />}
      {tab === 'acad' && <AcademyScreen nav={nav} />}
      {tab === 'money' && <FinanceScreen />}
      {tab === 'coach' && <CoachScreen />}
      {tab === 'opts' && <Options />}
      {tab === 'data' && <DataScreen status={status} refresh={refresh} />}
      {tab === 'help' && <Help />}
    </div>
  );
  if (!home) return <Loading />;
  const Card = ({ k, icon, sub, badge }: { k: Exclude<ClubTab, 'home'>; icon: string; sub: string; badge?: number }) => <button className="ccard" onClick={() => go(k)}><i>{icon}</i><b>{CLUB_T[k]}{badge ? <em>{badge > 99 ? '99+' : badge}</em> : null}</b><small>{sub}</small></button>;
  return (
    <div className="clubhome">
      <div className="ctop"><h1>{home.club.name}</h1><button className="linkbtn" onClick={() => nav.club(status.universe!.user_club_id!)}>Ver ficha</button></div>
      <StadiumHome casa={[home.club.kit.shirt, home.club.kit.shirt2]} name={home.club.name} />
      <div className="ccards">
        <Card k="news" icon="📬" sub={home.unread && home.news[0] ? home.news[0].title : 'Nada nuevo'} badge={home.unread} />
        <Card k="money" icon="💶" sub={`${money(home.club.budget)} en caja`} />
        <Card k="acad" icon="🌱" sub="Juveniles, torneos y ojeadores" />
        <Card k="train" icon="🏃" sub="Trabajo de la semana y cansancio" />
        <Card k="coach" icon="🧢" sub={home.assistant?.name ?? 'Sin entrenador'} />
        <Card k="hist" icon="🏆" sub="Títulos, récords y leyendas" />
      </div>
      <div className="cmini">{(['opts', 'data', 'help'] as const).map((k) => <button key={k} className="sec small-btn" onClick={() => go(k)}>{CLUB_T[k]}</button>)}</div>
    </div>
  );
}

type CoachV = { id: number; name: string; nat: string | null; age: number | null; tactics: number; motivation: number; development: number; overall: number; formation: string; wage: number; contract: number; origin: string; club?: string | null; comp?: string | null; fee?: number };
function CoachScreen() {
  const { data, error } = useData<{ mine: CoachV | null; list: CoachV[] }>('coachMarket', {}, []);
  const [filter, setFilter] = useState<'free' | 'all'>('free');
  const [msg, setMsg] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<CoachV | null>(null);
  if (!data) return <Loading error={error} />;
  const m = data.mine;
  const bar = (label: string, v: number) => <div className="coachbar"><span>{label}</span><b>{v}</b><i style={{ width: `${v}%` }} /></div>;
  const list = data.list.filter((c) => (filter === 'free' ? !c.club : true)).slice(0, 80);
  return (
    <div>
      {m && (
        <section className="card">
          <h3>{m.name} {m.age !== null && <span className="muted small">· {m.age} años · {m.nat}</span>}</h3>
          {bar('Táctica', m.tactics)}{bar('Motivación', m.motivation)}{bar('Desarrollo de jóvenes', m.development)}
          <p className="small muted">Prefiere el {m.formation} · contrato hasta {m.contract} · {money(m.wage)}/año. La táctica mejora cómo prepara los partidos, sus consejos y los cambios que hace por ti; la motivación, la moral del vestuario; el desarrollo, la progresión de los jóvenes.</p>
        </section>
      )}
      <h3>Mercado de entrenadores</h3>
      <Tabs value={filter} onChange={setFilter} small options={[['free', 'Libres'], ['all', 'Todos']]} />
      <ul className="plain coachlist">
        {list.map((c) => (
          <li key={c.id} className="tap" onClick={() => { setMsg(null); setConfirm(c); }}>
            <b>{c.name}</b> <span className="muted small">{c.age !== null ? `${c.age} años · ` : ''}{c.formation}</span>
            <div className="small">Táct. {c.tactics} · Mot. {c.motivation} · Des. {c.development} · <b>{c.overall}</b> · {c.club ? `${c.club}${c.fee ? ` (indemnización ${money(c.fee)})` : ''}` : 'libre'}</div>
          </li>
        ))}
      </ul>
      {confirm && (
        <section className="hero sticky-bottom">
          <b>¿Fichar a {confirm.name}?</b>
          <p className="small">{confirm.club ? `Hay que pagar ${money(confirm.fee ?? 0)} a su club.` : 'Está libre: sin indemnización.'} Sueldo {money(confirm.wage)}/año.{m ? ` ${m.name} dejará el banquillo.` : ''}</p>
          <div className="row">
            <button onClick={async () => {
              const r = await call<{ ok: boolean; msg: string }>('hireCoach', { id: confirm.id }).catch((e: Error) => ({ ok: false, msg: e.message }));
              setMsg(r.msg);
              setConfirm(null);
              notifyChange();
            }}>Fichar</button>
            <button className="sec" onClick={() => setConfirm(null)}>Cancelar</button>
          </div>
        </section>
      )}
      <Toast text={msg} />
    </div>
  );
}

function News({ nav }: { nav: Nav }) {
  const { data, error } = useData<NewsItem[]>('news', {}, []);
  // al salir de la bandeja, lo leído deja de contar
  useEffect(() => () => notifyChange(), []);
  if (!data) return <Loading error={error} />;
  return (
    <ul className="plain news">
      {data.map((n) => (
        <li key={n.id} className={`${n.ref || n.pid ? 'tap' : ''} ${n.unread ? 'unread' : ''}`} onClick={() => (n.ref ? nav.match(n.ref) : n.pid && nav.player(n.pid))}>
          <div className="small muted">{n.date}</div>
          <b>{n.title}</b>
          {n.body && <div className="small">{n.body}</div>}
        </li>
      ))}
    </ul>
  );
}

function Options() {
  const { data } = useData<{ delegate: string; clima: boolean; assistant: { name: string; quality: number } | null }>('home', {}, []);
  const [theme, setTheme] = usePersist<'auto' | 'dark' | 'light'>('theme', 'auto');
  const [msg, setMsg] = useState<string | null>(null);
  if (!data) return <Loading />;
  return (
    <section>
      <h3>Entrenador{data.assistant ? `: ${data.assistant.name}` : ''}</h3>
      <p className="small muted">Te prepara la previa de cada partido y te aconseja en directo. Puedes dejarle decisiones:</p>
      <div className="opts">
        {([['none', 'Decido yo', 'Te aconseja, tú decides'], ['subs', 'Cambios en directo', 'Él hace los cambios del partido'], ['all', 'Todo', 'Elige el once y los cambios por ti']] as [string, string, string][]).map(([v, l, d]) => (
          <button key={v} className={data.delegate === v ? 'on' : ''} onClick={async () => { await call('setDelegate', { v }); notifyChange(); setMsg('Guardado'); }}>
            {l}<small>{d}</small>
          </button>
        ))}
      </div>
      <h3>Tiempo atmosférico</h3>
      <p className="small muted">Lluvia y nieve según el mes y la ciudad. Cambian cómo se juega.</p>
      <Tabs value={data.clima ? 'si' : 'no'} onChange={async (v) => { await call('setClima', { v: v === 'si' }); notifyChange(); }} small options={[['si', 'Lluvia y nieve'], ['no', 'Siempre bueno']]} />
      <h3>Tema</h3>
      <Tabs value={theme} onChange={setTheme} small options={[['auto', 'Automático'], ['dark', 'Oscuro'], ['light', 'Claro']]} />
      <Toast text={msg} />
    </section>
  );
}

function ImportSaveButton({ onDone }: { onDone: () => void }) {
  return (
    <label className="filebtn sec">
      Cargar partida (.futsim)
      <input type="file" accept=".futsim,application/zip" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          await call('importSave', { bytes: new Uint8Array(await f.arrayBuffer()) });
          notifyChange();
          onDone();
        } catch (er) {
          alert((er as Error).message);
        }
      }} />
    </label>
  );
}

function DataScreen({ status, refresh }: { status: Status; refresh: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ text: string; sum: ImportSummary } | null>(null);
  const [busy, setBusy] = useState(false);
  const u = status.universe!;
  let real: { at: string; players: number; clubs: number } | null = null;
  let realSource: string | null = null;
  try {
    real = u.real_data ? (JSON.parse(u.real_data) as { at: string; players: number; clubs: number }) : null;
  } catch {
    realSource = u.real_data;
  }
  return (
    <div>
      <SaveCard sizeBytes={status.sizeBytes} />
      <SlotsBox onDone={() => { notifyChange(); refresh(); }} />
      <InstallCard />
      <ExtraCard onMsg={setMsg} refresh={refresh} />
      <section>
        <h3>Plantillas reales</h3>
        {realSource ? <p className="small good">Partida creada con plantillas reales ({realSource}). Para cambiar de datos, empieza una partida nueva con otro archivo.</p> : real ? <p className="small good">Importadas el {new Date(real.at).toLocaleDateString('es-ES')}: {real.players} jugadores de {real.clubs} clubes.</p> : <p className="small muted">Ahora mismo las plantillas son inventadas. Lo mejor es empezar una partida real con el archivo de plantillas (pantalla de inicio); aquí puedes además cargar un CSV o el JSON antiguo de FIFA Index sobre esta partida.</p>}
        <p className="small">Carga el fichero de jugadores (JSON del script de FIFA Index, o un CSV con columnas como nombre, club, posiciones, media y atributos). Se sustituyen las plantillas de los clubes que aparezcan; el resto sigue igual. Los datos se quedan en este dispositivo.</p>
        <label className="filebtn">
          Elegir fichero de jugadores
          <input type="file" accept=".json,.csv,.txt" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const text = await f.text();
            try {
              setBusy(true);
              const sum = await call<ImportSummary>('importPreview', { text });
              setPreview({ text, sum });
            } catch (er) {
              setMsg((er as Error).message);
            }
            setBusy(false);
          }} />
        </label>
        {busy && <p className="muted">Leyendo…</p>}
        {preview && (
          <div className="card">
            <p><b>{preview.sum.players}</b> jugadores · <b>{preview.sum.matchedClubs.length}</b> clubes reconocidos{preview.sum.estimatedAttrs ? ` · ${preview.sum.estimatedAttrs} con atributos estimados` : ''}</p>
            <div className="small">{preview.sum.matchedClubs.map((c) => `${c.name} (${c.n}, nivel ${c.level})`).join(' · ')}</div>
            {preview.sum.unmatched.length > 0 && <p className="small warn">Sin reconocer: {preview.sum.unmatched.slice(0, 12).map((c) => `${c.club} (${c.n})`).join(', ')}{preview.sum.unmatched.length > 12 ? '…' : ''}</p>}
            <div className="row">
              <button onClick={async () => {
                setBusy(true);
                await call('importApply', { text: preview.text });
                notifyChange();
                setPreview(null);
                setBusy(false);
                setMsg('Plantillas reales cargadas. Revisa tu táctica: el entrenador ya ha preparado el once.');
                refresh();
              }}>Importar</button>
              <button className="sec" onClick={() => setPreview(null)}>Cancelar</button>
            </div>
            <p className="small muted">Consejo: importa al empezar la temporada. Si ya habías jugado, las estadísticas de los jugadores inventados se quedan en el historial.</p>
          </div>
        )}
      </section>
      <section>
        <h3>Pasarla a otro sitio</h3>
        <p className="small muted">La partida vive en este navegador, no en GitHub: la web de GitHub solo sirve la app y no puede recibir archivos. Para llevarla al ordenador (o tener una copia fuera del móvil), exporta el archivo y ábrelo allí.{status.lastExport ? ` Última copia: ${new Date(status.lastExport).toLocaleDateString('es-ES')}.` : ''}</p>
        <div className="row">
          <button onClick={async () => {
            try {
              const r = await call<{ bytes: Uint8Array; name: string }>('exportSave', {});
              setMsg(await shareOrDownload(r.bytes, r.name));
            } catch (e) { setMsg((e as Error).message); }
          }}>Exportar o compartir</button>
          <ImportSaveButton onDone={refresh} />
        </div>
      </section>
      <section className="card danger">
        <h3>Empezar de cero</h3>
        <button className="dangerBtn" onClick={async () => {
          if (!confirm('¿Borrar la partida actual? Exporta antes una copia si quieres conservarla.')) return;
          clearLive();
          await call('wipe', {});
          notifyChange();
          refresh();
        }}>Borrar partida</button>
      </section>
      <Toast text={msg} />
    </div>
  );
}

async function shareOrDownload(bytes: Uint8Array, name: string): Promise<string> {
  const file = new File([bytes as unknown as BlobPart], name, { type: 'application/octet-stream' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: name });
      return 'Copia compartida.';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'Cancelado.';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  return 'Copia descargada: está en Descargas.';
}

type Storage = { mode: 'opfs' | 'idb'; saved: number; error: string | null; persisted: boolean; usage: number | null; quota: number | null };
function SaveCard({ sizeBytes }: { sizeBytes: number }) {
  const { data } = useData<Storage>('storage', {}, []);
  if (!data) return null;
  const bad = !!data.error;
  return (
    <section className={`savecard ${bad ? 'warnb' : ''}`}>
      <Icon n={bad ? 'save' : 'check'} size={30} />
      <div>
        <b>{bad ? 'No se está pudiendo guardar' : 'Guardada en este dispositivo'}</b>
        <div className="small muted">{bad ? data.error : <>Se guarda sola a cada paso, también a mitad de partido. Ocupa {(sizeBytes / 1e6).toFixed(1)} MB.{data.persisted ? '' : ' Instala la app para que el móvil no la borre si se queda sin espacio.'}</>}</div>
      </div>
    </section>
  );
}

type SlotV = { id: string; name: string; at: number; auto: boolean; size: number };
function SlotsBox({ onDone, onlyLoad }: { onDone: () => void; onlyLoad?: boolean }) {
  const [list, setList] = useState<SlotV[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { call<SlotV[]>('slots').then(setList).catch(() => setList([])); }, []);
  if (!list || (onlyLoad && !list.length)) return null;
  return (
    <section>
      <h3>Copias en este dispositivo</h3>
      {!onlyLoad && <p className="small muted">Guarda un punto al que volver. Después de cada partido se hace una sola (quedan las 3 últimas).</p>}
      {!onlyLoad && <button disabled={busy} onClick={async () => {
        setBusy(true);
        try { setList(await call<SlotV[]>('saveSlot', {})); setMsg('Copia guardada.'); } catch (e) { setMsg((e as Error).message); }
        setBusy(false);
      }}>{busy ? 'Guardando…' : 'Guardar copia ahora'}</button>}
      <ul className="slotlist">
        {list.map((s) => (
          <li key={s.id}>
            <span>{s.name}<small>{new Date(s.at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{s.auto ? ' · automática' : ''} · {(s.size / 1e6).toFixed(1)} MB</small></span>
            <button className="sec small-btn" onClick={async () => {
              if (!onlyLoad && !confirm('¿Volver a esta copia? Lo que hayas jugado después se pierde.')) return;
              try { await call('loadSlot', { id: s.id }); clearLive(); notifyChange(); onDone(); setMsg('Partida cargada.'); } catch (e) { setMsg((e as Error).message); }
            }}>Cargar</button>
            {!onlyLoad && <button className="xbtn" aria-label="Borrar copia" onClick={async () => { if (confirm('¿Borrar esta copia?')) setList(await call<SlotV[]>('deleteSlot', { id: s.id })); }}>✕</button>}
          </li>
        ))}
      </ul>
      <Toast text={msg} />
    </section>
  );
}

/** Más ligas y jugadores reales, también en la partida que ya tienes. */
function ExtraCard({ onMsg, refresh }: { onMsg: (m: string) => void; refresh: () => void }) {
  const { data, reload } = useData<{ clubs: number; players: number; third: number; done: string | null } | null>('extraInfo', {}, []);
  const [busy, setBusy] = useState(false);
  const add = async (text?: string) => {
    setBusy(true);
    try {
      const r = await call<{ leagues: string[]; clubs: number; players: number; third: number; free: number }>('addExtra', { text });
      notifyChange();
      refresh();
      reload();
      onMsg(r.players + r.third + r.free ? `Añadidos ${(r.players + r.third + r.free).toLocaleString('es-ES')} jugadores de ${r.clubs} clubes${r.leagues.length ? `. Ligas nuevas: ${r.leagues.join(', ')}` : ''}${r.third ? `. ${r.third} son de Primera Federación` : ''}${r.free ? `. ${r.free} están sin equipo (Mercado › Buscar › Agentes libres)` : ''}.` : 'Tu partida ya tenía todo lo de este archivo.');
    } catch (e) { onMsg((e as Error).message); }
    setBusy(false);
  };
  return (
    <section>
      <h3>Más ligas y jugadores</h3>
      <p className="small muted">Añade a esta partida Portugal, Championship, Turquía, la MLS, los clubes que juegan en Europa, las figuras del resto del mundo, conocidos sin equipo y los jugadores de Primera Federación. Tu equipo y lo que ya has jugado no cambian.</p>
      {data?.done && <p className="small good">Ya está en esta partida.{data.clubs ? '' : ' De momento, solo Primera Federación.'}</p>}
      <div className="row">
        <label className="filebtn">
          {busy ? 'Añadiendo…' : data ? 'Añadir otro archivo' : 'Elegir archivo de más ligas'}
          <input type="file" accept=".json,application/json" hidden disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) await add(await f.text()); }} />
        </label>
        {data && !data.done && <button disabled={busy} onClick={() => add()}>Añadir a esta partida</button>}
      </div>
    </section>
  );
}
function Help() {
  return (
    <section className="help small">
      <p className="muted">Versión {APP_VERSION}</p>
      <h3>Cómo se juega</h3>
      <p><b>Inicio › Continuar</b> avanza el calendario hasta tu siguiente partido. Ese día eliges <b>Jugar en directo</b> o <b>Simular</b>.</p>
      <p><b>El campo</b>: muñecos en 3D con el dorsal en la espalda, o chapas vistas desde arriba (se cambia en el engranaje del partido). El aro amarillo marca quién lleva el balón. Línea blanca: el pase y adónde va; amarilla: un tiro; flecha discontinua: un desmarque. Si un pase va a alguien adelantado, se marca la línea del fuera de juego. En el engranaje eliges qué ayudas quieres ver.</p>
      <p><b>Cámaras</b>: el botón de abajo a la derecha del campo. En «Libre», arrastra para girar y pellizca para acercar; con un toque se pausa igual. Si los jugadores te parecen pequeños, en el engranaje puedes ponerlos grandes.</p>
      <p><b>Lluvia y nieve</b>: dependen del mes y de la ciudad, y salen en Inicio antes del partido. Con agua se controla peor; con lluvia fuerte o nieve, el pase en corto falla, se corre menos y se cansan antes, así que conviene jugar más en largo.</p>
      <p><b>Directo</b>: ves las jugadas que importan, desde el robo o el saque hasta que se resuelven, y entre una y otra lees lo que ha pasado. A x1 dura unos 5 minutos (en el engranaje: 3, 5, 8, 12 o el partido entero). x2 enseña lo mismo, más rápido. Debajo del campo quedan las repeticiones de los goles y de las ocasiones claras. Toca el campo para pausar. Si sales a medias, se guarda y puedes retomarlo.</p>
      <p><b>Equipo</b> (durante el partido): cambia el dibujo, mueve jugadores, ajusta su rol y haz sustituciones. Toca a uno y luego adónde va, o arrástralo. Nada se aplica hasta que pulsas el botón de abajo. La pastilla de la izquierda es la nota de hoy, y arriba tienes lo que haría tu entrenador.</p>
      <p><b>Cambios</b>: solo se hacen con el juego parado. Si pides uno con el balón en juego, sale un aviso arriba y entra en la siguiente parada; tócalo para anularlo.</p>
      <p><b>El rival</b>: en la pestaña Rival ves su dibujo, sus notas y lo que ha tocado. Tu entrenador responde a sus cambios. Tú decides cuánto hace él: Todo, solo los cambios de jugadores (y te aconseja la táctica encima del campo) o Nada.</p>
      <p><b>Planes rápidos</b>: el botón Plan del partido cambia de golpe a Ataque, Todo al ataque, Contragolpe, Defensivo, Autobús, Posesión, Presión total, Por las bandas, Por dentro, Balón largo o Dormir el partido. «Mi plan» vuelve a lo que preparaste. En Táctica eliges además la <b>forma con balón y sin él</b>: en amarillo, los que se mueven de su sitio.</p>
      <p><b>Regates y paredes</b>: cuando alguien se va de su par, sale el nombre del regate encima de su chapa. Los más difíciles (bicicleta, ruleta) solo los intentan los de tres o cuatro filigranas o más. Con la barra Regate decides cuánto se encara.</p>
      <p><b>Marcaje al hombre y dos contra uno</b>: los decide tu entrenador. El primero, si el rival tiene a uno muy por encima del resto; el segundo, si alguien se va una y otra vez de su par. Se avisa durante el partido, y en Táctica › Defensa puedes apagarlos. Un hilo amarillo une al marcador con su hombre.</p>
      <p><b>Pierna y efecto</b>: con la buena se tira y se centra mejor. Un zurdo por la derecha se mete hacia dentro y busca el palo largo con rosca; un diestro por la derecha centra mejor. En Balón parado hay lanzadores para cada lado.</p>
      <p><b>Táctica</b>: arrastra a los jugadores para cambiarlos de sitio. Al tocar a uno, cada zona del campo muestra su media allí con el rol en el que más rinde. No es lo mismo un lateral defensivo (puede cerrar de central) que uno ofensivo (casi extremo): cada rol tiene su media y cambia cómo se mueve en el partido. Un <b>+</b> o un ▲ señala el rol que le va especialmente bien: ahí rinde hasta 4 puntos por encima de su media. Su precio sale siempre de la media.</p>
      <p><b>Preparar el partido</b>: en Inicio o en Táctica, pulsa <b>Plan del entrenador</b>. Estudia al rival, te dice por dónde hacerle daño y ajusta dibujo, once e instrucciones; luego puedes retocarlo. Cuanta más táctica tiene tu entrenador, más cosas ve y mejor las mide (los rivales hacen lo mismo contigo). El recuadro <b>Encaje</b> te dice en todo momento cómo le va tu táctica a ese rival y por qué, y cambia al mover las barras. Ninguna orden es buena siempre: depende de a quién tengas delante.</p>
      <p><b>Tácticas guardadas</b>: en Táctica, «Guardar esta táctica». Durante el partido están en el botón Plan, junto a <b>Quién sube y quién baja</b>.</p>
      <p><b>Rasgos</b>: toca «Qué hacen» en la ficha para ver el efecto de cada uno. Los que llevan «+» valen casi el doble.</p>
      <p><b>Cansancio</b>: se acumula con los minutos y baja con el descanso. Por encima de «Cargado» se rinde menos y hay más lesiones, así que toca rotar. En automático entrena fuerte quien no juega y suave quien juega mucho. En Club › Entrenamiento ves cómo está cada uno y eliges el trabajo de la semana.</p>
      <p><b>Progresar</b>: los jóvenes crecen con los minutos, y a cualquiera le sube o le baja la media según rinda. Puedes ponerle a cada uno un plan propio (velocidad, tiro, un puesto nuevo…) desde su ficha. En Plantilla, ▲ marca lo que ha subido este año. Los <b>estilos de juego</b> también se aprenden: haciendo mucho lo suyo en los partidos o entrenándolo.</p>
      <p><b>Cantera</b>: en Club › Cantera. Llegan juveniles cada verano; súbelos al primer equipo cuando quieras, o cédelos para que jueguen. Cada cinco semanas hay un torneo de fútbol 7 donde crecen, y en Fichar puedes traer chavales de otros equipos.</p>
      <p><b>Ojeadores</b>: en Club › Cantera › Ojeadores mandas a uno a la región que quieras, a por un puesto o un estilo concretos. Vuelve a las pocas semanas con un informe; si no fichas a nadie, caduca a los dos meses.</p>
      <p><b>El estadio</b>: en la portada de Club, toca cada icono para ampliarlo o mejorar la tienda, los bares, los accesos, la ciudad deportiva, la cantera o los ojeadores. Gíralo con el dedo y acércalo con dos.</p>
      <p><b>Economía</b>: taquilla, televisión y patrocinio entran en caja, y de ahí salen sueldos, fichajes y obras. El precio de la entrada se ajusta solo en cada partido (o lo pones tú). Puedes ampliar el estadio y mejorar las instalaciones.</p>
      <p><b>Acaban contrato</b>: desde el 1 de enero puedes firmar gratis para julio a quien acabe contrato (Mercado › Buscar › Acaban contrato). Ojo: también pueden llevarse a los tuyos. Los que tienen 💲 están en venta y salen más baratos.</p>
      <p><b>Seguimiento</b>: con la estrella ☆ de su ficha sigues a un jugador y te avisamos de lo que le pase.</p>
      <p><b>¿Real o inventado?</b> Los jugadores con cara dibujada los ha creado el juego (cantera, juveniles, relleno). Los que no llevan cara vienen de tu archivo de plantillas; en el 3D, el aspecto de todos es inventado.</p>
      <p><b>Negociar</b>: escribe la cantidad que quieras. Si te acercas, bajan lo que piden; si te pasas ofreciendo poco, se cansan y rompen. Con las ofertas por los tuyos puedes pedir más.</p>
      <p><b>Mercado</b>: en <b>Recomendados</b> puedes elegir puesto y estilo de juego; si no, salen los puestos que peor tienes cubiertos y a quién podrías traer. Se abre en verano (hasta el 1 de septiembre) y en enero. Las ofertas por tus jugadores llegan a Mercado › Ofertas. En España, como mucho 3 extracomunitarios en el once. Desde la ficha de un jugador también puedes <b>cederlo</b> hasta final de temporada (elige un club donde juegue: así crece) o <b>pedir cedido</b> a un joven o suplente de otro equipo.</p>
      <p><b>Europa</b>: Champions, Europa League y Conference con el formato actual (36 equipos en una sola liga, play-off y eliminatorias a ida y vuelta). Te clasificas por tu puesto en liga, por ganar la Copa o por ganar un título europeo. Está en Competición › Europa.</p>
      <p><b>Copas</b>: se cobra por cada ronda de Copa que pasas. Los dos primeros de la liga y los dos finalistas de Copa juegan la Supercopa de España en enero. Quien gana la Champions juega en diciembre la <b>Intercontinental</b>, y cada cuatro años (2029, 2033…) hay <b>Mundial de Clubes</b> con 32 equipos en junio. Está en Competición › Copas.</p>
      <p><b>Más ligas y jugadores</b>: en Club › Partida y datos puedes añadir a tu partida el archivo adicional, con Portugal, Championship, Turquía, la MLS, los demás clubes europeos, las figuras de otros países, conocidos que están sin equipo y los jugadores de Primera Federación. Tu equipo y lo ya jugado no cambian.</p>
      <p><b>Selecciones</b>: en los parones (septiembre-octubre, noviembre y marzo) no hay liga y los internacionales se van; vuelven más cansados. En junio hay torneo: un año Eurocopa y Copa América, dos años después el Mundial. Todo está en Competición › Selecciones, y lo de cada jugador, en su ficha › Partidos.</p>
      <p><b>Histórico</b>: en Club, con los títulos, los máximos goleadores, los récords y cada temporada.</p>
      <p><b>Dorsales</b>: se cambian en la ficha de cada jugador. Cada verano se reparten solos los que han quedado libres (se apaga en Plantilla).</p>
      <p><b>Botón de volver</b>: cierra lo último que has abierto. Desde Inicio, sale del juego.</p>
      <p><b>Temporada</b>: en la partida ficticia, LaLiga (38 jornadas), Segunda (42 + play-off), Primera Federación (dos grupos) y Copa del Rey; bajan 3 de Primera, 4 de Segunda y 5 de cada grupo. En la partida real se juega el país que elijas (1.ª, 2.ª si está en los datos y su copa) con ascensos y descensos parecidos a los reales; el resto de ligas del mundo se simulan en rápido y sus jugadores se pueden fichar.</p>
        <p><b>Altura y juego aéreo</b>: los duelos por arriba los decide sobre todo el alcance (altura + salto) y luego el cabezazo y la fuerza. Si tienes un delantero alto y bueno de cabeza, tu entrenador pedirá más centros y los extremos le buscarán.</p>
        <p><b>Entrenador</b>: el de tu club (el real, si juegas con plantillas reales). Prepara la previa, aconseja en directo y, si quieres, hace los cambios. En Club › Entrenador puedes fichar a otro: los libres no cuestan indemnización.</p>
    </section>
  );
}
