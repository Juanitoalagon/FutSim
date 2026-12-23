/**
 * Partido en directo: presentación de los onces, el partido en 3D (solo las jugadas que importan o
 * entero), repeticiones, cambios con arrastrar, táctica y tu entrenador.
 */
import { useBack } from './back';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import type { Match, MatchEvent } from '../core/engine';
import type { LivePrep } from '../core/game';
import { gkKitsOf } from '../core/clubs';
import { FORMATION_NAMES, ROLE, type Instructions, type SquadPlayer, defaultRole, emptySlots, pickLineup, slotPos } from '../core/tactics';
import type { Cam as Cam3 } from './match3d/view';
import { type BoardCam, type BoardShow, BoardView, isBoard } from './board';
import { LiveGame, type LiveOpts, type Speed, clearLive, savedLive, savedPrep } from './livegame';
import { sound } from './sound';
import { type BP, type CardTeam, LineupBoard, type Pick, TeamSheet } from './pitch';
import { guessFormation, Slider } from './tactics';
import { Icon, barColor, Loading, Rating, Shirt, Tabs, Toast, f1, notifyChange, posEs, usePersist } from './kit';

export function LiveScreen({ fixtureId, onDone }: { fixtureId: number; onDone: (saved: boolean) => void }) {
  const [game, setGame] = useState<LiveGame | null>(null);
  const [resumed, setResumed] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [prog, setProg] = useState<number | null>(null);
  const [opts] = usePersist<LiveOpts>('live2', { speed: 1, mode: 'resumen', minutes: 5, replays: true });
  useEffect(() => {
    let alive = true;
    (async () => {
      const prep = await call<LivePrep>('prepareLive', { fixtureId });
      if (!alive) return;
      const s = savedLive(), sp = savedPrep();
      if (s && sp && s.fixture === fixtureId && s.seed === prep.fixture.seed && sp.home.clubId === prep.home.clubId) {
        // partido a medias: se sigue donde estaba, con el once con el que empezaste
        const g = new LiveGame(sp, opts);
        setProg(0);
        await g.restore(s, (p) => alive && setProg(p));
        if (!alive) return;
        setResumed(true);
        setGame(g);
      } else {
        clearLive();
        setGame(new LiveGame(prep, opts));
      }
    })().catch((e: Error) => alive && setErr(e.message));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixtureId]);
  if (!game) return prog !== null ? <div className="resume"><p>Recuperando el partido…</p><progress max={1} value={prog} /></div> : <Loading error={err} />;
  return <LiveMatch game={game} resumed={resumed} onDone={onDone} />;
}

function cardTeam(m: Match, tm: 0 | 1, coach: string | null): CardTeam {
  const T = m.teams[tm];
  return {
    name: T.name, kit: T.kit, gk: gkKitsOf(m.teams[0].kit, m.teams[1].kit)[tm], formation: T.tactic.formation, coach, slots: T.tactic.slots,
    players: new Map(T.squad.map((p) => [p.id, { short: p.short, shirt: p.shirt, ovr: Math.round(p.ovr), captain: T.tactic.captain === p.id }])),
    bench: T.tactic.bench.map((id) => T.squad.find((p) => p.id === id)?.short ?? '').filter(Boolean),
  };
}

type TabK = 'feed' | 'tac' | 'stats' | 'rat';
function LiveMatch({ game, resumed, onDone }: { game: LiveGame; resumed: boolean; onDone: (saved: boolean) => void }) {
  const { prep, me } = game;
  const m = game.match;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const tagEl = useRef<HTMLDivElement>(null);
  const [, setTick] = useState(0);
  const redraw = useCallback(() => setTick((x) => x + 1), []);
  const [intro, setIntro] = useState<number>(resumed || game.started ? -1 : 0);
  const [ready, setReady] = useState(false);
  const [glErr, setGlErr] = useState<string | null>(null);
  const [cam, setCam] = usePersist<Cam3 | BoardCam>('cam3', 'top');
  const [names, setNames] = usePersist<boolean>('liveLabels', true);
  const [snd, setSnd] = usePersist<boolean>('liveSound', false);
  const [opts, setOpts] = usePersist<LiveOpts>('live2', game.opts);
  const board = isBoard(cam);
  const [show, setShow] = usePersist<BoardShow>('boardShow', { passes: true, lines: true, allNames: false });
  const showRef = useRef(show);
  showRef.current = show;
  const [quality, setQuality] = usePersist<'auto' | 'alta' | 'baja'>('liveQ', 'auto');
  const [fps, setFps] = usePersist<60 | 30>('liveFps', 60);
  const fpsRef = useRef(fps);
  fpsRef.current = fps;
  const [tab, setTab] = useState<TabK>('feed');
  const [subs, setSubs] = useState(false);
  const [gear, setGear] = useState(false);
  const [exit, setExit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [advice, setAdvice] = useState<ReturnType<Match['advice']>>([]);
  const adviceAt = useRef(-1);

  /* escena 3D y bucle */
  useEffect(() => {
    let raf = 0, last = performance.now(), dead = false;
    let v: import('./livegame').PitchView & { resize(): void; measure(ms: number): void; dispose(): void; screenOf(p: number): [number, number] | null; orbit: { a: number; r: number; h: number; x: number; z: number }; show?: BoardShow } | null = null;
    const c = canvas.current!;
    let ro: ResizeObserver | null = null;
    setReady(false);
    setGlErr(null);
    // la vista 3D (y su librería) solo se carga si se elige
    (board ? Promise.resolve(null) : import('./match3d/view')).then((mod) => {
      if (dead) return;
      try {
        v = !mod ? new BoardView(c, m, { me, night: prep.night }) : new mod.MatchView(c, m, { capacity: prep.capacity || 30000, night: prep.night, seed: prep.fixture.seed % 1000, me, quality });
      } catch (e) {
        setGlErr(`Este móvil no ha podido abrir el 3D (${(e as Error).message}). En Ajustes › Vista elige «Desde arriba».`);
        return;
      }
      v.cam = intro >= 0 ? 'orbit' : cam;
      v.labels = names;
      if (v.show) v.show = showRef.current;
      if (intro >= 0) Object.assign(v.orbit, { a: -0.5, r: 60, h: 13, x: 0, z: 0 });
      game.attach(v);
      ro = new ResizeObserver(() => { v?.resize(); game.redraw(); });
      ro.observe(c);
      setReady(true);
      let lastLab = -2;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const ms = now - last;
        // a 60 imágenes por segundo sobra aunque la pantalla vaya a 120: el móvil se calienta menos
        if (ms < 1000 / fpsRef.current - 3) return;
        last = now;
        if (document.hidden) return;
        if (v!.cam === 'orbit') v!.orbit.a += ms * 0.00006;
        game.frame(Math.min(0.1, ms / 1000));
        if (game.playing) {
          v!.measure(fpsRef.current === 30 ? ms - 16 : ms);
          if (clock.current) clock.current.textContent = m.minute();
        }
        // nombre del que lleva el balón
        const el = tagEl.current;
        if (el) {
          const o = v!.labels && v!.owner >= 0 && !game.gap && v!.cam !== 'orbit' ? v!.owner : -1;
          const p = o >= 0 ? v!.screenOf(o) : null;
          if (o !== lastLab) { lastLab = o; if (o >= 0) el.textContent = m.P[o]!.info.short; }
          el.style.opacity = p ? '1' : '0';
          if (p) el.style.transform = `translate(${p[0] * c.clientWidth}px, ${p[1] * c.clientHeight}px) translate(-50%, -100%)`;
        }
      };
      raf = requestAnimationFrame(loop);
    }).catch((e: Error) => setGlErr(e.message));
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      game.view = null;
      v?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, quality, board]);

  useEffect(() => {
    game.onChange = () => {
      if (Math.floor(m.t / 300) !== adviceAt.current || game.halfTime) { adviceAt.current = Math.floor(m.t / 300); if (!m.finished) setAdvice(m.advice(me).slice(0, 3)); }
      redraw();
    };
    game.onClock = () => { if (clock.current) clock.current.textContent = m.minute(); };
    game.onInjury = () => { game.pause(); setSubs(true); setMsg('Se ha lesionado uno de los tuyos: elige quién entra.'); };
    const hide = () => { if (document.hidden) game.pause(); };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', hide);
      game.save();
      sound.stop();
    };
  }, [game, m, me, redraw]);
  // que no se apague la pantalla mientras se juega
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    if (game.playing) (navigator as unknown as { wakeLock?: { request: (k: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {});
    return () => { void lock?.release(); };
  }, [game.playing]);
  useEffect(() => { if (game.view && intro < 0) { game.view.cam = cam; game.view.snapCamera(); game.redraw(); } }, [cam, intro, game]);
  useEffect(() => { if (game.view) { game.view.labels = names; game.redraw(); } }, [names, game]);
  useEffect(() => { const v = game.view as (BoardView | null); if (v?.is2d) { v.show = show; game.redraw(); } }, [show, game]);
  useEffect(() => { sound.mute(!game.playing); }, [game.playing]);

  /* presentación: un once, el otro y a jugar */
  const start = useCallback(() => {
    setIntro(-1);
    if (snd) sound.toggle(true);
    if (game.view) { game.view.cam = cam; game.view.snapCamera(); }
    sound.whistle(1);
    game.play();
  }, [game, cam, snd]);
  const nextIntro = useCallback(() => (intro >= 1 ? start() : setIntro(intro + 1)), [intro, start]);
  useEffect(() => {
    if (intro < 0 || !ready) return;
    const t = setTimeout(nextIntro, 6500);
    return () => clearTimeout(t);
  }, [intro, ready, nextIntro]);
  const cards = useMemo(() => [cardTeam(m, 0, prep.coaches?.[0] ?? null), cardTeam(m, 1, prep.coaches?.[1] ?? null)] as const, [m, prep]);

  // volver: primero lo que esté abierto encima; si no, pregunta qué hacer con el partido
  useBack(1, () => {
    if (m.finished) { setMsg('El partido ha terminado: pulsa «Guardar y continuar».'); return false; }
    if (intro >= 0 || !game.started) { onDone(false); return; }
    game.pause();
    setExit(true);
    return false;
  });
  useBack(gear, () => setGear(false));
  useBack(subs, () => setSubs(false));
  useBack(exit, () => setExit(false));
  useBack(!!game.replay, () => game.endReplay());
  const change = (o: Partial<LiveOpts>) => { const n = { ...opts, ...o }; setOpts(n); game.set(n); };
  const openSubs = () => { if (game.playing) game.pause(); setSubs(true); };
  const save = async () => {
    setSaving(true);
    try {
      await call('saveLive', { fixtureId: prep.fixture.id, result: m.result() });
      clearLive();
      notifyChange();
      onDone(true);
    } catch (e) {
      setMsg((e as Error).message);
      setSaving(false);
    }
  };
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await stage.current!.requestFullscreen();
        await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock('landscape').catch(() => {});
      }
    } catch { /* no siempre se puede */ }
  };
  const H = m.teams[0], A = m.teams[1];
  const goals = (tm: 0 | 1) => game.shown.filter((e) => e.kind === 'goal' && e.team === tm);

  return (
    <div className={`live ${intro >= 0 ? 'presenting' : ''} ${board ? 'board' : ''} ${cam === 'topup' ? 'upright' : ''}`}>
      <div className="stage" ref={stage}>
        <canvas key={board ? '2d' : '3d'} ref={canvas} className="pitch3d" onClick={() => (intro >= 0 ? nextIntro() : gear ? setGear(false) : game.toggle())} />
        <div ref={tagEl} className="ptag3d" />
        <div className={`cut ${game.gap ? 'on' : ''}`} />
        {intro >= 0 ? (
          <div className="present" onClick={nextIntro}>
            {ready ? <TeamSheet key={intro} team={cards[intro as 0 | 1]} side={intro as 0 | 1} /> : <p className="loading3d">Preparando el campo…</p>}
            <div className="pbar"><i className={intro === 0 ? 'on' : ''} /><i className={intro === 1 ? 'on' : ''} /><button onClick={(e) => { e.stopPropagation(); start(); }} disabled={!ready}>Empezar partido</button></div>
          </div>
        ) : (
          <>
            <div className="bug">
              <i style={{ background: H.kit.shirt }} /><b>{H.short}</b><strong>{game.score[0]}–{game.score[1]}</strong><b>{A.short}</b><i style={{ background: A.kit.shirt }} />
              <span ref={clock}>{m.finished ? 'Final' : m.minute()}</span>
              {prep.agg && <em className="agg">global {prep.agg[0] + game.score[0]}–{prep.agg[1] + game.score[1]}</em>}
            </div>
            <div className="topr">
              <button aria-label={snd ? 'Quitar sonido' : 'Poner sonido'} onClick={() => { setSnd(!snd); sound.toggle(!snd); }}><Icon n={snd ? 'sound' : 'mute'} /></button>
              <button aria-label="Ajustes del partido" onClick={() => setGear(!gear)}><Icon n="gear" /></button>
              <button aria-label="Pantalla completa" onClick={full}><Icon n="full" /></button>
            </div>
            {game.replay && <div className="replbar"><button className="repl" onClick={() => game.endReplay()}>REPETICIÓN <small>{game.replay.label} · toca para saltar</small></button><button className="rcam" onClick={() => game.nextReplayCam()}>Cámara</button></div>}
            {!game.playing && !m.finished && !game.replay && <button className="bigplay" onClick={() => game.play()}><Icon n="play" /><span>{game.halfTime ? 'Descanso · seguir' : resumed && !game.playing ? 'Seguir' : 'Pausa'}</span></button>}
            {game.banner && !game.replay && <EventBanner key={`${game.banner.t}${game.banner.kind}`} e={game.banner} me={me} onGone={() => { game.banner = null; redraw(); }} />}
            {glErr && <p className="glerr">{glErr}</p>}
            <div className="ctl">
              <button className="pp" aria-label={game.playing ? 'Pausa' : 'Seguir'} onClick={() => game.toggle()} disabled={m.finished}><Icon n={game.playing ? 'pause' : 'play'} /></button>
              <div className="spd">
                {([1, 2, 4, 8] as Speed[]).map((s) => <button key={s} className={opts.speed === s ? 'on' : ''} onClick={() => change({ speed: s })}>x{s}</button>)}
              </div>
              <button className="chg" onClick={openSubs} disabled={m.finished}><Icon n="swap" /> Cambios <em>{m.subsLeft[me]}</em></button>
            </div>
            {gear && (
              <div className="gearbox">
                <h4>Qué se ve</h4>
                <div className="seg"><button className={opts.mode === 'resumen' ? 'on' : ''} onClick={() => change({ mode: 'resumen' })}>Lo importante</button><button className={opts.mode === 'entero' ? 'on' : ''} onClick={() => change({ mode: 'entero' })}>Partido entero</button></div>
                {opts.mode === 'resumen' ? (
                  <><h4>Duración a x1</h4><div className="seg">{[3, 5, 10, 15].map((x) => <button key={x} className={opts.minutes === x ? 'on' : ''} onClick={() => change({ minutes: x })}>{x} min</button>)}</div></>
                ) : <p>Los 90 minutos sin cortes: a x1, en tiempo real.</p>}
                <h4>Vista</h4>
                <div className="seg"><button className={board ? 'on' : ''} onClick={() => { if (!board) { game.pause(); setCam('top'); } }}>Desde arriba</button><button className={board ? '' : 'on'} onClick={() => { if (board) { game.pause(); setCam('tv'); } }}>3D</button></div>
                <h4>Cámara</h4>
                {board ? (
                  <>
                    <div className="seg">{([['top', 'Seguir'], ['topfull', 'Entero'], ['topup', 'De pie']] as [BoardCam, string][]).map(([k, l]) => <button key={k} className={cam === k ? 'on' : ''} onClick={() => setCam(k)}>{l}</button>)}</div>
                    <label><input type="checkbox" checked={show.passes} onChange={(e) => setShow({ ...show, passes: e.target.checked })} /> Pases, tiros y desmarques</label>
                    <label><input type="checkbox" checked={show.lines} onChange={(e) => setShow({ ...show, lines: e.target.checked })} /> Líneas defensivas y fuera de juego</label>
                    <label><input type="checkbox" checked={show.allNames} onChange={(e) => setShow({ ...show, allNames: e.target.checked })} /> Nombres de todos</label>
                  </>
                ) : <div className="seg">{([['tv', 'Televisión'], ['behind', 'Detrás'], ['full', 'Todo']] as [Cam3, string][]).map(([k, l]) => <button key={k} className={cam === k ? 'on' : ''} onClick={() => setCam(k)}>{l}</button>)}</div>}
                <label><input type="checkbox" checked={opts.replays} onChange={(e) => change({ replays: e.target.checked })} /> Repetir los goles (x1 y x2)</label>
                <label><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} /> Nombre de quien lleva el balón</label>
                <h4>Batería</h4>
                <div className="seg">{([[60, 'Fluido'], [30, 'Ahorro']] as [60 | 30, string][]).map(([k, l]) => <button key={k} className={fps === k ? 'on' : ''} onClick={() => setFps(k)}>{l}</button>)}</div>
                {!board && <><h4>Calidad</h4>
                <div className="seg">{([['auto', 'Automática'], ['alta', 'Alta'], ['baja', 'Ligera']] as ['auto' | 'alta' | 'baja', string][]).map(([k, l]) => <button key={k} className={quality === k ? 'on' : ''} onClick={() => { game.pause(); setQuality(k); }}>{l}</button>)}</div></>}
              </div>
            )}
          </>
        )}
      </div>

      {intro < 0 && (
        <div className="livebody">
          <Timeline game={game} me={me} />
          {(m.finished || game.halfTime) && (
            <section className="hero ftbox">
              <h3>{m.finished ? 'Final' : m.half === 2 ? 'Descanso' : 'Prórroga'}</h3>
              <div className="ftline"><span><Shirt kit={H.kit} size={30} />{H.name}</span><strong>{game.score[0]}–{game.score[1]}</strong><span>{A.name}<Shirt kit={A.kit} size={30} /></span></div>
              {prep.agg && <p className="small">Global: {prep.agg[0] + game.score[0]}–{prep.agg[1] + game.score[1]}</p>}
              {m.pens && <p className="small">Penaltis: {m.pens[0]}–{m.pens[1]}</p>}
              <div className="ftgoals small"><span>{goals(0).map((e, i) => <div key={i}>{scorer(m, e)}</div>)}</span><span>{goals(1).map((e, i) => <div key={i}>{scorer(m, e)}</div>)}</span></div>
              <div className="row">
                {m.finished ? <button onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar y continuar'}</button> : <><button onClick={() => game.play()}>Seguir</button><button className="sec" onClick={openSubs}>Hacer cambios</button></>}
              </div>
            </section>
          )}
          {game.replays.length > 0 && (
            <div className="replist"><span>Repeticiones</span>{game.replays.map((g, i) => <button key={i} onClick={() => { game.pause(); game.startReplay(g); stage.current?.scrollIntoView({ block: 'start' }); }}>{g.kind === 'goal' ? '⚽' : '◎'} {g.label.split(' ')[0]}</button>)}</div>
          )}
          <Tabs value={tab} onChange={setTab} small options={[['feed', 'Partido'], ['tac', 'Táctica'], ['stats', 'Estadísticas'], ['rat', 'Notas']]} />
          {tab === 'feed' && (
            <>
              <Assistant prep={prep} advice={advice} delegated={m.teams[me].ai} setDelegated={(v) => { game.act({ k: 'ai', v }); }} apply={(iv) => { const e = game.act({ k: 'apply', iv }); setMsg(e ?? 'Hecho'); setAdvice(m.advice(me).slice(0, 3)); }} match={m} me={me} />
              <section>
                <ul className="feed">
                  {game.shown.filter((e) => e.kind !== 'foul' || e.team === me).slice(-40).reverse().map((e, i) => (
                    <li key={i} className={`${e.kind} ${e.team === me ? 'mine' : e.team === -1 ? '' : 'rival'}`}>
                      <span className="t">{e.min}</span>
                      <span className="ic">{EV_ICON[e.kind] ?? '·'}</span>
                      <span>{e.text}{e.xg !== undefined && ['goal', 'shot_saved', 'save_big', 'shot_wide', 'post', 'shot_blocked'].includes(e.kind) ? <small className="muted"> · xG {e.xg.toFixed(2)}</small> : null}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
          {tab === 'tac' && <LiveTactics game={game} me={me} />}
          {tab === 'stats' && <LiveStats match={m} />}
          {tab === 'rat' && <LiveRatings match={m} me={me} />}
          {!m.finished && (
            <div className="row">
              <button className="sec" onClick={() => { game.pause(); setExit(true); }}>Salir del partido</button>
            </div>
          )}
        </div>
      )}
      {subs && <SubsSheet game={game} me={me} onClose={(t) => { setSubs(false); if (t) { setMsg(t); game.play(); } }} />}
      {exit && (
        <div className="modal" onClick={() => setExit(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>¿Qué hacemos con el partido?</h3>
            <div className="stackb">
              <button onClick={async () => { setExit(false); await game.finish(redraw); setTab('stats'); }}>Simular lo que queda</button>
              <button className="sec" onClick={() => { game.save(); onDone(false); }}>Dejarlo a medias (se guarda en el {m.minute()})</button>
              <button className="sec" onClick={() => setExit(false)}>Seguir jugando</button>
            </div>
          </div>
        </div>
      )}
      <Toast text={msg} />
    </div>
  );
}

const scorer = (m: Match, e: MatchEvent) => `${m.P.find((p) => p.info.id === e.pid)?.info.short ?? ''} ${e.min}`;

/** Lo que ha pasado hasta ahora, sobre una línea con los 90 minutos. */
function Timeline({ game, me }: { game: LiveGame; me: 0 | 1 }) {
  const m = game.match;
  const total = m.half > 2 ? 120 : 90;
  const x = (t: number) => `${Math.min(100, (t / 60 / total) * 100)}%`;
  return (
    <div className="tline90" aria-hidden>
      <i className="done" style={{ width: x(m.t) }} />
      <i className="ht" />
      {game.shown.filter((e) => ['goal', 'red', 'yellow', 'sub', 'pen_miss'].includes(e.kind)).map((e, i) => (
        <span key={i} className={`${e.kind} ${e.team === me ? 'up' : 'dn'}`} style={{ left: x(e.t) }} />
      ))}
    </div>
  );
}

/* ================= Cambios ================= */
function SubsSheet({ game, me, onClose }: { game: LiveGame; me: 0 | 1; onClose: (done: string | null) => void }) {
  const m = game.match;
  const kit = m.teams[me].kit;
  const base = m.tactic[me];
  const on0 = useMemo(() => m.onPitch[me].map((i) => m.P[i]!), [m, me]);
  const slots0 = useMemo(() => base.slots.map((s, i) => ({ ...s, pid: on0.find((p) => p.slot === i)?.info.id ?? null })), [base, on0]);
  const [slots, setSlots] = useState(slots0);
  const [sel, setSel] = useState<Pick | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const bp = useMemo(() => {
    const out = new Map<number, BP>();
    for (const p of m.P) {
      if (p.team !== me) continue;
      const gone = p.exitT !== null || p.sentOff;
      out.set(p.info.id, { id: p.info.id, short: p.info.short, positions: p.info.positions, attrs: p.info.attrs, foot: p.info.foot, weak_foot: p.info.weak_foot, ovr: Math.round(p.info.ovr), condition: Math.round(p.energy), available: !gone, nationality: p.info.nat ?? 'ES', shirt: p.info.shirt, note: p.on ? m.liveRating(p) : undefined, tag: `${p.sentOff ? '🟥' : p.yellow ? '🟨' : ''}${p.injured ? '🚑' : ''}${gone && !p.sentOff ? '(ya ha salido)' : ''}` || undefined, locked: gone ? 'fuera' : undefined });
    }
    for (const p of game.prep.notCalled ?? []) out.set(p.id, { ...(p as unknown as SquadPlayer), shirt: p.shirt, available: false, tag: p.injury > 0 ? '🚑' : p.ban > 0 ? '⛔' : undefined });
    return out;
  }, [m, me, game]);
  const was = new Set(slots0.map((s) => s.pid)), now = new Set(slots.map((s) => s.pid));
  const outs = slots0.map((s) => s.pid).filter((x): x is number => x !== null && !now.has(x));
  const ins = slots.map((s) => s.pid).filter((x): x is number => x !== null && !was.has(x));
  const marks = new Map<number, 'in' | 'out'>([...ins.map((x) => [x, 'in'] as const), ...outs.map((x) => [x, 'out'] as const)]);
  const benchIds = m.bench[me].map((i) => m.P[i]!.info.id).filter((id) => !now.has(id));
  const goneIds = m.P.filter((p) => p.team === me && !p.on && p.exitT !== null).map((p) => p.info.id);
  const bench = [...outs, ...benchIds.filter((x) => !outs.includes(x)), ...goneIds];
  const moved = slots.some((s, i) => { const o = slots0[i]!; return s.row !== o.row || s.col !== o.col || (s.pid !== o.pid && (s.pid === null || was.has(s.pid))); });
  const left = m.subsLeft[me];
  const name = (id: number) => bp.get(id)?.short ?? '';
  const say = (t: string) => { setErr(t); return undefined; };
  const selP = sel ? bp.get('pid' in sel ? sel.pid : slots[sel.slot]?.pid ?? -1) : undefined;

  const confirm = () => {
    // primero los cambios (cada uno entra por uno que sale) y luego la colocación final
    const pair = ins.map((id, k) => { const i = slots.findIndex((s) => s.pid === id); const o = slots0[i]!.pid; return [o !== null && outs.includes(o) ? o : null, id, k] as [number | null, number, number]; });
    const free = outs.filter((o) => !pair.some((p) => p[0] === o));
    for (const p of pair) p[0] ??= free.shift() ?? null;
    for (const [o, i] of pair) {
      if (o === null) continue;
      const e = game.act({ k: 'apply', iv: { team: me, sub: { out: o, in: i } } });
      if (e) return setErr(e);
    }
    if (moved || pair.some(([o, i]) => slots0.find((s) => s.pid === o) !== slots0[slots.findIndex((s) => s.pid === i)])) game.act({ k: 'reform', t: { ...m.tactic[me], formation: moved && slots.some((s, i) => s.row !== slots0[i]!.row || s.col !== slots0[i]!.col) ? guessFormation(slots) : m.tactic[me].formation, slots } });
    onClose(ins.length ? `${ins.length === 1 ? 'Cambio hecho' : `${ins.length} cambios hechos`}` : 'Colocación cambiada');
  };

  return (
    <div className="sheet">
      <header>
        <div><h2>Cambios</h2><p>{left - ins.length > 0 ? `Te ${left - ins.length === 1 ? 'queda 1' : `quedan ${left - ins.length}`}` : 'No te quedan más'} · {m.finished ? 'Final' : m.minute()} · {game.score[0]}–{game.score[1]}</p></div>
        <button className="xbtn" aria-label="Cerrar" onClick={() => onClose(null)}>✕</button>
      </header>
      <div className="sheet-body">
        <LineupBoard
          slots={slots} players={bp} bench={bench} rest={(game.prep.notCalled ?? []).map((p) => p.id)} restLocked kit={kit} gkKit={gkKitsOf(m.teams[0].kit, m.teams[1].kit)[me]} sel={sel} setSel={(p) => { setErr(null); setSel(p); }} marks={marks}
          onMove={(i, row, col) => {
            if ((row === 0) !== (slots[i]!.row === 0)) return say('El portero solo puede ir en la portería.');
            const pos = slotPos({ row, col });
            const role = emptySlotRole(row, col, slots[i]!.role, pos);
            setSlots(slots.map((s, k) => (k === i ? { ...s, row, col, role } : s)));
          }}
          onSwap={(a, b) => {
            if ((slots[a]!.row === 0) !== (slots[b]!.row === 0)) return say('El portero solo puede ir en la portería.');
            setSlots(slots.map((s, k) => (k === a ? { ...s, pid: slots[b]!.pid } : k === b ? { ...s, pid: slots[a]!.pid } : s)));
          }}
          onPut={(i, pid) => {
            if (slots[i]!.pid === null) return say('Con uno menos no puedes meter a otro: quita a alguien.');
            if (!was.has(pid) && ins.length >= left && was.has(slots[i]!.pid)) return say(left ? `Solo te quedan ${left}.` : 'No te quedan cambios.');
            setSlots(slots.map((s, k) => (k === i ? { ...s, pid } : s)));
          }}
          panel={<p className={`lhint ${err ? 'bad' : ''}`}>{err ?? (selP ? ('slot' in sel! ? `${selP.short}: toca quién entra, o con quién se cambia el sitio.` : `${selP.short}: toca a quién sustituye.`) : 'Arrastra a un suplente sobre quien sale (mantén pulsado un instante), o toca uno y luego el otro.')}</p>}
        />
      </div>
      <footer>
        {ins.length > 0 && <div className="subline">{ins.map((i, k) => <span key={i}><b className="good">↑ {name(i)}</b> <span className="bad">↓ {name(outs[k] ?? 0)}</span></span>)}</div>}
        <div className="row">
          <button className="sec" onClick={() => { setSlots(slots0); setSel(null); setErr(null); }} disabled={!ins.length && !moved}>Deshacer</button>
          <button className="grow" onClick={confirm} disabled={!ins.length && !moved}>{ins.length ? `Hacer ${ins.length === 1 ? 'el cambio' : `los ${ins.length} cambios`}` : moved ? 'Aplicar colocación' : 'Sin cambios'}</button>
        </div>
      </footer>
    </div>
  );
}
function emptySlotRole(row: number, col: number, role: string, pos: string): string {
  void row; void col;
  return ROLE[role]?.pos.includes(pos as never) ? role : defaultRole(pos as never);
}

const EV_ICON: Record<string, string> = { goal: '⚽', shot_saved: '🧤', save_big: '🧤', shot_wide: '↗', shot_blocked: '⛔', post: '🥅', corner: '⛳', yellow: '🟨', red: '🟥', sub: '🔁', offside: '🚩', injury: '🚑', half: '⏸', full: '🏁', penalty: '❗', pen_miss: '✖', freekick: '🎯', tactic: '📋', kickoff: '▶', info: 'ℹ', foul: '·', chance: '!' };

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
            <div className="dual"><i className="l" style={{ width: `${(nx / Math.max(1e-9, nx + ny)) * 100}%`, background: barColor(match.teams[0].kit.shirt) }} /><i className="r" style={{ width: `${(ny / Math.max(1e-9, nx + ny)) * 100}%`, background: barColor(match.teams[1].kit.shirt) }} /></div>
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


function LiveTactics({ game, me }: { game: LiveGame; me: 0 | 1 }) {
  const m = game.match;
  const I = m.tactic[me].instr;
  const [draft, setDraft] = useState<Partial<Instructions>>({});
  const t = useRef(0);
  // los deslizadores se aplican al soltar (un pelín después), no a cada paso
  const set = (o: Partial<Instructions>, now = false) => {
    const d = { ...draft, ...o };
    setDraft(d);
    clearTimeout(t.current);
    t.current = window.setTimeout(() => { game.act({ k: 'apply', iv: { team: me, instr: d } }); setDraft({}); }, now ? 0 : 350);
  };
  const v = { ...I, ...draft };
  const changeFormation = (f: string) => {
    const players: SquadPlayer[] = m.onPitch[me].map((i) => m.P[i]!).map((p) => ({ id: p.info.id, short: p.info.short, positions: p.info.positions, attrs: p.info.attrs, foot: p.info.foot, weak_foot: p.info.weak_foot, ovr: p.info.ovr, condition: p.energy, available: true, nationality: 'ES' }));
    game.act({ k: 'reform', t: { ...m.tactic[me], formation: f, slots: pickLineup(emptySlots(f), players) } });
  };
  return (
    <section>
      <h3>Formación</h3>
      <div className="fchips">{(FORMATION_NAMES.includes(m.tactic[me].formation) ? FORMATION_NAMES : [m.tactic[me].formation, ...FORMATION_NAMES]).map((f) => <button key={f} className={f === m.tactic[me].formation ? 'on' : ''} onClick={() => f !== m.tactic[me].formation && changeFormation(f)}>{f}</button>)}</div>
      <p className="small muted">Tu entrenador recoloca a los que están en el campo donde mejor rinden. Para mover a uno concreto, usa Cambios.</p>
      <h3>Mentalidad</h3>
      <div className="seg five">{['Muy def.', 'Defensiva', 'Normal', 'Ofensiva', 'Muy of.'].map((l, i) => <button key={l} className={v.mentality === i + 1 ? 'on' : ''} onClick={() => set({ mentality: i + 1 }, true)}>{l}</button>)}</div>
      <Slider label="Presión" v={v.press} lo="Bloque bajo" hi="Presión alta" onChange={(x) => set({ press: x })} />
      <Slider label="Línea defensiva" v={v.line} lo="Hundida" hi="Adelantada" onChange={(x) => set({ line: x })} />
      <Slider label="Estilo de pase" v={v.passing} lo="Toque corto" hi="Directo" onChange={(x) => set({ passing: x })} />
      <Slider label="Ritmo" v={v.tempo} lo="Pausado" hi="Rápido" onChange={(x) => set({ tempo: x })} />
      <Slider label="Amplitud" v={v.width} lo="Estrecho" hi="Ancho" onChange={(x) => set({ width: x })} />
      <Slider label="Centros" v={v.crosses} lo="Pocos" hi="Muchos" onChange={(x) => set({ crosses: x })} />
      <label className="row"><input type="checkbox" checked={v.counter} onChange={(e) => set({ counter: e.target.checked }, true)} /> Contragolpe al robar</label>
      <label className="row"><input type="checkbox" checked={v.offside} onChange={(e) => set({ offside: e.target.checked }, true)} /> Tirar el fuera de juego</label>
      <label className="row"><input type="checkbox" checked={v.timeWasting} onChange={(e) => set({ timeWasting: e.target.checked }, true)} /> Perder tiempo si ganamos</label>
    </section>
  );
}
