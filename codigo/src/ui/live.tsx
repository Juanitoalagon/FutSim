/**
 * Partido en directo: presentación de los onces, el partido desde arriba (solo las jugadas que importan o
 * entero), repeticiones, cambios con arrastrar, táctica y tu entrenador.
 */
import { useBack } from './back';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import type { Match, MatchEvent } from '../core/engine';
import type { LivePrep } from '../core/game';
import { gkKitsOf } from '../core/clubs';
import { FORMATION_NAMES, type Instructions, type SquadPlayer, PLANS, bestRole, changeFormation, guessFormation, slotPos, sortBench } from '../core/tactics';
import { type BoardCam, type BoardShow, BoardView, SHOW0, isBoard } from './board';
import { type Auto, LiveGame, type LiveOpts, type Speed, clearLive, savedLive, savedPrep } from './livegame';
import { sound } from './sound';
import { CAMARAS } from './camaras';
import { CLIMA } from '../core/weather';
import { type BP, type CardTeam, LineupBoard, type Pick, ReadBoard, RolePicker, TeamSheet, swapPids } from './pitch';
import { MENTAL, Slider } from './tactics';
import { FitBox, type RivalView } from './fitbox';
import { PlanChips, ShapePicker, ShapeQuick } from './shapes';
import type { VistaBloques as Vista3D } from './bloques/vista';
import { profile } from '../core/fit';
import { scout } from '../core/plan';
import { EV_ICON, Icon, barColor, Loading, Rating, Shirt, Tabs, f1, f2, notifyChange, posEs, usePersist } from './kit';

export function LiveScreen({ fixtureId, onDone }: { fixtureId: number; onDone: (saved: boolean) => void }) {
  const [game, setGame] = useState<LiveGame | null>(null);
  const [resumed, setResumed] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [prog, setProg] = useState<number | null>(null);
  const [opts] = usePersist<LiveOpts>('live3', { speed: 1, mode: 'resumen', minutes: 5, replays: true });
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

type TabK = 'feed' | 'tac' | 'stats' | 'rat' | 'riv';
type Tip = ReturnType<Match['advice']>[number];
function LiveMatch({ game, resumed, onDone }: { game: LiveGame; resumed: boolean; onDone: (saved: boolean) => void }) {
  const { prep, me } = game;
  const m = game.match;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const gapClock = useRef<HTMLElement>(null);
  const [, setTick] = useState(0);
  const redraw = useCallback(() => setTick((x) => x + 1), []);
  const [intro, setIntro] = useState<number>(resumed || game.started ? -1 : 0);
  const [ready, setReady] = useState(false);
  const [cam0, setCam] = usePersist<BoardCam>('cam3', 'top');
  const cam: BoardCam = isBoard(cam0) ? cam0 : 'top';
  const grandeRef = useRef(false);
  const camRef = useRef(cam), introRef = useRef(intro);
  camRef.current = cam; introRef.current = intro;
  /** Muñecos en 3D o chapas vistas desde arriba. */
  const [look, setLook] = usePersist<'3d' | 'chapas'>('liveLook', '3d');
  /** Muñecos a escala real o más grandes. */
  const [grande, setGrande] = usePersist<boolean>('liveGrande', false);
  const [cams, setCams] = useState(false);
  const camList: [string, string, string][] = look === '3d' ? CAMARAS : CAMARAS.filter(([k]) => ['top', 'topfull', 'topup'].includes(k));
  const cl = CLIMA[m.clima];
  grandeRef.current = grande;
  useEffect(() => { const v = game.view as (BoardView | Vista3D | null); if (v && !('is2d' in v)) { v.grande = grande; v.snapCamera(); game.redraw(); } }, [grande, game]);
  useEffect(() => { sound.rain(m.clima === 'lluvia' ? 0.1 : m.clima === 'diluvio' ? 0.2 : 0); return () => sound.rain(0); }, [m]);
  const [names, setNames] = usePersist<boolean>('liveLabels', true);
  const [snd, setSnd] = usePersist<boolean>('liveSound', false);
  const [opts, setOpts] = usePersist<LiveOpts>('live3', game.opts);
  const [show, setShow] = usePersist<BoardShow>('boardShow2', SHOW0);
  const showRef = useRef(show);
  showRef.current = show;
  const [fps, setFps] = usePersist<60 | 30>('liveFps', 60);
  const fpsRef = useRef(fps);
  fpsRef.current = fps;
  const [tab, setTab] = useState<TabK>('feed');
  const [subs, setSubs] = useState(false);
  const [gear, setGear] = useState(false);
  const [plans, setPlans] = useState(false);
  /** Lo que hace solo tu entrenador: de base, los cambios y la táctica. */
  const [auto, setAuto] = usePersist<Auto>('liveAuto', true);
  const pickAuto = (v: Auto) => { setAuto(v); game.act({ k: 'ai', v }); };
  const [exit, setExit] = useState(false);
  /** Cartel del descanso o del final, en medio de la pantalla. */
  const [card, setCard] = useState<'open' | 'closed'>('open');
  useEffect(() => { if (game.playing) setCard('open'); }, [game.playing]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [advice, setAdvice] = useState<ReturnType<Match['advice']>>([]);
  const adviceAt = useRef(-1);
  /** Consejos que ya se han enseñado encima del campo (o que has quitado). */
  const seenTips = useRef(new Set<string>());
  const [tip, setTip] = useState<Tip | null>(null);
  /** Hace lo que propone tu entrenador: los cambios esperan a que pare el juego. */
  const doTip = (a: Tip): string | null => {
    const iv = a.iv!, T = m.tactic[me];
    seenTips.current.add(a.text);
    setTip(null);
    let e: string | null;
    if (iv.sub) {
      e = game.act({ k: 'order', o: { subs: [[iv.sub.out, iv.sub.in]], t: iv.slots ? { ...T, slots: iv.slots, formation: guessFormation(iv.slots) } : null } });
      if (!e && iv.instr) game.act({ k: 'apply', iv: { team: me, instr: iv.instr } });
      if (!e && m.orders[me]) e = 'El cambio se hará en cuanto pare el juego';
    } else e = game.act({ k: 'apply', iv });
    setAdvice(m.advice(me).slice(0, 4));
    return e;
  };

  /* el campo y el bucle de dibujo */
  useEffect(() => {
    let raf = 0, last = performance.now(), off = false, stop = () => {};
    const c = canvas.current!;
    const boot = (v: BoardView | Vista3D) => {
    v.cam = introRef.current >= 0 ? 'orbit' : camRef.current;
    v.labels = names;
    v.show = showRef.current;
    if (!('is2d' in v)) v.grande = grandeRef.current;
    game.attach(v);
    const ro = new ResizeObserver(() => { v.resize(); game.redraw(); });
    ro.observe(c);
    setReady(true);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const ms = now - last;
      // a 60 imágenes por segundo sobra aunque la pantalla vaya a 120: el móvil se calienta menos
      if (ms < 1000 / fpsRef.current - 3) return;
      last = now;
      if (document.hidden) return;
      game.frame(Math.min(0.1, ms / 1000));
      if (game.playing && clock.current) clock.current.textContent = m.minute();
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      game.view = null;
      v.dispose();
    };
    };
    const flat = () => { if (off) return; setLook('chapas'); setMsg('Este móvil no puede con el 3D: seguimos con las chapas.'); };
    if (look === '3d') {
      // el 3D va en un trozo aparte: solo se carga al entrar en un partido
      import('./bloques/vista').then((M) => { if (off) return; if (!M.hay3d()) return flat(); stop = boot(new M.VistaBloques(c, m, { me, night: prep.night, aforo: prep.capacity, onFail: flat })); }).catch(flat);
    } else stop = boot(new BoardView(c, m, { me, night: prep.night }));
    return () => { off = true; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, look]);

  useEffect(() => {
    game.onChange = () => {
      if (Math.floor(m.t / 300) !== adviceAt.current || game.halfTime) { adviceAt.current = Math.floor(m.t / 300); if (!m.finished) {
        const l = m.advice(me).slice(0, 4), a = m.teams[me].ai ? (m.onlySubs[me] ? 'cambios' : true) : false;
        setAdvice(l);
        // si algo es cosa tuya y corre prisa, se avisa encima del campo, donde estás mirando
        const n = a === true ? undefined : l.find((x) => x.iv && x.prio >= 4 && (a === false || x.kind !== 'sub') && !seenTips.current.has(x.text));
        setTip(n ?? null);
      } }
      redraw();
    };
    game.onClock = () => { const t = m.minute(); if (clock.current) clock.current.textContent = t; if (gapClock.current) gapClock.current.textContent = t; };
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
  useEffect(() => { const v = game.view as (BoardView | Vista3D | null); if (v) { v.show = show; game.redraw(); } }, [show, game]);
  useEffect(() => { sound.mute(!game.playing); }, [game.playing]);

  /* presentación: un once, el otro y a jugar */
  const start = useCallback(() => {
    if (!game.started) game.act({ k: 'ai', v: auto });
    setIntro(-1);
    if (snd) sound.toggle(true);
    if (game.view) { game.view.cam = cam; game.view.snapCamera(); }
    sound.whistle(1);
    game.play();
  }, [game, cam, snd, auto]);
  // en las alineaciones, atrás vuelve a la anterior y desde la primera se sale
  const introBack = useCallback(() => { if (intro === 1) setIntro(0); else onDone(false); }, [intro, onDone]);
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
    if (intro === 1) { setIntro(0); return false; }
    if (intro === 0 || !game.started) { onDone(false); return; }
    game.pause();
    setExit(true);
    return false;
  });
  useBack(gear, () => setGear(false));
  useBack(plans, () => setPlans(false));
  useBack(subs, () => setSubs(false));
  useBack(exit, () => setExit(false));
  useBack((m.finished || game.halfTime) && card === 'open' && intro < 0, () => setCard('closed'));
  useBack(!!game.replay, () => game.endReplay());
  const speed: Speed = opts.speed > 2 && opts.mode === 'resumen' ? 2 : opts.speed === 4 ? 2 : opts.speed;
  useEffect(() => { if (speed !== game.opts.speed) game.set({ speed }); }, [speed, game]);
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
    <div className={`live ${intro >= 0 ? 'presenting' : ''} ${cam === 'topup' ? 'upright' : ''}`}>
      <div className="stagew" ref={stage}>
        {intro < 0 && (
          <div className="bug">
            <span className="bt"><i style={{ background: H.kit.shirt }} /><b>{H.short}</b></span>
            <strong>{game.score[0]}–{game.score[1]}</strong>
            <span className="bt r"><b>{A.short}</b><i style={{ background: A.kit.shirt }} /></span>
            <span className="ck" ref={clock}>{m.finished ? 'Final' : m.minute()}</span>
            {cl.what && !prep.agg && <em className="agg" title={cl.name} aria-label={cl.name}>{cl.icon}</em>}
            {prep.agg && <em className="agg">global {prep.agg[0] + game.score[0]}–{prep.agg[1] + game.score[1]}</em>}
          </div>
        )}
        <div className="stage">
          <canvas key={look} ref={canvas} className="pitch2d" style={cam === 'toplibre' && look === '3d' ? { touchAction: 'none' } : undefined} onClick={() => { if (game.view?.movido) { game.view.movido = false; return; } if (intro >= 0) nextIntro(); else if (gear) setGear(false); else if (cams) setCams(false); else game.toggle(); }} />
          <div className={`veil ${game.veil ? 'on' : ''}`} />
          <div className={`cut ${game.gap ? 'on' : ''}`}>
            <div><b ref={gapClock}>{m.minute()}</b>{game.gapInfo?.lines.map((l) => <p key={l}>{l}</p>)}{game.gapInfo?.next && <em>{game.gapInfo.next}</em>}</div>
          </div>
          {intro >= 0 ? (
            <div className="present" onClick={nextIntro}>
              {ready ? <TeamSheet key={intro} team={cards[intro as 0 | 1]} side={intro as 0 | 1} /> : <p className="loading3d">Preparando el campo…</p>}
              <div className="pbar"><button className="sec pback" onClick={(e) => { e.stopPropagation(); introBack(); }}>‹ Atrás</button><i className={intro === 0 ? 'on' : ''} /><i className={intro === 1 ? 'on' : ''} /><button onClick={(e) => { e.stopPropagation(); start(); }} disabled={!ready}>Empezar partido</button></div>
            </div>
          ) : (
            <>
              {game.replay && <div className="replbar"><button className="repl" onClick={() => game.endReplay()}>REPETICIÓN <small>{game.replay.label} · toca para saltar</small></button><button className="rcam" onClick={() => game.nextReplayCam()}>Cámara</button></div>}
              {!game.replay && (cams || (!game.gap && !(game.banner && !msg))) && (
                <div className={`camsel ${cams ? 'open' : ''}`}>
                  {cams && <div className="camlist" role="listbox" aria-label="Cámaras">{camList.map(([k, l, d]) => <button key={k} role="option" aria-selected={cam === k} className={cam === k ? 'on' : ''} onClick={() => { setCam(k as BoardCam); setCams(false); if (k === 'toplibre') setMsg('Arrastra para girar y pellizca para acercar'); }}><b>{l}</b><small>{d}</small></button>)}</div>}
                  <button className="cambtn" aria-expanded={cams} onClick={() => setCams(!cams)}><Icon n="cam" size={18} /><span>{camList.find(([k]) => k === cam)?.[1] ?? 'Cerca'}</span></button>
                </div>
              )}
              {!game.playing && !m.finished && !game.replay && !game.halfTime && <button className="bigplay" onClick={() => game.play()}><Icon n="play" /><span>{resumed && !game.playing ? 'Seguir' : 'Pausa'}</span></button>}
              {msg && !game.replay && <StageMsg key={msg} text={msg} onGone={() => setMsg(null)} />}
              {tip && !msg && !game.replay && !game.gap && !m.finished && (
                <div className="tipbar"><div><b>{tip.text}</b><small>{tip.why}</small></div><button onClick={() => setMsg(doTip(tip) ?? null)}>Hacerlo</button><button className="no" aria-label="Ahora no" onClick={() => { seenTips.current.add(tip.text); setTip(null); }}>✕</button></div>
              )}
              {m.orders[me] && !m.finished && <button className="waitsub" onClick={() => { game.act({ k: 'order', o: null }); setMsg('Cambio anulado'); }}>🔁 {m.orders[me]!.subs.length === 1 ? 'Cambio' : `${m.orders[me]!.subs.length} cambios`} al parar el juego <small>anular</small></button>}
              {game.banner && !msg && !game.replay && <EventBanner key={`${game.banner.t}${game.banner.kind}`} m={m} e={game.banner} me={me} onGone={() => { game.banner = null; redraw(); }} />}
            </>
          )}
        </div>
        {intro < 0 && (
          <div className="ctl">
            <button className="pp" aria-label={game.playing ? 'Pausa' : 'Seguir'} onClick={() => game.toggle()} disabled={m.finished}><Icon n={game.playing ? 'pause' : 'play'} /></button>
            <div className="spd" role="group" aria-label="Velocidad">
              {([1, 2, ...(opts.mode === 'entero' ? [8] : [])] as Speed[]).map((s) => <button key={s} className={speed === s ? 'on' : ''} onClick={() => change({ speed: s })}>x{s}</button>)}
            </div>
            <button className={`chg pl ${plans ? 'on' : ''}`} onClick={() => { setPlans(!plans); setGear(false); }} disabled={m.finished} aria-label="Planes rápidos"><i>{m.planOf[me] && m.planOf[me] !== 'mio' ? PLANS[m.planOf[me] as keyof typeof PLANS].icon : '📋'}</i><span>Plan</span>{advice.some((a) => a.iv) && !m.teams[me].ai && <em>!</em>}</button>
            <button className="chg" onClick={openSubs} disabled={m.finished} aria-label={`Equipo y cambios (quedan ${m.subsLeft[me]})`}><Icon n="swap" size={20} /><span>Equipo</span>{!m.finished && <em className={m.subsLeft[me] ? '' : 'none'}>{m.subsLeft[me]}</em>}</button>
            <button className="ib" aria-label="Ajustes del partido" onClick={() => { setGear(!gear); setPlans(false); }}><Icon n="gear" /></button>
            <button className="ib" aria-label="Pantalla completa" onClick={full}><Icon n="full" /></button>
          </div>
        )}
        {plans && intro < 0 && (
          <>
            <div className="gearback" onClick={() => setPlans(false)} />
            <div className="gearbox planbox">
              <h4>Cambiar el plan ahora</h4>
              <PlanChips now={m.planOf[me]} mine onPick={(k) => { game.act({ k: 'apply', iv: m.planIv(me, k) }); setPlans(false); }} />
              {(prep.presets ?? []).length > 0 && <div className="presets">{prep.presets.map((x) => <button key={x.name} onClick={() => { game.act({ k: 'apply', iv: m.presetIv(me, x.tactic) }); setPlans(false); setMsg(`«${x.name}»: ${x.tactic.formation}`); }}><b>{x.name}</b><small>{x.tactic.formation}</small></button>)}</div>}
              <p>{m.planOf[me] === 'mio' ? 'Juegas con la táctica que preparaste.' : m.planOf[me] ? PLANS[m.planOf[me] as keyof typeof PLANS].what : 'Táctica tocada durante el partido.'}</p>
              {auto !== true && advice.filter((a) => a.iv && (auto === false || a.kind !== 'sub')).slice(0, 2).map((a) => (
                <div key={a.text} className="advice"><div><b>{a.text}</b><div className="small muted">{a.why}</div></div><button className="small-btn" onClick={() => { setPlans(false); setMsg(doTip(a) ?? 'Hecho'); }}>Hacerlo</button></div>
              ))}
              <h4>Quién sube y quién baja</h4>
              <ShapeQuick slots={m.tactic[me].slots} I={m.tactic[me].instr} name={(id) => m.P.find((p) => p.info.id === id)?.info.short} onPick={(o) => { game.act({ k: 'apply', iv: { team: me, instr: o } }); redraw(); }} />
            </div>
          </>
        )}
        {gear && intro < 0 && (
          <>
            <div className="gearback" onClick={() => setGear(false)} />
            <div className="gearbox">
              <h4>Qué se ve</h4>
              <div className="seg"><button className={opts.mode === 'resumen' ? 'on' : ''} onClick={() => change({ mode: 'resumen', ...(opts.speed === 8 ? { speed: 2 as Speed } : {}) })}>Lo importante</button><button className={opts.mode === 'entero' ? 'on' : ''} onClick={() => change({ mode: 'entero' })}>Partido entero</button></div>
              {opts.mode === 'resumen' ? (
                <><h4>Duración a x1</h4><div className="seg">{[3, 5, 8, 12].map((x) => <button key={x} className={opts.minutes === x ? 'on' : ''} onClick={() => change({ minutes: x })}>{x} min</button>)}</div></>
              ) : <p>Los 90 minutos sin cortes: a x1, en tiempo real.</p>}
              <h4>Cómo se ve</h4>
              <div className="seg"><button className={look === '3d' ? 'on' : ''} onClick={() => setLook('3d')}>Muñecos 3D</button><button className={look === 'chapas' ? 'on' : ''} onClick={() => setLook('chapas')}>Chapas</button></div>
              <h4>Cámara</h4>
              <div className="seg camgrid">{camList.map(([k, l]) => <button key={k} className={cam === k ? 'on' : ''} onClick={() => setCam(k as BoardCam)}>{l}</button>)}</div>
              {look === '3d' && <><h4>Tamaño de los jugadores</h4><div className="seg"><button className={grande ? '' : 'on'} onClick={() => setGrande(false)}>Escala real</button><button className={grande ? 'on' : ''} onClick={() => setGrande(true)}>Grandes</button></div></>}
              <h4>Unir la defensa con una línea</h4>
              <div className="seg">{([['no', 'Nunca'], ['def', 'Si te atacan'], ['si', 'Siempre']] as [BoardShow['back'], string][]).map(([k, l]) => <button key={k} className={show.back === k ? 'on' : ''} onClick={() => setShow({ ...show, back: k })}>{l}</button>)}</div>
              <h4>Ayudas</h4>
              <label><input type="checkbox" checked={show.passes} onChange={(e) => setShow({ ...show, passes: e.target.checked })} /> Pases y tiros</label>
              <label><input type="checkbox" checked={!!show.runs} onChange={(e) => setShow({ ...show, runs: e.target.checked })} /> Flechas de los desmarques</label>
              <label><input type="checkbox" checked={show.offside} onChange={(e) => setShow({ ...show, offside: e.target.checked })} /> Marcar los fueras de juego</label>
              <label><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} /> Nombre de quien lleva el balón</label>
              <label><input type="checkbox" checked={show.allNames} onChange={(e) => setShow({ ...show, allNames: e.target.checked })} /> Nombres de todos</label>
              <label><input type="checkbox" checked={opts.replays} onChange={(e) => change({ replays: e.target.checked })} /> Repetir los goles (x1 y x2)</label>
              <label><input type="checkbox" checked={snd} onChange={(e) => { setSnd(e.target.checked); sound.toggle(e.target.checked); }} /> Sonido</label>
              <h4>Batería</h4>
              <div className="seg">{([[60, 'Fluido'], [30, 'Ahorro']] as [60 | 30, string][]).map(([k, l]) => <button key={k} className={fps === k ? 'on' : ''} onClick={() => setFps(k)}>{l}</button>)}</div>
            </div>
          </>
        )}
      </div>

      {intro < 0 && (
        <div className="livebody">
          <Timeline game={game} me={me} />
          {(m.finished || game.halfTime) && card === 'closed' && (
            <div className="row ftagain">
              {m.finished ? <button className="grow" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar y continuar'}</button> : <button className="grow" onClick={() => game.play()}>Seguir</button>}
              <button className="sec" onClick={() => setCard('open')}>Ver resumen</button>
            </div>
          )}
          {game.replays.length > 0 && (
            <div className="replist"><span>Repeticiones</span>{game.replays.map((g, i) => <button key={i} onClick={() => { game.pause(); game.startReplay(g); stage.current?.scrollIntoView({ block: 'start' }); }}>{g.kind === 'goal' ? '⚽' : '◎'} {g.label.split(' ')[0]}</button>)}</div>
          )}
          <Tabs value={tab} onChange={setTab} small options={[['feed', 'Partido'], ['tac', 'Táctica'], ['riv', 'Rival'], ['rat', 'Notas'], ['stats', 'Datos']]} />
          {tab === 'feed' && (
            <>
              <Assistant prep={prep} advice={advice} auto={auto} setAuto={pickAuto} apply={(a) => setMsg(doTip(a) ?? 'Hecho')} game={game} me={me} />
              <section>
                <ul className="feed">
                  {game.shown.filter((e) => e.kind !== 'foul' || e.team === me).slice(-40).reverse().map((e, i) => (
                    <li key={i} className={`${e.kind} ${e.team === me ? 'mine' : e.team === -1 ? '' : 'rival'}`}>
                      <span className="t">{e.min}</span>
                      <span className="ic">{EV_ICON[e.kind] ?? '·'}</span>
                      <span>{e.text}{e.xg !== undefined && ['goal', 'shot_saved', 'save_big', 'shot_wide', 'post', 'shot_blocked'].includes(e.kind) ? <small className="muted"> · {Math.round(e.xg * 100)} % de ser gol</small> : null}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
          {tab === 'tac' && <LiveTactics game={game} me={me} openBoard={openSubs} />}
          {tab === 'riv' && <RivalTab game={game} me={me} coach={prep.coaches?.[1 - me] ?? null} />}
          {tab === 'stats' && <LiveStats match={m} />}
          {tab === 'rat' && <LiveRatings match={m} me={me} />}
          {!m.finished && (
            <div className="row">
              <button className="sec" onClick={() => { game.pause(); setExit(true); }}>Salir del partido</button>
            </div>
          )}
        </div>
      )}
      {intro < 0 && (m.finished || game.halfTime) && card === 'open' && !subs && !exit && !game.replay && (
        <div className="modal ftmodal" onClick={() => setCard('closed')}>
          <div className="modal-card ftbox" onClick={(e) => e.stopPropagation()}>
            <h3>{m.finished ? 'Final' : m.half === 2 ? 'Descanso' : 'Prórroga'}</h3>
            <div className="ftline"><span><Shirt kit={H.kit} size={44} />{H.name}</span><strong>{game.score[0]}–{game.score[1]}</strong><span><Shirt kit={A.kit} size={44} />{A.name}</span></div>
            {prep.agg && <p className="small">Global: {prep.agg[0] + game.score[0]}–{prep.agg[1] + game.score[1]}</p>}
            {m.pens && <p className="small">Penaltis: {m.pens[0]}–{m.pens[1]}</p>}
            {(goals(0).length > 0 || goals(1).length > 0) && <div className="ftgoals small"><span>{scorers(m, goals(0)).map((t) => <div key={t}>{t}</div>)}</span><span>{scorers(m, goals(1)).map((t) => <div key={t}>{t}</div>)}</span></div>}
            <FtFacts match={m} />
            <div className="row">
              {m.finished ? <><button className="grow" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar y continuar'}</button><button className="sec" onClick={() => { setTab('stats'); setCard('closed'); }}>Estadísticas</button></> : <><button className="grow" onClick={() => game.play()}>Seguir</button><button className="sec" onClick={openSubs}>Hacer cambios</button></>}
            </div>
          </div>
        </div>
      )}
      {subs && <SubsSheet game={game} me={me} onClose={(t) => { setSubs(false); if (t !== null) { if (t) setMsg(t); game.play(); } }} />}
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
    </div>
  );
}

/** Goleadores con sus minutos juntos: «Pérez 2', 45'». */
function scorers(m: Match, ev: MatchEvent[]): string[] {
  const by = new Map<string, string[]>();
  for (const e of ev) { const n = m.P.find((p) => p.info.id === e.pid)?.info.short ?? ''; (by.get(n) ?? by.set(n, []).get(n)!).push(e.min); }
  return [...by].map(([n, t]) => `${n} ${t.join(', ')}`);
}
/** Lo justo para entender el partido: tres datos y el mejor. */
function FtFacts({ match }: { match: Match }) {
  const [a, b] = match.stats, tot = a.poss + b.poss || 1;
  const best = match.P.filter((p) => p.on || p.exitT !== null).map((p) => ({ p, v: match.finished ? p.st.rating : match.liveRating(p) })).sort((x, y) => y.v - x.v)[0];
  const rows: [string, string | number, string | number][] = [['Posesión', `${Math.round((a.poss / tot) * 100)} %`, `${Math.round((b.poss / tot) * 100)} %`], ['Tiros (a puerta)', `${a.shots} (${a.sot})`, `${b.shots} (${b.sot})`], ['Goles merecidos', f1(a.xg), f1(b.xg)]];
  return (
    <>
      <div className="ftfacts">{rows.map(([l, x, y]) => <div key={l}><b>{x}</b><small>{l}</small><b>{y}</b></div>)}</div>
      {best && <p className="ftbest"><span>⭐ {best.p.info.short}</span> <small className="muted">{match.teams[best.p.team].short}</small> <Rating v={best.v} /></p>}
    </>
  );
}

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
  const [form, setForm] = useState({ f: base.formation, memo: base.memo });
  const [sel, setSel] = useState<Pick | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const bp = useMemo(() => {
    const out = new Map<number, BP>();
    for (const p of m.P) {
      if (p.team !== me) continue;
      const gone = p.exitT !== null || p.sentOff;
      out.set(p.info.id, { id: p.info.id, short: p.info.short, positions: p.info.positions, attrs: p.info.attrs, foot: p.info.foot, weak_foot: p.info.weak_foot, ovr: Math.round(p.info.ovr), condition: Math.round(p.energy), available: !gone, nationality: p.info.nat ?? 'ES', shirt: p.info.shirt, note: p.on || p.exitT !== null ? m.liveRating(p) : undefined, tag: `${p.sentOff ? '🟥' : p.yellow ? '🟨' : ''}${p.injured ? '🚑' : ''}${gone && !p.sentOff ? '(ya ha salido)' : ''}` || undefined, locked: gone ? 'fuera' : undefined });
    }
    for (const p of game.prep.notCalled ?? []) out.set(p.id, { ...(p as unknown as SquadPlayer), shirt: p.shirt, available: false, tag: p.injury > 0 ? '🚑' : p.ban > 0 ? '⛔' : undefined });
    return out;
  }, [m, me, game]);
  const was = new Set(slots0.map((s) => s.pid)), now = new Set(slots.map((s) => s.pid));
  const outs = slots0.map((s) => s.pid).filter((x): x is number => x !== null && !now.has(x));
  const ins = slots.map((s) => s.pid).filter((x): x is number => x !== null && !was.has(x));
  const marks = new Map<number, 'in' | 'out'>([...ins.map((x) => [x, 'in'] as const), ...outs.map((x) => [x, 'out'] as const)]);
  const benchIds = sortBench(m.bench[me].map((i) => m.P[i]!.info.id), (id) => bp.get(id)).filter((id) => !now.has(id));
  const recs = useMemo(() => m.advice(me).filter((a) => a.iv).slice(0, 4), [m, me]);
  /** Pone la recomendación en la pizarra para verla antes de confirmar. */
  const tryRec = (iv: NonNullable<(typeof recs)[number]['iv']>) => {
    if (iv.instr && !iv.slots && !iv.sub) { game.act({ k: 'apply', iv }); return onClose('Hecho'); }
    if (iv.instr) game.act({ k: 'apply', iv: { team: me, instr: iv.instr, plan: iv.plan } });
    if (iv.slots) { setSlots(iv.slots.map((s) => ({ ...s }))); setForm({ ...form, f: guessFormation(iv.slots) }); }
    setSel(null);
    setErr(null);
  };
  const goneIds = m.P.filter((p) => p.team === me && !p.on && p.exitT !== null).map((p) => p.info.id);
  const bench = [...outs, ...benchIds.filter((x) => !outs.includes(x)), ...goneIds];
  const moved = slots.some((s, i) => { const o = slots0[i]!; return s.row !== o.row || s.col !== o.col || s.role !== o.role || (s.pid !== o.pid && (s.pid === null || was.has(s.pid))); });
  const left = m.subsLeft[me];
  const name = (id: number) => bp.get(id)?.short ?? '';
  const say = (t: string) => { setErr(t); return undefined; };
  const selP = sel ? bp.get('pid' in sel ? sel.pid : slots[sel.slot]?.pid ?? -1) : undefined;

  const confirm = () => {
    // primero los cambios (cada uno entra por uno que sale) y luego la colocación final
    const pair = ins.map((id) => { const i = slots.findIndex((s) => s.pid === id); const o = slots0[i]!.pid; return [o !== null && outs.includes(o) ? o : null, id] as [number | null, number]; });
    const free = outs.filter((o) => !pair.some((p) => p[0] === o));
    for (const p of pair) p[0] ??= free.shift() ?? null;
    const subs = pair.filter((p): p is [number, number] => p[0] !== null), t = { ...m.tactic[me], formation: form.f, memo: form.memo, slots };
    const e = game.act({ k: 'order', o: { subs, t } });
    if (e) return setErr(e);
    // de los cambios ya avisa el rótulo del partido
    onClose(m.orders[me] ? 'Se hará en cuanto pare el juego' : ins.length ? '' : 'Colocación cambiada');
  };

  const toFormation = (f: string) => {
    const t = changeFormation({ ...m.tactic[me], slots, formation: form.f, memo: form.memo }, f, slots.filter((s) => s.pid !== null).map((s) => bp.get(s.pid!)!));
    setSlots(t.slots.map((s) => ({ ...s, pid: s.pid })));
    setForm({ f, memo: t.memo });
    setSel(null);
    setErr(null);
  };

  return (
    <div className="sheet">
      <header>
        <div><h2>Equipo</h2><p>{left - ins.length > 0 ? `Te ${left - ins.length === 1 ? 'queda 1' : `quedan ${left - ins.length}`}` : 'No te quedan más'} · {m.finished ? 'Final' : m.minute()} · {game.score[0]}–{game.score[1]}</p></div>
        <button className="xbtn" aria-label="Cerrar" onClick={() => onClose(null)}>✕</button>
      </header>
      <div className="sheet-body">
        <PlanChips now={m.planOf[me]} mine onPick={(k) => { game.act({ k: 'apply', iv: m.planIv(me, k) }); onClose(''); }} />
        {m.orders[me] && <p className="small waitnote">Tienes {m.orders[me]!.subs.length === 1 ? 'un cambio pedido' : 'cambios pedidos'} para la próxima parada. Si confirmas otros, sustituyen a esos.</p>}
        {recs.length > 0 && !(m.teams[me].ai && !m.onlySubs[me]) && (
          <details className="recs" open>
            <summary>Lo que haría tu entrenador</summary>
            {recs.map((a) => <div key={a.text} className="advice"><div><b>{a.text}</b><div className="small muted">{a.why}</div></div><button className="small-btn" onClick={() => tryRec(a.iv!)}>{a.iv!.slots || a.iv!.sub ? 'Ver' : 'Hacerlo'}</button></div>)}
          </details>
        )}
        <div className="fchips">{(FORMATION_NAMES.includes(form.f) ? FORMATION_NAMES : [form.f, ...FORMATION_NAMES]).map((f) => <button key={f} className={f === form.f ? 'on' : ''} onClick={() => f !== form.f && toFormation(f)}>{f}</button>)}</div>
        <details className="recs">
          <summary>Quién sube y quién baja</summary>
          <ShapeQuick slots={slots} I={m.tactic[me].instr} name={name} onPick={(o) => { game.act({ k: 'apply', iv: { team: me, instr: o } }); setErr(null); setTick((x) => x + 1); }} />
        </details>
        <LineupBoard
          slots={slots} players={bp} bench={bench} rest={(game.prep.notCalled ?? []).map((p) => p.id)} restLocked kit={kit} gkKit={gkKitsOf(m.teams[0].kit, m.teams[1].kit)[me]} sel={sel} setSel={(p) => { setErr(null); setSel(p); }} marks={marks}
          onMove={(i, row, col) => {
            if ((row === 0) !== (slots[i]!.row === 0)) return say('El portero solo puede ir en la portería.');
            const next = slots.map((s, k) => (k === i ? { ...s, row, col, role: bestRole(s.pid !== null ? bp.get(s.pid) : undefined, slotPos({ row, col }), s.role) } : s));
            setSlots(next);
            setForm({ ...form, f: guessFormation(next) });
          }}
          onSwap={(a, b) => {
            if ((slots[a]!.row === 0) !== (slots[b]!.row === 0)) return say('El portero solo puede ir en la portería.');
            setSlots(swapPids(slots, a, b, bp));
          }}
          onPut={(i, pid) => {
            if (slots[i]!.pid === null) return say('Con uno menos: ponlo sobre quien sale y luego muévelo aquí.');
            if (!was.has(pid) && ins.length >= left && was.has(slots[i]!.pid)) return say(left ? `Solo te quedan ${left}.` : 'No te quedan cambios.');
            setSlots(slots.map((s, k) => (k === i ? { ...s, pid } : s)));
          }}
          panel={selP && 'slot' in sel! && !err ? (
            <div className="selbar">
              <div className="sbh"><b>{selP.short}</b><span className="muted small">{selP.positions.map(posEs).join(' · ')} · físico {Math.round(selP.condition)} %</span><button className="xbtn" aria-label="Cerrar" onClick={() => setSel(null)}>✕</button></div>
              <RolePicker p={selP} slot={slots[sel.slot]!} onPick={(role) => setSlots(slots.map((s, i) => (i === sel.slot ? { ...s, role } : s)))} />
              <p className="small muted">Toca una zona o a un compañero para moverlo, o a un suplente para cambiarlo.</p>
            </div>
          ) : <p className={`lhint ${err ? 'bad' : ''}`}>{err ?? (selP ? ('slot' in sel! ? `${selP.short}: toca quién entra, o con quién se cambia el sitio.` : `${selP.short}: toca a quién sustituye.`) : 'A la izquierda, la nota de hoy. Toca a quien sale y luego a quien entra.')}</p>}
        />
      </div>
      <footer>
        {ins.length > 0 && <div className="subline">{ins.map((i, k) => <span key={i}><b className="good">↑ {name(i)}</b> <span className="bad">↓ {name(outs[k] ?? 0)}</span></span>)}</div>}
        <div className="row">
          <button className="sec" onClick={() => { setSlots(slots0); setForm({ f: base.formation, memo: base.memo }); setSel(null); setErr(null); }} disabled={!ins.length && !moved}>Deshacer</button>
          <button className="grow" onClick={confirm} disabled={!ins.length && !moved}>{ins.length ? `Hacer ${ins.length === 1 ? 'el cambio' : `los ${ins.length} cambios`}` : moved ? 'Aplicar colocación' : 'Sin cambios'}</button>
        </div>
      </footer>
    </div>
  );
}

function LiveStats({ match }: { match: Match }) {
  const [a, b] = match.stats;
  const tot = a.poss + b.poss || 1;
  const rows: [string, number | string, number | string, number, number][] = [
    ['Posesión', `${Math.round((a.poss / tot) * 100)} %`, `${Math.round((b.poss / tot) * 100)} %`, a.poss, b.poss],
    ['Goles merecidos', f2(a.xg), f2(b.xg), a.xg, b.xg],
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
  const [tm, setTm] = useState<0 | 1>(me);
  const list = match.P.filter((p) => p.team === tm && (p.on || p.exitT !== null)).map((p) => ({ p, v: match.finished ? p.st.rating : match.liveRating(p) })).sort((a, b) => b.v - a.v);
  return (
    <section>
      <div className="seg">{([me, (1 - me)] as (0 | 1)[]).map((k) => <button key={k} className={tm === k ? 'on' : ''} onClick={() => setTm(k)}>{match.teams[k].name}</button>)}</div>
      <div className="lineup">
        {list.map(({ p, v }) => (
          <div key={p.i} className={`lrow ${p.on ? '' : 'off'}`}>
            <span className="num">{p.info.shirt}</span>
            <span className="pp">{posEs(p.pos)}</span>
            <span className="nm">{p.info.short}{p.st.goals ? ` ⚽${p.st.goals > 1 ? '×' + p.st.goals : ''}` : ''}{p.st.assists ? ` 🅰${p.st.assists > 1 ? '×' + p.st.assists : ''}` : ''}{p.st.yellow ? ' 🟨' : ''}{p.st.red ? ' 🟥' : ''}</span>
            <span className="small muted">{p.st.passes_ok}/{p.st.passes} pases</span>
            <Rating v={v} />
          </div>
        ))}
      </div>
    </section>
  );
}

function EventBanner({ m, e, me, onGone }: { m: Match; e: MatchEvent; me: 0 | 1; onGone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onGone, e.kind === 'goal' ? 3500 : 2200);
    return () => clearTimeout(t);
  }, [e, onGone]);
  const good = (e.team === me) === (e.kind === 'goal' || e.kind === 'post' || e.kind === 'penalty');
  if (e.kind === 'goal') {
    // el nombre bien grande y, debajo, cómo ha sido y de quién es el pase
    const nm = (id?: number) => m.P.find((p) => p.info.id === id)?.info.short, who = nm(e.pid) ?? '', as = nm(e.pid2);
    const how = e.text.slice(0, e.text.lastIndexOf('!')).replace(`¡GOL de ${who}`, '').trim();
    return <div className={`evbanner goal ${good ? 'good' : 'bad'}`}><span>⚽ ¡GOOOL de {who}!</span>{(how || as) && <small>{[how && how.charAt(0).toUpperCase() + how.slice(1), as && `Pase de ${as}`].filter(Boolean).join(' · ')}</small>}</div>;
  }
  return <div className={`evbanner ${e.kind} ${good ? 'good' : 'bad'}`}>{EV_ICON[e.kind]} {e.text}</div>;
}

function Assistant({ prep, advice, auto, setAuto, apply, game, me }: { prep: LivePrep; advice: Tip[]; auto: Auto; setAuto: (v: Auto) => void; apply: (a: Tip) => void; game: LiveGame; me: 0 | 1 }) {
  const match = game.match, name = prep.assistant?.name ?? 'Tu entrenador';
  const t = match.t / 60;
  const showChanges = t < 2 && prep.changes.length > 0;
  // lo que lleva él no se te pide a ti: solo se cuenta lo que ha hecho
  const list = auto === true ? [] : advice.filter((a) => auto === false || a.kind !== 'sub');
  const done = auto === false ? [] : game.shown.filter((e) => e.team === me && (e.kind === 'sub' || e.kind === 'tactic')).slice(-4).reverse();
  const a = match.stats[me].xg, b = match.stats[1 - me]!.xg;
  return (
    <section className="assist">
      <div className="ahead">
        <div>
          <b>{name}</b> <span className="muted small">· entrenador</span>
          <div className="small muted" style={{ marginTop: 6 }}>Lo que hace él solo:</div>
          <div className="seg">{([[true, 'Todo'], ['cambios', 'Cambios'], [false, 'Nada']] as [Auto, string][]).map(([k, l]) => <button key={l} className={auto === k ? 'on' : ''} onClick={() => setAuto(k)}>{l}</button>)}</div>
        </div>
      </div>
      {showChanges && <p className="small">Antes de empezar: {prep.changes.join('; ')}.</p>}
      {auto === true && <p className="small muted">{done.length ? 'Lo último que ha hecho:' : 'Él se encarga de los cambios y de la táctica. Aquí verás lo que vaya tocando.'}</p>}
      {auto === 'cambios' && done.length > 0 && <p className="small muted">Lo último que ha hecho:</p>}
      {done.map((e, i) => <div key={i} className="didit small"><span className="t">{e.min}</span><span>{EV_ICON[e.kind]} {e.text}</span></div>)}
      {auto !== true && list.length === 0 && t >= 1 && <p className="small muted">Ahora mismo no cambiaría nada.</p>}
      {list.map((x) => (
        <div key={x.text} className="advice">
          <div><b>{x.text}</b><div className="small muted">{x.why}</div></div>
          {x.iv && <button className="small-btn" onClick={() => apply(x)}>Hacerlo</button>}
        </div>
      ))}
      {t >= 5 && <p className="small muted">{Math.abs(a - b) < 0.25 ? 'Partido igualado.' : a > b ? 'Estamos generando más que ellos.' : 'Ellos están llegando más que nosotros.'} Goles merecidos: {f1(a)} – {f1(b)} · posesión {Math.round((match.stats[me].poss / Math.max(1, match.stats[0].poss + match.stats[1].poss)) * 100)} %</p>}
    </section>
  );
}

/** Aviso corto dentro del campo: abajo del todo no se veía. */
function StageMsg({ text, onGone }: { text: string; onGone: () => void }) {
  useEffect(() => { const t = setTimeout(onGone, 3200); return () => clearTimeout(t); }, [text, onGone]);
  return <div className="evbanner stmsg" role="status" onClick={onGone}>{text}</div>;
}

const lvl = (v: number, w: [string, string, string]) => (v < 40 ? w[0] : v > 60 ? w[2] : w[1]);
/** El rival: cómo está puesto, qué notas llevan, a qué juegan y todo lo que han ido cambiando. */
function RivalTab({ game, me, coach }: { game: LiveGame; me: 0 | 1; coach: string | null }) {
  const m = game.match, op = (1 - me) as 0 | 1, T = m.tactic[op], I = T.instr;
  const log = game.shown.filter((e) => e.team === op && (e.kind === 'tactic' || e.kind === 'sub')).reverse();
  const rows: [string, string][] = [
    ['Mentalidad', MENTAL[I.mentality - 1] ?? ''], ['Presión', lvl(I.press, ['Esperan atrás', 'Media', 'Arriba'])], ['Defensa', lvl(I.line, ['Hundida', 'A media altura', 'Adelantada'])],
    ['Balón', `${lvl(I.passing, ['En corto', 'Mixto', 'Directo'])}, ${lvl(I.tempo, ['pausado', 'ritmo normal', 'rápido'])}`], ['Entran por', { mix: 'Todos lados', left: 'Su izquierda', center: 'El centro', right: 'Su derecha' }[I.focus]], ['Al robar', I.counter ? 'Salen a la contra' : 'Se ordenan'],
  ];
  const man = m.man[op], two = m.two[op], nm = (i: number) => m.P[i]!.info.short;
  return (
    <section>
      <h3><Shirt kit={m.teams[op].kit} size={18} /> {m.teams[op].name} · {T.formation}</h3>
      {coach && <p className="small muted">Entrenador: {coach}</p>}
      <ReadBoard slots={T.slots.map((s, i) => ({ ...s, pid: m.onPitch[op].map((k) => m.P[k]!).find((p) => p.slot === i)?.info.id ?? null }))} kit={m.teams[op].kit} gk={gkKitsOf(m.teams[0].kit, m.teams[1].kit)[op]}
        players={new Map(m.P.filter((p) => p.team === op).map((p) => [p.info.id, { short: p.info.short, shirt: p.info.shirt, note: m.finished ? p.st.rating : m.liveRating(p), cond: Math.round(p.energy), tag: `${p.st.goals ? '⚽' : ''}${p.sentOff ? '🟥' : p.yellow ? '🟨' : ''}${p.usedSub ? '🔁' : ''}` }]))} />
      <div className="kvs">{rows.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      {man && <p className="small">Marcan al hombre a <b>{nm(man.to)}</b> con {nm(man.by)}.</p>}
      {two && <p className="small">Le hacen 2 contra 1 a <b>{nm(two.to)}</b>.</p>}
      <h4>Lo que han cambiado</h4>
      {log.length ? log.map((e, i) => <div key={i} className="didit small"><span className="t">{e.min}</span><span>{EV_ICON[e.kind]} {e.text}</span></div>) : <p className="small muted">De momento, nada: siguen como empezaron.</p>}
    </section>
  );
}

function LiveTactics({ game, me, openBoard }: { game: LiveGame; me: 0 | 1; openBoard: () => void }) {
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
  const other = (1 - me) as 0 | 1;
  const infos = (tm: 0 | 1) => m.onPitch[tm].map((i) => m.P[i]!.info);
  const hidden = useMemo(() => [...scout(profile(m.tactic[me], infos(me)), profile(m.tactic[other], infos(other)), m.teams[me].coach ?? 65, m.teams[other].clubId).blind], [m, me]);
  const rival: RivalView = { name: m.teams[other].name, prof: profile(m.tactic[other], infos(other)), hidden };
  const toForm = (f: string) => {
    const players: SquadPlayer[] = m.onPitch[me].map((i) => m.P[i]!).map((p) => ({ id: p.info.id, short: p.info.short, positions: p.info.positions, attrs: p.info.attrs, foot: p.info.foot, weak_foot: p.info.weak_foot, ovr: p.info.ovr, condition: p.energy, available: true, nationality: 'ES' }));
    game.act({ k: 'reform', t: changeFormation(m.tactic[me], f, players) });
  };
  return (
    <section>
      <FitBox t={{ slots: m.tactic[me].slots, instr: v }} squad={infos(me)} rival={rival} />
      <h3>Planes rápidos</h3>
      <PlanChips now={m.planOf[me]} mine onPick={(k) => { game.act({ k: 'apply', iv: m.planIv(me, k) }); }} />
      <h3>Formación</h3>
      <div className="fchips">{(FORMATION_NAMES.includes(m.tactic[me].formation) ? FORMATION_NAMES : [m.tactic[me].formation, ...FORMATION_NAMES]).map((f) => <button key={f} className={f === m.tactic[me].formation ? 'on' : ''} onClick={() => f !== m.tactic[me].formation && toForm(f)}>{f}</button>)}</div>
      <p className="small muted">Cada uno se queda en el puesto más parecido al suyo.</p>
      <button className="sec" onClick={openBoard}>Mover jugadores, roles y cambios</button>
      <ShapePicker kind="att" slots={m.tactic[me].slots} I={v} onPick={(o) => set(o, true)} />
      <ShapePicker kind="def" slots={m.tactic[me].slots} I={v} onPick={(o) => set(o, true)} />
      <h3>Mentalidad</h3>
      <div className="seg five">{MENTAL.map((l, i) => <button key={l} className={v.mentality === i + 1 ? 'on' : ''} onClick={() => set({ mentality: i + 1 }, true)}>{l}</button>)}</div>
      <Slider label="Presión" v={v.press} lo="Bloque bajo" hi="Presión alta" onChange={(x) => set({ press: x })} />
      <Slider label="Línea defensiva" v={v.line} lo="Hundida" hi="Adelantada" onChange={(x) => set({ line: x })} />
      <Slider label="Estilo de pase" v={v.passing} lo="Toque corto" hi="Directo" onChange={(x) => set({ passing: x })} />
      <Slider label="Ritmo" v={v.tempo} lo="Pausado" hi="Rápido" onChange={(x) => set({ tempo: x })} />
      <Slider label="Amplitud" v={v.width} lo="Estrecho" hi="Ancho" onChange={(x) => set({ width: x })} />
      <Slider label="Centros" v={v.crosses} lo="Pocos" hi="Muchos" onChange={(x) => set({ crosses: x })} />
      <div className="row"><span>Jugar por</span><Tabs value={v.focus} small onChange={(x) => set({ focus: x }, true)} options={[['mix', 'Mixto'], ['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']]} /></div>
      <label className="row"><input type="checkbox" checked={v.counter} onChange={(e) => set({ counter: e.target.checked }, true)} /> Contragolpe al robar</label>
      <label className="row"><input type="checkbox" checked={v.offside} onChange={(e) => set({ offside: e.target.checked }, true)} /> Tirar el fuera de juego</label>
      <label className="row"><input type="checkbox" checked={v.timeWasting} onChange={(e) => set({ timeWasting: e.target.checked }, true)} /> Perder tiempo si ganamos</label>
    </section>
  );
}
