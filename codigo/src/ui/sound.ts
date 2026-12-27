/** Ambiente del estadio generado al vuelo (ruido filtrado): murmullo, uy, gol y silbato. */
let ctx: AudioContext | null = null;
let master: GainNode, crowd: GainNode, band: BiquadFilterNode, noise: AudioBuffer;
let on = false;
let agua: GainNode | null = null, llueve = 0;
function setup() {
  ctx = new AudioContext();
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = noise.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.12; d[i] = b * (0.8 + 0.2 * Math.sin(i / 9000)); }
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  crowd = ctx.createGain();
  crowd.gain.value = 0.25;
  band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 480;
  band.Q.value = 0.5;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  s.connect(band).connect(crowd).connect(master);
  s.start();
  // la lluvia: el mismo ruido, solo lo agudo
  const r = ctx.createBufferSource(), hp = ctx.createBiquadFilter(); agua = ctx.createGain(); agua.gain.value = llueve;
  r.buffer = noise; r.loop = true; r.playbackRate.value = 1.9; hp.type = 'highpass'; hp.frequency.value = 2600; r.connect(hp).connect(agua).connect(master); r.start();
}
function swell(g: number, up: number, hold: number, down: number, freq: number) {
  if (!ctx || !on) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
  s.buffer = noise;
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = 0.7;
  f.frequency.setValueAtTime(freq * 0.8, t);
  f.frequency.linearRampToValueAtTime(freq, t + up);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + up);
  a.gain.setValueAtTime(g, t + up + hold);
  a.gain.exponentialRampToValueAtTime(0.001, t + up + hold + down);
  s.connect(f).connect(a).connect(master);
  s.start(t);
  s.stop(t + up + hold + down + 0.1);
}
export const sound = {
  get on() { return on; },
  /** Cuánto llueve (0 a 1). */
  rain(k: number) { llueve = k; if (ctx && agua) agua.gain.setTargetAtTime(k, ctx.currentTime, 0.4); },
  toggle(v: boolean) {
    on = v;
    try {
      if (v && !ctx) setup();
      if (ctx) { void ctx.resume(); master.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.15); }
    } catch { on = false; }
  },
  mute(m: boolean) { if (ctx && on) master.gain.setTargetAtTime(m ? 0.08 : 0.5, ctx.currentTime, 0.3); },
  stop() { if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.2); },
  level(danger: number) { if (ctx && on) { crowd.gain.setTargetAtTime(0.2 + danger * 0.5, ctx.currentTime, 0.6); band.frequency.setTargetAtTime(430 + danger * 260, ctx.currentTime, 0.8); } },
  goal(mine: boolean) { swell(mine ? 2.4 : 1.3, 0.25, mine ? 3 : 1.4, mine ? 4 : 2.5, mine ? 820 : 620); },
  ooh() { swell(1.1, 0.18, 0.25, 1.1, 560); },
  whistle(n: number) {
    if (!ctx || !on) return;
    const k = Math.max(1, Math.round(n));
    for (let i = 0; i < k; i++) {
      const t = ctx.currentTime + i * 0.42, len = i === k - 1 && k > 1 ? 0.7 : 0.28;
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), a = ctx.createGain();
      o.type = 'square';
      o.frequency.value = 2650;
      lfo.frequency.value = 38;
      lg.gain.value = 130;
      lfo.connect(lg).connect(o.frequency);
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(0.05, t + 0.02);
      a.gain.setValueAtTime(0.05, t + len);
      a.gain.linearRampToValueAtTime(0, t + len + 0.05);
      o.connect(a).connect(master);
      o.start(t); lfo.start(t); o.stop(t + len + 0.1); lfo.stop(t + len + 0.1);
    }
  },
};
