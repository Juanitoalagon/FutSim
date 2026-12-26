/** Selecciones, copas, histórico del club y dorsales. */
import { type ReactNode, useState } from 'react';
import { call } from '../db/client';
import type { FixtureView } from '../core/queries';
import { useBack } from './back';
import { Loading, Modal, Ovr, PosTag, Rating, Shirt, Table, Tabs, money, notifyChange, posEs, seasonLabel, useData, useSticky, type Nav } from './kit';

const TAG: Record<string, string> = { GB: 'gbeng', XS: 'gbsct', XW: 'gbwls' };
/** Bandera de un país. */
export const flag = (c: string) => (TAG[c] ? String.fromCodePoint(0x1f3f4, ...[...TAG[c]!].map((x) => 0xe0000 + x.charCodeAt(0)), 0xe007f) : c === 'XN' ? '🇬🇧' : /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0))) : '');

/* ================= selecciones ================= */
type NV = ReturnType<typeof import('../core/queries').nationsView>;
type NG = NonNullable<NV['last']>['games'][number];
function Game({ g, onNation }: { g: NG & { comp?: string }; onNation: (c: string) => void }) {
  const [open, setOpen] = useState(false);
  const done = g.hg !== null;
  return (
    <div className={`ng ${done && g.goals.length ? 'tap' : ''}`} onClick={() => done && g.goals.length && setOpen(!open)}>
      <span className="l" onClick={(e) => { e.stopPropagation(); onNation(g.h); }}>{g.hn} <i>{flag(g.h)}</i></span>
      <b>{done ? `${g.hg}-${g.ag}` : g.date.replace(/ \d{4}$/, '')}{g.hp !== null ? <small> ({g.hp}-{g.ap})</small> : null}</b>
      <span onClick={(e) => { e.stopPropagation(); onNation(g.a); }}><i>{flag(g.a)}</i> {g.an}</span>
      {open && <small className="gl muted">{g.goals.map((x, i) => <span key={i}>{x[2] || 'Gol'} {x[3]}′ ({x[0] === g.h ? g.hn : g.an})</span>)}</small>}
    </div>
  );
}
export function NationsScreen({ nav }: { nav: Nav }) {
  const [comp, setComp] = useSticky<string | null>('ncomp', null);
  const [view, setView] = useSticky<'now' | 'groups' | 'top' | 'mine' | 'hist'>('nview', 'now');
  const [code, setCode] = useState<string | null>(null);
  useBack(code !== null, () => setCode(null));
  const { data, error } = useData<NV>('nations', { comp, code }, [comp, code]);
  if (!data) return <Loading error={error} />;
  if (code && data.nation) return <NationView n={data.nation} onBack={() => setCode(null)} onNation={setCode} nav={nav} />;
  const c = data.cur;
  return (
    <>
      <Tabs value={view} onChange={setView} small options={[['now', 'Partidos'], ['groups', 'Grupos'], ['top', 'Goleadores'], ['mine', 'Los míos'], ['hist', 'Campeones']]} />
      {view !== 'mine' && view !== 'hist' && data.comps.length > 0 && (
        <select value={c?.id ?? ''} onChange={(e) => setComp(e.target.value)} aria-label="Competición de selecciones">
          {data.comps.map((x) => <option key={x.id} value={x.id}>{x.name}{x.left ? '' : ' · terminada'}</option>)}
        </select>
      )}
      {view === 'now' && c && (
        <>
          <p className="small muted">{c.name}, del {c.from} al {c.to}. Toca un país para ver su convocatoria.</p>
          {[...data.ko].reverse().map((r) => <section key={r.name}><h3>{r.name}</h3>{r.games.map((g) => <Game key={g.id} g={g} onNation={setCode} />)}</section>)}
          {data.next && !data.ko.some((r) => r.games.some((g) => g.hg === null)) && <section><h3>Próximos · {data.next.date}</h3>{data.next.games.map((g) => <Game key={g.id} g={g} onNation={setCode} />)}</section>}
          {data.last && !data.ko.some((r) => r.games.some((g) => g.id === data.last!.games[0]?.id)) && <section><h3>Últimos · {data.last.date}</h3>{data.last.games.map((g) => <Game key={g.id} g={g} onNation={setCode} />)}</section>}
        </>
      )}
      {view === 'groups' && (data.groups.length ? data.groups.map((g) => (
        <section key={g.name}>
          <h3>{/^[A-Z]\d?$/.test(g.name) ? `Grupo ${g.name}` : g.name}</h3>
          <table className="minitbl nt">
            <thead><tr><th>#</th><th>País</th><th>PJ</th><th>GF</th><th>GC</th><th>Pts</th></tr></thead>
            <tbody>{g.rows.map((r, i) => <tr key={r.code} onClick={() => setCode(r.code)}><td>{i + 1}</td><td>{flag(r.code)} {r.name}</td><td>{r.pj}</td><td>{r.gf}</td><td>{r.gc}</td><td><b>{r.pts}</b></td></tr>)}</tbody>
          </table>
        </section>
      )) : <p className="muted">Los amistosos no tienen grupos.</p>)}
      {view === 'top' && (data.scorers.length ? (
        <section><Table id="nscor" rows={data.scorers} rowKey={(r) => r.id} onRow={(r) => nav.player(r.id)} highlight={(r) => r.me} cols={[
          { key: 'n', label: 'Jugador', left: true, value: (r) => r.short, render: (r) => <span>{r.short} <small className="muted">{r.nat}</small></span> },
          { key: 'gp', label: 'PJ', value: (r) => r.gp }, { key: 'g', label: 'Goles', value: (r) => r.goals }, { key: 'a', label: 'Asist.', value: (r) => r.assists },
        ]} /></section>
      ) : <p className="muted">Todavía no hay goles.</p>)}
      {view === 'mine' && (data.mine.length ? (
        <section>
          <h3>Tus internacionales</h3>
          <Table id="nmine" rows={data.mine} rowKey={(r) => r.id} onRow={(r) => nav.player(r.id)} cols={[
            { key: 'n', label: 'Jugador', left: true, value: (r) => r.short, render: (r) => <span>{flag(r.nationality)} {r.short}{r.called ? '' : <small className="muted"> no va ahora</small>}</span> },
            { key: 'sgp', label: 'Este año', value: (r) => r.sgp, render: (r) => `${r.sgp}${r.sg ? ` (${r.sg} g)` : ''}` }, { key: 'gp', label: 'PJ', value: (r) => r.gp }, { key: 'g', label: 'Goles', value: (r) => r.goals }, { key: 'a', label: 'Asist.', value: (r) => r.assists }, { key: 'cs', label: 'P. a 0', value: (r) => r.cs },
          ]} />
          <p className="small muted">Se cuenta lo jugado desde que empezó tu partida. Vuelven más cansados y alguno puede volver lesionado.</p>
        </section>
      ) : <p className="muted">Ninguno de los tuyos va con su selección.</p>)}
      {view === 'hist' && (data.champs.length ? <section><ul className="plain">{data.champs.map((x) => <li key={`${x.comp}${x.season}`}><b>{x.who}</b> <span className="muted small">{x.comp} · {x.season + 1}</span></li>)}</ul></section> : <p className="muted">Aún no ha acabado ningún torneo. En junio hay finales.</p>)}
    </>
  );
}
function NationView({ n, onBack, onNation, nav }: { n: NonNullable<NV['nation']>; onBack: () => void; onNation: (c: string) => void; nav: Nav }) {
  return (
    <>
      <button className="sec small-btn" onClick={onBack}>‹ Selecciones</button>
      <div className="club-head"><span className="bigflag">{flag(n.code)}</span><div><h1>{n.name}</h1><div className="muted small">Nivel {n.level} · {n.rank}ª del mundo</div></div></div>
      <section>
        <h3>Convocables ahora</h3>
        {n.squad.length ? <Table id="nsq" rows={n.squad} rowKey={(r) => r.id} onRow={(r) => nav.player(r.id)} highlight={(r) => r.me} cols={[
          { key: 'p', label: 'Pos', left: true, value: (r) => posEs(r.pos), render: (r) => <PosTag p={r.pos} /> }, { key: 'n', label: 'Jugador', left: true, value: (r) => r.short, render: (r) => <span>{r.short} <small className="muted">{r.club}</small></span> },
          { key: 'o', label: 'Media', value: (r) => r.ovr, render: (r) => <Ovr v={r.ovr} /> }, { key: 'gp', label: 'PJ', value: (r) => r.gp }, { key: 'g', label: 'Goles', value: (r) => r.g },
        ]} /> : <p className="muted small">Sus jugadores no están en las ligas del juego: se usa el nivel del país.</p>}
      </section>
      {n.games.length > 0 && <section><h3>Esta temporada</h3>{n.games.map((g) => <Game key={g.id} g={g} onNation={onNation} />)}</section>}
    </>
  );
}

/* ================= copas ================= */
type Cups = ReturnType<typeof import('../core/queries').cupsView>;
type Rounds = { name: string; games: FixtureView[] }[];
export function CupsScreen({ nav, list }: { nav: Nav; list: (games: FixtureView[]) => ReactNode }) {
  const [comp, setComp] = useSticky<number>('cupcomp', 3);
  const { data, error } = useData<Cups>('cups', {}, []);
  const cur = data?.comps.some((c) => c.id === comp) ? comp : 3;
  const { data: rounds } = useData<Rounds>('cup', { comp: cur }, [cur]);
  if (!data || !rounds) return <Loading error={error} />;
  const c = data.comps.find((x) => x.id === cur);
  const own = data.comps.filter((x) => x.id < 300), out = data.comps.filter((x) => x.id >= 300);
  return (
    <div>
      <Tabs value={cur >= 300 ? 'x' : String(cur)} onChange={(v) => setComp(v === 'x' ? out[0]!.id : Number(v))} small options={[...own.map((x) => [String(x.id), x.name] as [string, string]), ...(out.length ? [['x', 'De fuera'] as [string, string]] : [])]} />
      {cur >= 300 && <select value={cur} onChange={(e) => setComp(Number(e.target.value))}>{out.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}
      {c?.champ && <p><b>🏆 {c.champ}</b></p>}
      {cur === 3 && data.cup && <section className="hero"><b>{data.cup}</b></section>}
      {cur === 13 && data.groups.map((g) => (
        <section key={g.name}>
          <h3>{g.name}</h3>
          <table className="minitbl nt">
            <thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>GF</th><th>GC</th><th>Pts</th></tr></thead>
            <tbody>{g.rows.map((r, i) => <tr key={r.id} onClick={() => nav.club(r.id)}><td>{i + 1}</td><td>{r.name}</td><td>{r.pj}</td><td>{r.gf}</td><td>{r.gc}</td><td><b>{r.pts}</b></td></tr>)}</tbody>
          </table>
        </section>
      ))}
      {[...rounds].reverse().map((r) => <section key={r.name}><h3>{r.name}</h3>{list(r.games)}</section>)}
      {cur === 13 && <p className="small muted">32 equipos, cada cuatro años. Van los campeones de Europa de los últimos cuatro años, los mejores de la Champions (dos por país como mucho) y los mejores de cada continente.</p>}
      {cur === 14 && <p className="small muted">El campeón de Europa espera en la final, en diciembre. Los de los otros continentes se juegan antes el puesto.</p>}
      {cur === 3 && (
        <section>
          <h3>Lo que se cobra</h3>
          <table className="mini"><tbody>{data.prizes.map((p) => <tr key={p.name}><td>{p.name}</td><td style={{ width: '7em' }}><b>{money(p.v)}</b></td></tr>)}</tbody></table>
          <p className="small muted">A partido único; juega en casa el de menor categoría. Si hay empate, prórroga y penaltis. Final en {data.final}. El campeón y el finalista van a la Supercopa.</p>
        </section>
      )}
      {cur === 8 && <p className="small muted">{own.some((x) => x.id === 8) && rounds[0]?.name === 'Semifinal' ? 'La juegan en enero, a cuatro, los dos primeros de la liga y los dos finalistas de Copa del año anterior. Solo ir da 1,5 M€; ganarla, 1 M€ más.' : 'La juegan el campeón de liga y el de Copa del año anterior.'}</p>}
      {cur === 9 && <p className="small muted">El campeón de la Champions contra el de la Europa League, en agosto.</p>}
      {cur === 3 && !data.comps.some((x) => x.id === 13) && <p className="small muted">Próximo Mundial de Clubes: junio de {data.cwcNext}.</p>}
      {data.super && cur === 3 && <p className="small muted">{data.super}</p>}
      {c?.last && <p className="small muted">El año pasado ganó: {c.last}.</p>}
    </div>
  );
}

/* ================= histórico del club ================= */
type CH = ReturnType<typeof import('../core/queries').clubHistory>;
const STATS = [['gp', 'Partidos'], ['g', 'Goles'], ['a', 'Asistencias'], ['ga', 'Gol + asist.'], ['cs', 'Porterías a 0'], ['r', 'Nota media'], ['mins', 'Minutos'], ['yc', 'Amarillas'], ['rc', 'Rojas']] as const;
const KIND: Record<string, string> = { mvp: 'Mejor jugador', goles: 'Máximo goleador', asist: 'Máximo asistente', portero: 'Mejor portero', joven: 'Mejor joven' };
export function HistoryScreen({ nav, id }: { nav: Nav; id?: number }) {
  const { data, error } = useData<CH>('clubHistory', { id }, [id]);
  const [view, setView] = useSticky<'sum' | 'play' | 'rec' | 'seas'>('histView', 'sum');
  const [stat, setStat] = useSticky<(typeof STATS)[number][0]>('histStat', 'g');
  const [all, setAll] = useState(false);
  if (!data) return <Loading error={error} />;
  type P = CH['players'][number];
  const val = (p: P) => (stat === 'ga' ? p.g + p.a : p[stat]);
  const list = data.players.filter((p) => val(p) > 0 && (stat !== 'cs' || p.pos === 'GK') && (stat !== 'r' || p.gp >= 10)).sort((a, b) => val(b) - val(a) || a.gp - b.gp);
  const best = (f: (p: P) => number, ok: (p: P) => boolean = () => true) => [...data.players].filter((p) => ok(p) && f(p) > 0).sort((a, b) => f(b) - f(a))[0];
  const tops: [string, P | undefined, (p: P) => string][] = [['Máximo goleador', best((p) => p.g), (p) => `${p.g}`], ['Máximo asistente', best((p) => p.a), (p) => `${p.a}`], ['Más partidos', best((p) => p.gp), (p) => `${p.gp}`], ['Más porterías a 0', best((p) => p.cs, (p) => p.pos === 'GK'), (p) => `${p.cs}`]];
  const t = data.tot;
  return (
    <div>
      <Tabs value={view} onChange={setView} small options={[['sum', 'Resumen'], ['play', 'Jugadores'], ['rec', 'Récords'], ['seas', 'Temporadas']]} />
      {view === 'sum' && (
        <>
          <section>
            <h3>Títulos</h3>
            {data.titles.length ? <div className="trophies">{data.titles.map((x) => <div key={x.name}><b>{x.seasons.length}</b><span>{x.name}<small className="muted">{x.seasons.map(seasonLabel).join(', ')}</small></span></div>)}</div> : <p className="muted small">La vitrina está vacía. De momento.</p>}
          </section>
          <section>
            <h3>Los mejores con esta camiseta</h3>
            {tops.some((x) => x[1]) ? <div className="tops">{tops.map(([l, p, v]) => p && <button key={l} onClick={() => nav.player(p.id)}><b>{v(p)}</b><span>{p.short}<small className="muted">{l}{p.here ? '' : ' · ya no está'}</small></span></button>)}</div> : <p className="muted small">Aún no se ha jugado ningún partido.</p>}
          </section>
          {t.gp > 0 && (
            <section>
              <h3>Partidos oficiales</h3>
              <div className="pyear"><div><b>{t.gp}</b><small>jugados</small></div><div><b>{t.w}</b><small>ganados</small></div><div><b>{t.d}</b><small>empatados</small></div><div><b>{t.l}</b><small>perdidos</small></div></div>
              <p className="small muted">{t.gf} goles a favor y {t.gc} en contra, {t.cs} porterías a cero. Se cuenta desde {seasonLabel(data.since)}.</p>
            </section>
          )}
          {data.awards.length > 0 && <section><h3>Premios de tus jugadores</h3><ul className="plain">{data.awards.slice(0, 20).map((a) => <li key={`${a.season}${a.comp_id}${a.kind}`} className="tap" onClick={() => nav.player(a.player_id)}><b>{a.short}</b> <span className="muted small">{KIND[a.kind] ?? a.kind} · {a.comp} · {seasonLabel(a.season)}</span></li>)}</ul></section>}
        </>
      )}
      {view === 'play' && (
        <section>
          <select value={stat} onChange={(e) => { setStat(e.target.value as typeof stat); setAll(false); }} aria-label="Estadística">{STATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {list.length === 0 && <p className="muted small">{stat === 'r' ? 'Hacen falta al menos 10 partidos.' : 'Todavía nadie.'}</p>}
          <ol className="ranks">
            {list.slice(0, all ? 100 : 15).map((p, i) => (
              <li key={p.id} className={p.here ? '' : 'gone'} onClick={() => nav.player(p.id)}>
                <i>{i + 1}</i><span>{p.short}<small className="muted">{posEs(p.pos)} · {p.from === p.to ? seasonLabel(p.from) : `${p.from} a ${p.to + 1}`} · {p.gp} partidos{p.here ? '' : ' · ya no está'}</small></span>
                {stat === 'r' ? <Rating v={p.r} /> : <b>{val(p).toLocaleString('es-ES')}</b>}
              </li>
            ))}
          </ol>
          {list.length > 15 && <button className="sec" onClick={() => setAll(!all)}>{all ? 'Ver menos' : 'Ver más'}</button>}
        </section>
      )}
      {view === 'rec' && (data.records.length ? <section><ul className="recl">{data.records.map((r) => <li key={r.k} className={r.pid ? 'tap' : ''} onClick={() => r.pid && nav.player(r.pid)}><span>{r.k}<small className="muted">{r.who}, {r.when}</small></span><b>{r.v}</b></li>)}</ul></section> : <p className="muted">Los récords salen en cuanto juegues.</p>)}
      {view === 'seas' && data.seasons.map((s) => (
        <section key={s.season} className="seas">
          <h3>{seasonLabel(s.season)}{s.now ? <small className="muted"> en curso</small> : null}</h3>
          <div className="srow"><b>{s.pos ? `${s.pos}º` : '—'}</b><span>{s.comp}<small className="muted">{s.pts ?? 0} puntos · {s.w} G, {s.d} E, {s.l} P · {s.gf}-{s.gc}</small></span></div>
          {(s.cup || s.euro || s.top) && <p className="small">{[s.cup && `Copa: ${s.cup.toLowerCase()}`, s.euro, s.top && `Goleador: ${s.top}`].filter(Boolean).join(' · ')}</p>}
        </section>
      ))}
    </div>
  );
}

/* ================= dorsales ================= */
type SB = { taken: { n: number; id: number; short: string }[]; auto: boolean };
export function ShirtPicker({ pid, name, now, onDone, onClose }: { pid: number; name: string; now: number | null; onDone: (m: string, ok: boolean) => void; onClose: () => void }) {
  const { data, error } = useData<SB>('shirts', {}, []);
  const [pick, setPick] = useState<number | null>(null);
  if (!data) return <Loading error={error} />;
  const who = new Map(data.taken.map((t) => [t.n, t]));
  const o = pick ? who.get(pick) : undefined;
  return (
    <Modal onClose={onClose} title={`Dorsal de ${name}`}>
      <p className="small muted">Ahora lleva el {now ?? '—'}. Los apagados los lleva un compañero: si eliges uno, se los cambian.</p>
      <div className="nums">{Array.from({ length: 99 }, (_, i) => i + 1).map((n) => { const w = who.get(n); return <button key={n} className={`${w && w.id !== pid ? 'used' : ''} ${(pick ?? now) === n ? 'on' : ''}`} aria-label={`${n}${w ? `, ${w.short}` : ''}`} onClick={() => setPick(n)}>{n}</button>; })}</div>
      <button disabled={!pick || pick === now} onClick={async () => { const r = await call<{ ok: boolean; msg: string }>('setShirt', { pid, n: pick }); notifyChange(); onDone(r.msg, r.ok); }}>{!pick || pick === now ? 'Elige un número' : o ? `Ponerle el ${pick} y el ${now ?? 'suyo'} a ${o.short}` : `Ponerle el ${pick}`}</button>
    </Modal>
  );
}
/** En la plantilla: repartir los números libres. */
export function ShirtTools({ onMsg }: { onMsg: (m: string) => void }) {
  const { data } = useData<SB>('shirts', {}, []);
  if (!data) return null;
  return (
    <div className="shirtbar small">
      <button className="sec small-btn" onClick={async () => { const l = await call<string[]>('tidyShirts', {}); notifyChange(); onMsg(l.length ? `Cambian: ${l.join('; ')}.` : 'Los dorsales ya están bien repartidos.'); }}>Repartir dorsales libres</button>
      <label><input type="checkbox" checked={data.auto} onChange={async (e) => { await call('setShirtsAuto', { v: e.target.checked }); notifyChange(); }} /> Automático cada verano</label>
    </div>
  );
}
export { Shirt };
