/**
 * Partido en directo: campo en 3D, velocidades, modo resumen que frena en las jugadas clave,
 * repetición de los goles, cambios, táctica en directo y el entrenador.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import { DT, Match, type MatchEvent, type RP , setCalibration } from '../core/engine';
import type { LivePrep } from '../core/game';
import { FORMATION_NAMES, emptySlots, pickLineup, slotPos, type SquadPlayer, type Instructions, roleRating } from '../core/tactics';
import { type CamMode, Renderer, type RPlayer } from './render3d';
import { Bar, Loading, Rating, Shirt, Tabs, f1, notifyChange, posEs, usePersist } from './kit';

type Speed = 1 | 2 | 4 | 8 | 16 | 'R';
const SPEED_LABEL: [Speed, string][] = [[1, 'x1'], [2, 'x2'], [4, 'x4'], [8, 'x8'], [16, 'x16'], ['R', 'Resumen']];

export function LiveScreen({ fixtureId, onDone }: { fixtureId: number; onDone: (saved: boolean) => void }) {
  const [prep, setPrep] = useState<LivePrep | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    call<LivePrep>('prepareLive', { fixtureId }).then(setPrep).catch((e: Error) => setErr(e.message));
  }, [fixtureId]);
  if (!prep) return <Loading error={err} />;
  return <LiveMatch prep={prep} onDone={onDone} />;
}

function LiveMatch({ prep, onDone }: { prep: LivePrep; onDone: (saved: boolean) => void }) {
  const me = prep.userSide;
  const match = useMemo(() => {
    setCalibration(prep.calibration ?? 'ficticio');
    const m = new Match(prep.home, prep.away, prep.fixture.seed, { knockout: prep.knockout, replay: true });
    m.neutral = prep.neutral;
    return m;
  }, [prep]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const rend = useRef<Renderer | null>(null);
  const [speed, setSpeed] = usePersist<Speed>('liveSpeed', 'R');
  const [brake, setBrake] = usePersist<boolean>('liveBrake', true);
  const [cam, setCam] = usePersist<CamMode>('liveCam', 'tv');
  const [labels, setLabels] = usePersist<boolean>('liveLabels', true);
  const [paused, setPaused] = useState(true);
  const [tab, setTab] = useState<'feed' | 'subs' | 'tac' | 'stats' | 'rat'>('feed');
  const [tick, setTick] = useState(0);
  const [banner, setBanner] = useState<MatchEvent | null>(null);
  const [halfShown, setHalfShown] = useState(false);
  const [replay, setReplay] = useState<{ frames: Float32Array[]; i: number; label: string } | null>(null);
  const [goalReplays, setGoalReplays] = useState<{ frames: Float32Array[]; label: string }[]>([]);
  const [subOut, setSubOut] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [delegated, setDelegated] = useState(prep.delegate !== 'none');
  const [advice, setAdvice] = useState<ReturnType<Match['advice']>>([]);
  const [effSpeed, setEffSpeed] = useState(1);
  const st = useRef({ acc: 0, prev: new Float32Array(0), cur: new Float32Array(0), runPh: new Float32Array(40), evIdx: 0, lastAdvice: 0, pendingGoal: -1, eff: 1 });

  // pausa automática al descanso y al final
  useEffect(() => {
    match.teams[me].ai = delegated;
  }, [delegated, match, me]);

  useEffect(() => {
    const c = canvas.current!;
    const r = new Renderer(c, [match.teams[0].kit, match.teams[1].kit]);
    rend.current = r;
    r.mode = cam;
    const ro = new ResizeObserver(() => r.resize());
    ro.observe(c);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match]);
  useEffect(() => {
    if (rend.current) {
      rend.current.mode = cam;
      rend.current.snapCamera();
    }
  }, [cam]);

  const snapshot = () => {
    const n = match.P.length;
    const a = new Float32Array(n * 2 + 3);
    for (const p of match.P) {
      a[p.i * 2] = p.on ? p.x : -99;
      a[p.i * 2 + 1] = p.y;
    }
    a[n * 2] = match.bx;
    a[n * 2 + 1] = match.by;
    a[n * 2 + 2] = match.bz;
    return a;
  };

  // bucle de animación
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const S = st.current;
    S.cur = snapshot();
    S.prev = S.cur;
    const loop = (now: number) => {
      const dtReal = Math.min(0.1, (now - last) / 1000);
      last = now;
      const r = rend.current;
      if (replay) {
        drawReplay(dtReal);
        raf = requestAnimationFrame(loop);
        return;
      }
      if (!paused && !match.finished) {
        // velocidad efectiva: el resumen va rápido y frena en lo importante
        const danger = match.danger;
        let target: number;
        if (speed === 'R') target = danger > 0.55 ? 2 : match.ball === 'dead' && !match.dead?.kind.match(/corner|penalty|freekick/) ? 40 : 26;
        else target = brake && danger > 0.6 ? Math.min(speed, 2) : speed;
        S.eff += (target - S.eff) * Math.min(1, dtReal * (target < S.eff ? 6 : 1.5));
        S.acc += dtReal * S.eff;
        let steps = 0;
        while (S.acc >= DT && steps < 200 && !match.finished) {
          S.prev = S.cur;
          match.step();
          S.cur = snapshot();
          S.acc -= DT;
          steps++;
          handleEvents();
          if (match.half === 2 && !halfShown && match.t < 45 * 60 + 2) {
            setHalfShown(true);
            setPaused(true);
            setAdvice(match.advice(me).slice(0, 3));
            setTab('feed');
            S.acc = 0;
            break;
          }
        }
        if (Math.random() < 0.05) setEffSpeed(S.eff);
      }
      if (r) {
        const alpha = Math.max(0, Math.min(1, S.acc / DT));
        r.draw(frameState(alpha, dtReal, S.eff));
      }
      raf = requestAnimationFrame(loop);
    };
    const drawReplay = (dtReal: number) => {
      const r = rend.current!;
      const rp = replay!;
      const pos = rp.i;
      const i0 = Math.floor(pos), i1 = Math.min(rp.frames.length - 1, i0 + 1);
      const a = pos - i0;
      const f0 = rp.frames[i0]!, f1_ = rp.frames[i1]!;
      const n = match.P.length;
      const players: RPlayer[] = [];
      for (const p of match.P) {
        const x0 = f0[p.i * 2]!, x1 = f1_[p.i * 2]!;
        if (x0 < -50 || x1 < -50) continue;
        const x = x0 + (x1 - x0) * a, y = f0[p.i * 2 + 1]! + (f1_[p.i * 2 + 1]! - f0[p.i * 2 + 1]!) * a;
        const vx = (x1 - x0) / DT, vy = (f1_[p.i * 2 + 1]! - f0[p.i * 2 + 1]!) / DT;
        st.current.runPh[p.i] = (st.current.runPh[p.i] ?? 0) + Math.hypot(vx, vy) * dtReal * 1.7;
        players.push(toR(p, x, y, vx, vy, false));
      }
      r.draw({ players, bx: f0[n * 2]! + (f1_[n * 2]! - f0[n * 2]!) * a, by: f0[n * 2 + 1]! + (f1_[n * 2 + 1]! - f0[n * 2 + 1]!) * a, bz: f0[n * 2 + 2]! + (f1_[n * 2 + 2]! - f0[n * 2 + 2]!) * a, followDir: match.dir(me), speed: 1, dt: dtReal });
      rp.i += dtReal / DT * 0.6;
      if (rp.i >= rp.frames.length - 1) setReplay(null);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, speed, brake, replay, halfShown, labels]);

  const toR = (p: RP, x: number, y: number, vx: number, vy: number, live: boolean): RPlayer => ({
    x, y, vx, vy, team: p.team, gk: p.pos === 'GK', num: p.info.shirt, name: p.info.short, anim: live ? p.anim : null, animT: p.animT,
    run: st.current.runPh[p.i] ?? 0, label: labels && live && (match.owner === p.i), sel: live && subOut === p.info.id, hair: (p.info.face ?? p.i * 7919) % 8, skin: Math.floor((p.info.face ?? p.i * 104729) / 8) % 6,
  });

  const frameState = (alpha: number, dtReal: number, eff: number) => {
    const S = st.current;
    const n = match.P.length;
    const players: RPlayer[] = [];
    for (const p of match.P) {
      if (!p.on) continue;
      const x0 = S.prev[p.i * 2] ?? p.x, x1 = S.cur[p.i * 2] ?? p.x;
      const y0 = S.prev[p.i * 2 + 1] ?? p.y, y1 = S.cur[p.i * 2 + 1] ?? p.y;
      const valid = x0 > -50;
      const x = valid ? x0 + (x1 - x0) * alpha : x1, y = valid ? y0 + (y1 - y0) * alpha : y1;
      S.runPh[p.i] = (S.runPh[p.i] ?? 0) + Math.hypot(p.vx, p.vy) * dtReal * 1.7 * Math.min(eff, 4);
      players.push(toR(p, x, y, p.vx, p.vy, true));
    }
    const bx = (S.prev[n * 2] ?? match.bx) + ((S.cur[n * 2] ?? match.bx) - (S.prev[n * 2] ?? match.bx)) * alpha;
    const by = (S.prev[n * 2 + 1] ?? match.by) + ((S.cur[n * 2 + 1] ?? match.by) - (S.prev[n * 2 + 1] ?? match.by)) * alpha;
    const bz = (S.prev[n * 2 + 2] ?? 0) + ((S.cur[n * 2 + 2] ?? 0) - (S.prev[n * 2 + 2] ?? 0)) * alpha;
    return { players, bx, by, bz, followDir: match.dir(me), speed: eff, dt: dtReal };
  };

  const handleEvents = () => {
    const S = st.current;
    while (S.evIdx < match.events.length) {
      const e = match.events[S.evIdx++]!;
      if (['goal', 'red', 'penalty', 'injury', 'pen_miss', 'save_big', 'post'].includes(e.kind)) setBanner(e);
      if (e.kind === 'goal') S.pendingGoal = match.t + 2.5;
      if (e.kind === 'injury' && e.team === me && !delegated) {
        setPaused(true);
        setTab('subs');
      }
      setTick((x) => x + 1);
    }
    // guardar la repetición del gol un par de segundos después
    if (S.pendingGoal > 0 && match.t >= S.pendingGoal) {
      S.pendingGoal = -1;
      const g = [...match.events].reverse().find((e) => e.kind === 'goal');
      setGoalReplays((r) => [...r, { frames: match.replay.slice(), label: `${g?.min ?? ''} ${g?.text ?? ''}` }]);
    }
    if (match.t - S.lastAdvice >= 300 || (match.events.length && match.events[match.events.length - 1]!.kind === 'injury' && match.t - S.lastAdvice > 5)) {
      S.lastAdvice = match.t;
      setAdvice(match.advice(me).slice(0, 3));
      setTick((x) => x + 1);
    }
    if (match.finished) {
      setPaused(true);
      setTick((x) => x + 1);
    }
  };

  const apply = (iv: Parameters<Match['apply']>[0]) => {
    const err = match.apply(iv);
    setAdvice(match.advice(me).slice(0, 3));
    setTick((x) => x + 1);
    return err;
  };

  const save = async () => {
    setSaving(true);
    try {
      await call('saveLive', { fixtureId: prep.fixture.id, result: match.result() });
      notifyChange();
      onDone(true);
    } catch (e) {
      alert((e as Error).message);
      setSaving(false);
    }
  };

  const fullscreen = async () => {
    const el = wrap.current!;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await el.requestFullscreen();
        try {
          await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock('landscape');
        } catch {
          /* no siempre se puede */
        }
      }
    } catch {
      /* sin pantalla completa */
    }
  };

  const H = match.teams[0], A = match.teams[1];
  const lastEvents = match.events.filter((e) => e.kind !== 'foul' || e.team === me).slice(-40).reverse();
  void tick;

  return (
    <div className="live-screen">
      <div className="pitchwrap" ref={wrap}>
        <canvas ref={canvas} className="pitch3d" onClick={() => setPaused((p) => !p)} />
        <div className="hud">
          <div className="hudscore">
            <span className="hk" style={{ background: H.kit.shirt }} />
            <b>{H.short}</b>
            <span className="hs">{match.score[0]}-{match.score[1]}</span>
            <b>{A.short}</b>
            <span className="hk" style={{ background: A.kit.shirt }} />
            <span className="hm">{match.finished ? 'Final' : match.minute()}</span>
          </div>
          {replay && <div className="hudrep">REPETICIÓN · {replay.label}</div>}
          {!replay && speed === 'R' && !paused && <div className="hudspd">{effSpeed < 3 ? '▶ jugada' : '▶▶'}</div>}
          {paused && !match.finished && !replay && <div className="hudpause">{match.t < 1 ? 'Toca ▶ para empezar' : halfShown && match.half === 2 && match.t < 45 * 60 + 3 ? 'Descanso' : 'Pausa'}</div>}
          {banner && !replay && <EventBanner e={banner} me={me} onGone={() => setBanner(null)} />}
          <button className="fsbtn" onClick={fullscreen} title="Pantalla completa">⛶</button>
        </div>
      </div>
      <div className="livebar">
        <button className="play" onClick={() => setPaused(!paused)} disabled={match.finished}>{paused ? '▶' : '❚❚'}</button>
        <div className="chips">
          {SPEED_LABEL.map(([v, l]) => (
            <button key={String(v)} className={`chip ${speed === v ? 'on' : ''}`} onClick={() => setSpeed(v)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="livebar2">
        <div className="chips">
          {([['tv', '📺 TV'], ['behind', '🎥 Detrás'], ['full', '🗺 Todo']] as [CamMode, string][]).map(([v, l]) => (
            <button key={v} className={`chip ${cam === v ? 'on' : ''}`} onClick={() => setCam(v)}>{l}</button>
          ))}
          <button className={`chip ${brake ? 'on' : ''}`} onClick={() => setBrake(!brake)} title="Frena en ataques y defensas clave">🐢 Frenar en lo clave</button>
          <button className={`chip ${labels ? 'on' : ''}`} onClick={() => setLabels(!labels)}>Nombres</button>
        </div>
      </div>

      {match.finished && (
        <section className="hero">
          <h3>Final del partido</h3>
          <p className="big">{H.name} {match.score[0]}-{match.score[1]} {A.name}{match.pens ? ` (${match.pens[0]}-${match.pens[1]} pen.)` : ''}</p>
          <div className="row">
            <button onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar y continuar'}</button>
            <button className="sec" onClick={() => setTab('stats')}>Estadísticas</button>
          </div>
        </section>
      )}

      {goalReplays.length > 0 && (
        <div className="chips replays">
          <span className="muted small">Repetir:</span>
          {goalReplays.map((g, i) => (
            <button key={i} className="chip" onClick={() => { setPaused(true); setReplay({ frames: g.frames, i: 0, label: g.label }); }}>⚽ {g.label.split(' ')[0]}</button>
          ))}
        </div>
      )}

      <Tabs value={tab} onChange={setTab} small options={[['feed', 'Partido'], ['subs', `Cambios (${match.subsLeft[me]})`], ['tac', 'Táctica'], ['stats', 'Estadísticas'], ['rat', 'Notas']]} />

      {tab === 'feed' && (
        <>
          <Assistant prep={prep} advice={advice} delegated={delegated} setDelegated={setDelegated} apply={(iv) => { apply(iv); }} match={match} me={me} />
          <section>
            <ul className="feed">
              {lastEvents.map((e, i) => (
                <li key={i} className={`${e.kind} ${e.team === me ? 'mine' : e.team === -1 ? '' : 'rival'}`}>
                  <span className="t">{e.min}</span>
                  <span className="ic">{EV_ICON[e.kind] ?? '·'}</span>
                  <span>{e.text}{e.xg !== undefined && ['goal', 'shot_saved', 'save_big', 'shot_wide', 'post', 'shot_blocked'].includes(e.kind) ? <small className="muted"> · xG {f1(e.xg * 10) === '—' ? '' : e.xg.toFixed(2)}</small> : null}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      {tab === 'subs' && <Subs match={match} me={me} subOut={subOut} setSubOut={setSubOut} apply={apply} />}
      {tab === 'tac' && <LiveTactics match={match} me={me} onChange={() => setTick((x) => x + 1)} />}
      {tab === 'stats' && <LiveStats match={match} />}
      {tab === 'rat' && <LiveRatings match={match} me={me} />}
      {!match.finished && (
        <div className="row">
          <button className="sec" onClick={() => {
            if (confirm('¿Simular lo que queda de partido al instante?')) {
              match.teams[me].ai = true;
              while (!match.finished) match.step();
              handleEvents();
              setTick((x) => x + 1);
            }
          }}>Terminar ya (simular resto)</button>
          <button className="sec" onClick={() => { if (confirm('¿Salir sin guardar? El partido quedará pendiente.')) onDone(false); }}>Salir</button>
        </div>
      )}
    </div>
  );
}

const EV_ICON: Record<string, string> = { goal: '⚽', shot_saved: '🧤', save_big: '🧤', shot_wide: '↗', shot_blocked: '⛔', post: '🥅', corner: '⛳', yellow: '🟨', red: '🟥', sub: '🔁', offside: '🚩', injury: '🚑', half: '⏸', full: '🏁', penalty: '❗', pen_miss: '✖', freekick: '🎯', tactic: '📋', kickoff: '▶', info: 'ℹ', foul: '·', chance: '!' };

function EventBanner({ e, me, onGone }: { e: MatchEvent; me: 0 | 1; onGone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onGone, e.kind === 'goal' ? 3500 : 2200);
    return () => clearTimeout(t);
  }, [e, onGone]);
  const good = (e.team === me) === (e.kind === 'goal' || e.kind === 'post' || e.kind === 'penalty');
  return <div className={`evbanner ${e.kind} ${good ? 'good' : 'bad'}`}>{EV_ICON[e.kind]} {e.kind === 'goal' ? '¡GOOOL! ' : ''}{e.text}</div>;
}

function Assistant({ prep, advice, delegated, setDelegated, apply, match, me }: { prep: LivePrep; advice: ReturnType<Match['advice']>; delegated: boolean; setDelegated: (v: boolean) => void; apply: (iv: NonNullable<ReturnType<Match['advice']>[number]['iv']>) => void; match: Match; me: 0 | 1 }) {
  const name = prep.assistant?.name ?? 'Tu entrenador';
  const [done, setDone] = useState<Set<string>>(new Set());
  const t = match.t / 60;
  const showChanges = t < 2 && prep.changes.length > 0;
  return (
    <section className="assist">
      <div className="ahead">
        <span className="avatar">🧑‍💼</span>
        <div>
          <b>{name}</b> <span className="muted small">· entrenador</span>
          <label className="small delegate">
            <input type="checkbox" checked={delegated} onChange={(e) => setDelegated(e.target.checked)} /> Que haga él los cambios
          </label>
        </div>
      </div>
      {showChanges && <p className="small">Antes de empezar: {prep.changes.join('; ')}.</p>}
      {t < 1 && <p className="small">Tranquilo, te iré avisando de lo que vea durante el partido.</p>}
      {advice.length === 0 && t >= 1 && <p className="small muted">Ahora mismo no cambiaría nada.</p>}
      {advice.map((a, i) => (
        <div key={i} className="advice">
          <div>
            <b>{a.text}</b>
            <div className="small muted">{a.why}</div>
          </div>
          {a.iv && !done.has(a.text) && (
            <button className="small-btn" onClick={() => { apply(a.iv!); setDone(new Set([...done, a.text])); }}>Hacerlo</button>
          )}
          {done.has(a.text) && <span className="good small">Hecho</span>}
        </div>
      ))}
      {t >= 5 && (() => {
        const a = match.stats[me].xg, b = match.stats[1 - me]!.xg;
        const txt = Math.abs(a - b) < 0.25 ? 'Partido igualado.' : a > b ? 'Estamos generando más que ellos.' : 'Ellos están llegando más que nosotros.';
        return <p className="small muted">{txt} xG {a.toFixed(2)} – {b.toFixed(2)} · posesión {Math.round((match.stats[me].poss / Math.max(1, match.stats[0].poss + match.stats[1].poss)) * 100)} %</p>;
      })()}
    </section>
  );
}

function Subs({ match, me, subOut, setSubOut, apply }: { match: Match; me: 0 | 1; subOut: number | null; setSubOut: (v: number | null) => void; apply: (iv: Parameters<Match['apply']>[0]) => string | null }) {
  const on = match.onPitch[me].map((i) => match.P[i]!).sort((a, b) => match.tactic[me].slots[a.slot]!.row - match.tactic[me].slots[b.slot]!.row);
  const bench = match.bench[me].map((i) => match.P[i]!).filter((p) => !p.usedSub && p.exitT === null);
  const outP = on.find((p) => p.info.id === subOut);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <section>
      <p className="small muted">{match.subsLeft[me] > 0 ? 'Toca quién sale y luego quién entra. Verás cómo rendiría el que entra en ese puesto.' : 'No quedan cambios.'}</p>
      <div className="lineup">
        {on.map((p) => (
          <div key={p.i} className={`lrow tap ${subOut === p.info.id ? 'sel' : ''} ${p.injured ? 'inj' : ''}`} onClick={() => setSubOut(subOut === p.info.id ? null : p.info.id)}>
            <span className="num">{p.info.shirt}</span>
            <span className="pp">{posEs(p.pos)}</span>
            <span className="nm">{p.info.short}{p.yellow ? ' 🟨' : ''}{p.injured ? ' 🚑' : ''}</span>
            <span className="en"><Bar v={p.energy} /></span>
            <Rating v={match.liveRating(p)} />
          </div>
        ))}
      </div>
      {outP && (
        <>
          <h3>Entra por {outP.info.short} ({posEs(outP.pos)})</h3>
          <div className="lineup">
            {bench.map((b) => {
              const fit = roleRating(b.info.attrs, b.info.positions, outP.pos, outP.role, b.info.foot, b.info.weak_foot);
              return (
                <div key={b.i} className="lrow tap" onClick={() => {
                  const e = apply({ team: me, sub: { out: outP.info.id, in: b.info.id } });
                  setMsg(e ?? `Entra ${b.info.short}`);
                  setSubOut(null);
                }}>
                  <span className="num">{b.info.shirt}</span>
                  <span className="pp">{posEs(b.info.positions[0]!)}</span>
                  <span className="nm">{b.info.short}</span>
                  <span className="small muted">en {posEs(outP.pos)}:</span>
                  <b>{Math.round(fit)}</b>
                </div>
              );
            })}
          </div>
        </>
      )}
      {msg && <p className="ok small">{msg}</p>}
    </section>
  );
}

function LiveTactics({ match, me, onChange }: { match: Match; me: 0 | 1; onChange: () => void }) {
  const I = match.tactic[me].instr;
  const set = (o: Partial<Instructions>) => {
    match.apply({ team: me, instr: o });
    onChange();
  };
  const step = (k: keyof Instructions, d: number, lo = 0, hi = 100) => set({ [k]: Math.max(lo, Math.min(hi, (I[k] as number) + d)) } as Partial<Instructions>);
  const changeFormation = (f: string) => {
    const players: SquadPlayer[] = match.onPitch[me].map((i) => match.P[i]!).map((p) => ({ id: p.info.id, short: p.info.short, positions: p.info.positions, attrs: p.info.attrs, foot: p.info.foot, weak_foot: p.info.weak_foot, ovr: p.info.ovr, condition: p.energy, available: true, nationality: 'ES' }));
    const slots = pickLineup(emptySlots(f), players);
    // si hay uno menos, el hueco de arriba queda vacío
    match.reform(me, { ...match.tactic[me], formation: f, slots });
    onChange();
  };
  const row = (label: string, k: keyof Instructions, lo: string, hi: string) => (
    <div className="irow">
      <span>{label}</span>
      <button className="sec small-btn" onClick={() => step(k, -15)}>−</button>
      <span className="ival">{(I[k] as number) < 35 ? lo : (I[k] as number) > 65 ? hi : 'Normal'}</span>
      <button className="sec small-btn" onClick={() => step(k, 15)}>+</button>
    </div>
  );
  return (
    <section>
      <div className="irow">
        <span>Mentalidad</span>
        <button className="sec small-btn" onClick={() => set({ mentality: Math.max(1, I.mentality - 1) })}>−</button>
        <span className="ival">{['', 'Muy defensiva', 'Defensiva', 'Equilibrada', 'Ofensiva', 'Muy ofensiva'][I.mentality]}</span>
        <button className="sec small-btn" onClick={() => set({ mentality: Math.min(5, I.mentality + 1) })}>+</button>
      </div>
      {row('Presión', 'press', 'Baja', 'Alta')}
      {row('Línea defensiva', 'line', 'Baja', 'Alta')}
      {row('Pase', 'passing', 'Corto', 'Directo')}
      {row('Ritmo', 'tempo', 'Lento', 'Rápido')}
      {row('Amplitud', 'width', 'Estrecha', 'Ancha')}
      {row('Centros', 'crosses', 'Pocos', 'Muchos')}
      <div className="row">
        <label><input type="checkbox" checked={I.counter} onChange={(e) => set({ counter: e.target.checked })} /> Contragolpe</label>
        <label><input type="checkbox" checked={I.offside} onChange={(e) => set({ offside: e.target.checked })} /> Fuera de juego</label>
        <label><input type="checkbox" checked={I.timeWasting} onChange={(e) => set({ timeWasting: e.target.checked })} /> Perder tiempo</label>
      </div>
      <div className="row">
        <span>Formación</span>
        <select value={match.tactic[me].formation} onChange={(e) => changeFormation(e.target.value)}>
          {FORMATION_NAMES.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>
      <p className="small muted">Al cambiar de formación, tu entrenador coloca a los 11 que están en el campo donde mejor rinden.</p>
      <MiniBoard match={match} me={me} />
    </section>
  );
}

function MiniBoard({ match, me }: { match: Match; me: 0 | 1 }) {
  const t = match.tactic[me];
  const on = match.onPitch[me].map((i) => match.P[i]!);
  return (
    <svg viewBox="0 0 100 64" className="miniboard">
      <rect x="0" y="0" width="100" height="64" fill="#2f7d38" rx="2" />
      <line x1="50" y1="0" x2="50" y2="64" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.4" />
      {on.map((p) => {
        const s = t.slots[p.slot]!;
        const x = 6 + s.row * 17, y = 6 + s.col * 13;
        return (
          <g key={p.i}>
            <circle cx={x} cy={y} r="3.4" fill={match.teams[me].kit.shirt} stroke="#111" strokeWidth="0.5" />
            <text x={x} y={y + 7.5} fontSize="3.2" textAnchor="middle" fill="#fff">{p.info.short.split(' ').slice(-1)[0]}</text>
            <text x={x} y={y + 1.2} fontSize="2.8" textAnchor="middle" fill="#111" fontWeight="700">{posEs(slotPos(s))}</text>
          </g>
        );
      })}
    </svg>
  );
}

function LiveStats({ match }: { match: Match }) {
  const [a, b] = match.stats;
  const tot = a.poss + b.poss || 1;
  const rows: [string, number | string, number | string, number, number][] = [
    ['Posesión', `${Math.round((a.poss / tot) * 100)} %`, `${Math.round((b.poss / tot) * 100)} %`, a.poss, b.poss],
    ['xG', a.xg.toFixed(2), b.xg.toFixed(2), a.xg, b.xg],
    ['Tiros', a.shots, b.shots, a.shots, b.shots],
    ['A puerta', a.sot, b.sot, a.sot, b.sot],
    ['Ocasiones claras', a.bigChances, b.bigChances, a.bigChances, b.bigChances],
    ['Pases', a.passes, b.passes, a.passes, b.passes],
    ['Acierto en el pase', `${a.passes ? Math.round((a.passes_ok / a.passes) * 100) : 0} %`, `${b.passes ? Math.round((b.passes_ok / b.passes) * 100) : 0} %`, a.passes_ok / Math.max(1, a.passes), b.passes_ok / Math.max(1, b.passes)],
    ['Córners', a.corners, b.corners, a.corners, b.corners],
    ['Duelos', a.tackles, b.tackles, a.tackles, b.tackles],
    ['Faltas', a.fouls, b.fouls, a.fouls, b.fouls],
    ['Fueras de juego', a.offsides, b.offsides, a.offsides, b.offsides],
    ['Paradas', a.saves, b.saves, a.saves, b.saves],
    ['Amarillas', a.yellow, b.yellow, a.yellow, b.yellow],
    ['Rojas', a.red, b.red, a.red, b.red],
  ];
  return (
    <section>
      <div className="vs"><b>{match.teams[0].short}</b><b>{match.teams[1].short}</b></div>
      {rows.map(([l, x, y, nx, ny]) => (
        <div key={l} className="cmpline">
          <span>{x}</span>
          <div>
            <small>{l}</small>
            <div className="dual"><i className="l" style={{ width: `${(nx / Math.max(1e-9, nx + ny)) * 100}%`, background: match.teams[0].kit.shirt }} /><i className="r" style={{ width: `${(ny / Math.max(1e-9, nx + ny)) * 100}%`, background: match.teams[1].kit.shirt }} /></div>
          </div>
          <span>{y}</span>
        </div>
      ))}
    </section>
  );
}

function LiveRatings({ match, me }: { match: Match; me: 0 | 1 }) {
  const sides = [me, (1 - me) as 0 | 1];
  return (
    <>
      {sides.map((tm) => (
        <section key={tm}>
          <h3><Shirt kit={match.teams[tm].kit} size={18} /> {match.teams[tm].name}</h3>
          <div className="lineup">
            {match.P.filter((p) => p.team === tm && (p.on || p.exitT !== null)).sort((a, b) => b.st.rating - a.st.rating).map((p) => (
              <div key={p.i} className={`lrow ${p.on ? '' : 'off'}`}>
                <span className="num">{p.info.shirt}</span>
                <span className="pp">{posEs(p.pos)}</span>
                <span className="nm">{p.info.short}{p.st.goals ? ` ⚽${p.st.goals > 1 ? '×' + p.st.goals : ''}` : ''}{p.st.assists ? ` 🅰${p.st.assists > 1 ? '×' + p.st.assists : ''}` : ''}{p.st.yellow ? ' 🟨' : ''}{p.st.red ? ' 🟥' : ''}</span>
                <span className="small muted">{p.st.passes_ok}/{p.st.passes} pases</span>
                <Rating v={match.finished ? p.st.rating : match.liveRating(p)} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
