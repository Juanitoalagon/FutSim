/**
 * Cabeza de los jugadores sin balón: adónde va cada uno en cada momento.
 *
 * En ataque el equipo ocupa el campo por líneas (la de atrás y la de arriba se mueven con el balón y las demás se
 * reparten entre medias), los dos más cercanos se ofrecen, alguien siempre guarda la espalda y cada uno busca, cerca de su
 * sitio, el punto donde está más libre. En defensa uno sale al balón, otro le cubre, los demás marcan a quien tienen
 * cerca o cierran su zona, y la línea de atrás se mueve junta.
 *
 * Todo se calcula en «coordenadas de ataque» del equipo: `ax` 0 es su portería y 105 la contraria.
 */
import type { Match, RP } from './engine';
import type { RoleDef } from './tactics';

const L = 105, W = 68, MID = W / 2;
const COL = [0.1, 0.3, 0.5, 0.7, 0.9];
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const hyp = (x: number, y: number) => Math.sqrt(x * x + y * y);
/** Interpola en una tabla de puntos [x, y]. */
function curve(x: number, t: readonly (readonly [number, number])[]): number {
  if (x <= t[0]![0]) return t[0]![1];
  for (let i = 1; i < t.length; i++) {
    const [x1, y1] = t[i]!;
    if (x <= x1) { const [x0, y0] = t[i - 1]!; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  }
  return t[t.length - 1]![1];
}
/** Dónde está la línea de atrás propia según lo avanzado que va el balón (con balón y sin él). */
const BACK_ATT = [[0, 9], [12, 14], [22, 20], [35, 28], [52, 38], [70, 51], [85, 60], [105, 63]] as const;
const BACK_DEF = [[0, 4.5], [8, 6], [16, 10], [25, 15], [35, 21.5], [50, 31], [65, 40], [80, 47], [105, 52]] as const;

/** Ajustes de la conducta colectiva (ver `scripts/ia.ts`). */
export const BRAIN = { runs: 0.23, press: 1, mark: 1, stick: 0.3, gap: 10, keepMark: 5 };

interface Man { p: RP; row: number; col: number; R: RoleDef; ax: number; ay: number; zx: number; zy: number; free: boolean }

export function think(m: Match, team: 0 | 1, attacking: boolean): void {
  if (attacking) attack(m, team);
  else defend(m, team);
}

function men(m: Match, team: 0 | 1): Man[] {
  const slots = m.tactic[team].slots;
  const out: Man[] = [];
  for (const i of m.onPitch[team]) {
    const p = m.P[i]!;
    if (p.pos === 'GK') continue;
    const s = slots[p.slot]!;
    out.push({ p, row: s.row, col: s.col, R: m.roleOf(p), ax: m.ax(team, p.x), ay: m.ay(team, p.y), zx: 0, zy: 0, free: true });
  }
  return out;
}
const go = (m: Match, team: 0 | 1, p: RP, ax: number, ay: number, urg: number, job: string, shape = true) => {
  p.tx = m.absX(team, ax);
  p.ty = m.absY(team, ay);
  p.urg = urg;
  p.shape = shape;
  p.job = job;
};

/* ============================ con balón ============================ */
function attack(m: Match, team: 0 | 1) {
  const I = m.tactic[team].instr;
  const [rx, ry] = m.ref();
  const b = m.ax(team, rx), by = m.ay(team, ry);
  // la forma del equipo sigue al balón con calma; los apoyos y desmarques, al momento
  const cb = m.ax(team, m.calmRef[0]), cby = m.ay(team, m.calmRef[1]), bay = cby / W;
  const off = m.offsideLine(team);
  const owner = m.ball === 'owned' && m.owner >= 0 && m.P[m.owner]!.team === team ? m.P[m.owner]! : null;
  const list = men(m, team);
  const prog = clamp((cb - 28) / 40, 0, 1), fin = clamp((cb - 62) / 18, 0, 1);
  const ment = I.mentality - 3;
  const since = m.t - m.possSince;
  // contragolpe: se acaba de robar y el rival no ha vuelto
  const ahead = m.defendersBehind(team, b);
  const fast = since < 8 && !m.dead && (I.counter ? ahead <= 6 : ahead <= 5) && b < 82;

  const back = curve(cb, BACK_ATT) + ment * 2.4 + (I.line - 50) * 0.05;
  const front = clamp(Math.min(off - 0.9, Math.max(cb + 15, 47 + cb * 0.24)), back + 16, 98.5);
  const span = front - back;

  // quién guarda: de los medios centro, el más defensivo (dos si se juega a guardar la ropa)
  const mids = list.filter((q) => (q.row === 2 || q.row === 3) && q.col >= 1 && q.col <= 3);
  const holdN = mids.length >= 3 && ment < 0 ? 2 : mids.length ? 1 : 0;
  const holders = new Set([...mids].sort((x, y) => (y.R.b.back - y.R.b.up + (y.row === 2 ? 0.45 : 0)) - (x.R.b.back - x.R.b.up + (x.row === 2 ? 0.45 : 0)) || x.p.i - y.p.i).slice(0, holdN).map((q) => q.p.i));
  const cbs = list.filter((q) => q.row === 1 && q.col >= 1 && q.col <= 3).length;
  const widthF = 0.86 + (I.width / 100) * 0.28;
  const sideB = cby < MID - 9 ? -1 : cby > MID + 9 ? 1 : 0;
  const strikers = list.filter((q) => q.row === 5).length;

  for (const q of list) {
    const { row, col, R } = q;
    const side = col === 0 ? -1 : col === 4 ? 1 : 0;
    const base = COL[col]!;
    let f: number, lat: number;
    if (row === 1 && !side) {
      // centrales: abiertos para salir jugando, juntos cuando el equipo está arriba
      f = 0;
      lat = 0.5 + (base - 0.5) * (1.35 - 0.45 * clamp((cb - 26) / 16, 0, 1)) + (bay - 0.5) * 0.2;
    } else if (side && row <= 2) {
      // laterales: sube el del lado del balón; el otro cierra
      const near = sideB === 0 || sideB === side;
      const three = cbs >= 3 ? 0.16 : 0;
      f = near ? 0.1 + prog * (0.3 + 0.55 * R.b.up) + three : 0.05 + prog * (0.1 + 0.3 * R.b.up) + three;
      const mate = list.find((w) => w.col === col && w.row >= 3);
      if (R.b.inside > 0.5) lat = 0.5 + side * 0.17;
      else if (mate && mate.R.b.inside < 0.5 && f > 0.45) lat = 0.5 + side * 0.33;
      else lat = 0.5 + side * (near ? 0.42 : 0.33 - fin * 0.08) * Math.min(1.08, widthF);
      // dobla al extremo cuando este la tiene por dentro
      if (owner && mate && owner === mate.p && R.b.up >= 0.6 && b > 52 && near) { f = clamp((b + 7 - back) / span, f, 1); lat = 0.5 + side * 0.44; }
    } else if (holders.has(q.p.i)) {
      f = 0.27 + 0.13 * fin;
      lat = 0.5 + (base - 0.5) * 0.5 + (bay - 0.5) * 0.32;
    } else if (side) {
      // banda: el del lado del balón da amplitud; el otro entra al segundo palo
      const near = sideB === 0 || sideB === side;
      f = (row >= 4 ? 0.86 : 0.62) + 0.1 * fin;
      const wide = 0.5 + side * (0.31 + 0.13 * R.b.wide - 0.12 * R.b.inside * fin) * widthF;
      lat = near ? wide - (sideB === 0 ? side * fin * (0.05 + 0.08 * R.b.inside) : 0) : 0.5 + side * (0.36 - 0.17 * fin) * widthF;
    } else if (row <= 3) {
      // el medio que sube: acompaña hasta la frontal
      f = (row === 2 ? 0.44 : 0.5) + 0.27 * fin;
      lat = 0.5 + (base - 0.5) * (col === 2 ? 1 : 1.05) + (bay - 0.5) * 0.28;
    } else if (row === 4) {
      f = 0.76 + 0.14 * fin;
      lat = 0.5 + (base - 0.5) + (bay - 0.5) * 0.3;
    } else {
      f = 1;
      lat = strikers > 1 ? 0.5 + (base - 0.5) * 0.75 + (bay - 0.5) * 0.2 : 0.5 + (bay - 0.5) * 0.22;
    }
    let d = back + span * f + (R.b.up - 0.5) * (row >= 2 && row <= 4 && !holders.has(q.p.i) ? 8 : row === 1 && !side ? 3 : 0) * prog - R.b.deep * (row === 5 ? 9 : 3);
    if (I.focus === 'left') lat -= 0.045;
    if (I.focus === 'right') lat += 0.045;
    if (fast && (row >= 4 || (row >= 2 && !holders.has(q.p.i) && R.b.up >= 0.5))) d = Math.max(d, Math.min(off - 0.6, b + (row >= 4 ? 20 : 4)));
    // los que no atacan el área esperan en la frontal
    if (row <= 3 && R.b.runs < 0.75) d = Math.min(d, 87);
    q.zx = clamp(d, 6, 99);
    q.zy = clamp(lat, 0.05, 0.95) * W;
  }

  /* el balón está en banda cerca del área: se reparten los palos, el punto de penalti y la frontal */
  if (b > 78 && Math.abs(by - MID) > 12 && !m.dead) {
    const s = by < MID ? -1 : 1;
    const spots: [number, number, string][] = [[99, MID - s * 5.5, 'segundo palo'], [95.5, MID + s * 0.5, 'punto'], [99.5, MID + s * 4, 'primer palo'], [88, MID + s * 3, 'frontal'], [92, MID - s * 9, 'pasillo']];
    const cand = list.filter((q) => q.p !== owner && !holders.has(q.p.i) && (q.row >= 4 || q.R.b.up >= 0.6 || (q.row === 3 && !q.col) || (q.row >= 2 && q.col >= 1 && q.col <= 3)));
    const taken = new Set<Man>();
    for (const [sx, sy, name] of spots) {
      let best: Man | null = null, bv = 1e9;
      for (const q of cand) {
        if (taken.has(q)) continue;
        // el área es de los de arriba; los medios, a la frontal
        const pen = name === 'frontal' ? (q.row >= 5 ? 16 : 0) : q.row >= 4 ? 0 : q.R.b.runs >= 0.7 ? 7 : 16;
        const v = hyp(q.ax - sx, q.ay - sy) + pen - (q.p.air > 8 && name !== 'frontal' ? 4 : 0);
        if (v < bv) { bv = v; best = q; }
      }
      if (!best || bv > 34) continue;
      taken.add(best);
      best.zx = Math.min(sx, Math.max(off - 0.5, 84));
      best.zy = sy;
      best.free = false;
      best.p.job = name;
    }
  }

  /* los dos más cercanos se ofrecen a media distancia */
  if (!m.dead || m.dead.kind === 'throw') {
    const near = list.filter((q) => q.p !== owner && q.free && !(q.row === 1 && q.col >= 1 && q.col <= 3 && b > 40)).map((q) => ({ q, d: hyp(q.zx - b, q.zy - by) - (q.p.near ? 4 : 0) })).sort((x, y) => x.d - y.d).slice(0, m.dead || fin > 0.5 ? 3 : 2);
    const want = m.dead ? 11 : 15 - 4 * fin;
    for (const q of list) q.p.near = false;
    for (const g of near) { g.q.p.near = true; g.d = hyp(g.q.zx - b, g.q.zy - by); }
    for (const { q, d } of near) if (d > want) { const k = Math.min(9, (d - want) * 0.45) / d; q.zx += (b - q.zx) * k; q.zy += (by - q.zy) * k; }
  }

  /* cada uno con su espacio: dos compañeros no ocupan el mismo sitio, ni se le echan encima al que la lleva */
  if (fin < 0.8 && !m.dead) spaceOut(list, owner, b, by);

  seeRivals(m, team);
  const carrierBusy = owner ? m.nearestOpp((1 - team) as 0 | 1, owner.x, owner.y) < 2 : true;
  let running = 0;
  for (const q of list) if (q.p.run > 0) running++;

  for (const q of list) {
    const p = q.p;
    if (p === owner) continue;
    p.rest = Math.max(0, p.rest - m.planDt);
    const receiving = m.flight && m.flight.to === p.i;
    if (receiving) continue;
    /* desmarques a la espalda */
    if (p.run > 0) {
      p.run -= m.planDt;
      const late = q.ax > off + 1 + (1 - p.c.positioning / 100) * 3.2;
      if (late || p.run <= 0 || (!owner && !m.flight)) { p.run = 0; p.rest = 3 + m.rng.next() * 4; } else {
        go(m, team, p, m.ax(team, p.runX), m.ay(team, p.runY), 1, 'desmarque', false);
        continue;
      }
    } else if (owner && !carrierBusy && p.rest <= 0 && running < 2 && b > 34 && (q.R.b.runs >= 0.45 || (fin > 0.4 && q.R.b.up >= 0.45)) && !holders.has(p.i) && (q.row >= 3 || (q.col === 0 || q.col === 4))) {
      const room = L - off, dc = hyp(q.ax - b, q.ay - by);
      if (q.ax > off - (q.row === 5 ? 7 : 14) && q.ax < off - 0.6 && room > 9 && dc < 42 && dc > 7 && q.ax > b - 4) {
        const rate = m.watched(p) * q.R.b.runs * BRAIN.runs * (q.row === 5 ? 0.65 : q.row === 4 ? 1.35 : 1.7) * (0.45 + (p.c.positioning * p.mt) / 100) * (0.85 + I.mentality * 0.05) * (0.74 + I.tempo / 192) * (fast ? 1.8 : 1);
        if (m.rng.chance(rate * m.planDt)) {
          // hacia el hueco más grande entre dos defensas
          let bestY = q.ay, bv = -1;
          for (let k = -2; k <= 2; k++) {
            const y = clamp(q.ay + k * 5 + (MID - q.ay) * 0.12, 5, W - 5), x = Math.min(98, off + 9);
            const v = m.nearestOpp((1 - team) as 0 | 1, m.absX(team, x), m.absY(team, y), true) - Math.abs(k) * 0.8 - Math.abs(y - MID) * 0.05;
            if (v > bv) { bv = v; bestY = y; }
          }
          p.run = 1.7 + m.rng.next() * 0.9;
          p.runX = m.absX(team, Math.min(99, off + 8 + m.rng.next() * 6));
          p.runY = m.absY(team, bestY);
          running++;
          // quien la lleva lo ve antes o después
          m.decideIn = Math.min(m.decideIn, 0.25 + (1 - (owner.c.vision * owner.mt) / 100) * 1.1);
          go(m, team, p, m.ax(team, p.runX), m.ay(team, p.runY), 1, 'desmarque', false);
          continue;
        }
      }
    }
    /* cerca de su sitio, el punto donde está más libre */
    if (q.free && (m.stepN + p.i * 3) % 10 < 2) bestSpot(q, list, b, by, off);
    const k = q.free ? 1 : 0;
    const tx = Math.min(q.zx + p.ox * k, off - 0.7), ty = clamp(q.zy + p.oy * k, 1.5, W - 1.5);
    const d = hyp(tx - q.ax, ty - q.ay);
    let u = d > 18 ? 0.92 : d > 10 ? 0.8 : d > 5 ? 0.66 : 0.5;
    // cuando el equipo llega arriba, los que suben lo hacen corriendo
    if (fin > 0.3 && d > 7 && tx > q.ax + 4 && !holders.has(p.i)) u = Math.max(u, 0.92);
    if (q.ax > off) u = Math.max(u, 0.85);
    if (!q.free) u = Math.max(u, 0.8);
    if (fast && (q.row >= 3 || d > 10)) u = Math.min(1, u + 0.18);
    go(m, team, p, tx, ty, u, q.free ? (holders.has(p.i) ? 'guarda' : q.row === 1 && q.col >= 1 && q.col <= 3 ? 'cierra' : 'apoyo') : p.job, u < 0.95);
  }
}

/** Separa los sitios de los compañeros que caen demasiado juntos (el del balón no se mueve). */
function spaceOut(list: Man[], owner: RP | null, b: number, by: number) {
  const G = BRAIN.gap;
  for (let it = 0; it < 3; it++) {
    for (let i = 0; i < list.length; i++) {
      const q = list[i]!;
      if (q.p === owner) continue;
      if (owner) {
        const dx = q.zx - b, dy = q.zy - by, d = hyp(dx, dy);
        if (d < G) { const k = ((G - d) / Math.max(1, d)) * 0.5; q.zx += dx * k; q.zy += (Math.abs(dy) < 0.5 ? (q.zy < MID ? -1 : 1) : dy) * k; }
      }
      for (let j = i + 1; j < list.length; j++) {
        const o = list[j]!;
        if (o.p === owner) continue;
        const dx = o.zx - q.zx, dy = o.zy - q.zy;
        if (Math.abs(dx) > G || Math.abs(dy) > G) continue;
        const d = hyp(dx, dy);
        if (d >= G) continue;
        // sobre todo de lado: las líneas se mantienen
        const w = ((G - d) / Math.max(1, d)) * 0.3, ey = Math.abs(dy) < 0.8 ? (o.col >= q.col ? 0.8 : -0.8) : dy;
        q.zy -= ey * w; o.zy += ey * w;
        q.zx -= dx * w * 0.5; o.zx += dx * w * 0.5;
      }
      q.zy = clamp(q.zy, 3, W - 3);
    }
  }
}

/* rivales en coordenadas del equipo que ataca, para no recalcularlos en cada punto que se mira */
const FX = new Float64Array(16), FY = new Float64Array(16), FR = new Float64Array(16);
let FN = 0;
function seeRivals(m: Match, team: 0 | 1) {
  FN = 0;
  for (const i of m.onPitch[(1 - team) as 0 | 1]) {
    const o = m.P[i]!;
    FX[FN] = m.ax(team, o.x);
    FY[FN] = m.ay(team, o.y);
    FR[FN++] = 1.4 + ((o.c.interceptions * o.mt) / 100) * 0.8;
  }
}
const SPOT: [number, number, number][] = [[0, 0, 0]];
for (let k = 1; k < 13; k++) { const r = k < 7 ? 1 : 1.9, a = (k * Math.PI) / 3 + (k >= 7 ? Math.PI / 6 : 0); SPOT.push([Math.cos(a) * r, Math.sin(a) * r, r]); }

/** Mira unos cuantos puntos alrededor de su sitio y se queda con el que deja mejor pase y menos marca. */
function bestSpot(q: Man, list: Man[], b: number, by: number, off: number) {
  const p = q.p, cb = q.row === 1 && q.col >= 1 && q.col <= 3, R1 = cb ? 3 : 4.5;
  let bo = 0, bp = 0, bv = -1e9, now = -1e9;
  for (let s = -1; s < SPOT.length; s++) {
    // primero, el sitio que ya tenía elegido: para cambiarlo, otro tiene que ser bastante mejor
    const ox = s < 0 ? p.ox : SPOT[s]![0] * R1, oy = s < 0 ? p.oy : SPOT[s]![1] * R1, r = s < 0 ? hyp(p.ox, p.oy) : SPOT[s]![2] * R1;
    const x = q.zx + ox, y = q.zy + oy;
    if (x > off - 0.6 || y < 2 || y > W - 2 || x > 100) continue;
    const dx = x - b, dy = y - by, l2 = dx * dx + dy * dy || 1, d = Math.sqrt(l2);
    // el rival más cercano y lo tapado que queda el pase, de una pasada
    let n2 = 49, t = 0;
    for (let i = 0; i < FN; i++) {
      const ex = FX[i]! - x, ey = FY[i]! - y, e2 = ex * ex + ey * ey;
      if (e2 < n2) n2 = e2;
      if (d < 38) {
        const u = ((FX[i]! - b) * dx + (FY[i]! - by) * dy) / l2;
        if (u < 0.05 || u > 1.05) continue;
        const px = FX[i]! - b - u * dx, py = FY[i]! - by - u * dy, reach = FR[i]! + u * d * 0.07, g2 = px * px + py * py;
        if (g2 < reach * reach) { const w = 1 - Math.sqrt(g2) / reach; if (w > t) t = w; }
      }
    }
    let crowd = 0;
    for (const o of list) { if (o === q) continue; const ex = o.ax - x, ey = o.ay - y, e2 = ex * ex + ey * ey; if (e2 < 81) crowd += 1 - Math.sqrt(e2) / 9; }
    if (d < 7) crowd += (7 - d) / 5;
    const lane = d < 38 ? 1 - t : 0.5;
    const v = 1.25 * (Math.sqrt(n2) / 7) + 0.95 * lane * (d < 26 ? 1 : 0.6) - 0.95 * crowd - r * 0.055 + (cb ? 0 : ox * 0.012) - hyp(ox - p.ox, oy - p.oy) * 0.03;
    if (s < 0) now = v;
    if (v > bv) { bv = v; bo = ox; bp = oy; }
  }
  if (bv < -1e8) { p.ox = 0; p.oy = 0; } else if (now < -1e8 || bv > now + BRAIN.stick) { p.ox = bo; p.oy = bp; }
}

/* ============================ sin balón ============================ */
function defend(m: Match, team: 0 | 1) {
  const opp = (1 - team) as 0 | 1;
  const I = m.tactic[team].instr;
  const [rx, ry] = m.ref();
  const b = m.ax(team, rx), by = m.ay(team, ry);
  const cb = b * 0.65 + m.ax(team, m.calmRef[0]) * 0.35, cby = m.ay(team, m.calmRef[1]) * 0.6 + by * 0.4, bay = cby / W;
  const list = men(m, team);
  const press = I.press / 100, compact = 0.6 + (I.compact / 100 - 0.5) * 0.55, brave = I.mentality - 3;
  const f = m.flight;
  // el rival que la tiene (o que la va a recibir)
  let c: RP | null = null;
  if (m.ball === 'owned' && m.owner >= 0 && m.P[m.owner]!.team === opp) c = m.P[m.owner]!;
  else if (f && f.to >= 0 && m.P[f.to]!.team === opp && f.kind !== 'shot') c = m.P[f.to]!;
  const cx = c ? (f ? b : m.ax(team, c.x)) : b, cy = c ? (f ? by : m.ay(team, c.y)) : by;
  const cvx = c && !f ? c.vx * m.dir(team) : 0, cvy = c && !f ? c.vy * m.dir(team) : 0;
  let nd = 99;
  for (const q of list) nd = Math.min(nd, hyp(q.ax - cx, q.ay - cy));

  /* altura de la línea: con el balón; si nadie aprieta a quien la lleva, un paso atrás */
  let line = curve(cb, BACK_DEF) + (I.line - 47) * 0.115 * clamp((b - 14) / 25, 0, 1);
  if (b > 26 && c && c.pos !== 'GK') {
    if (nd > 4) line -= 2.2 * clamp(press * 1.7, 0.2, 1);
    // si alguien arranca a la espalda, la línea recula con él
    for (const i of m.onPitch[opp]) if (m.P[i]!.run > 0 && m.ax(team, m.P[i]!.x) < line + 9) { line -= 2.5; break; }
  }
  // tirar el fuera de juego: la línea sale a la vez cuando el balón va hacia atrás o quien lo lleva está apretado
  if (I.offside && b > 24 && c && c.pos !== 'GK' && nd < 3 && cvx > -1.5) line += 2.6;
  line = Math.max(4.5, Math.min(line, b > 9 ? b - 1.5 : 8));

  const spread = (0.86 + 0.28 * press) * (1.16 - compact * 0.32) * clamp(0.5 + cb / 90, 0.6, 1.08);
  const narrow = 0.86 - compact * 0.22 - clamp((30 - cb) / 100, 0, 0.12);
  for (const q of list) {
    const { row, col, R } = q;
    const wide = col === 0 || col === 4;
    let d: number;
    if (row === 1) d = line;
    else if (row === 2 && wide) d = line + (b > 45 ? 5 : 1);
    else d = line + [0, 0, 6.5, 10.5, 17, 25][row]! * spread;
    if (row === 2 && !wide) d = Math.min(d, Math.max(line + 3, cb - 1));
    if (row === 3) d = Math.min(d, Math.max(line + 4, cb + (wide ? 2 : 0) - 1.5 * clamp((42 - cb) / 12, 0, 1) + (1 - R.b.back) * 3));
    if (row === 4) d = Math.min(d + (1 - R.b.back) * 4, Math.max(line + 7, cb + (wide ? 3 : 5) - 4 * clamp((42 - cb) / 14, 0, 1) + (1 - R.b.back) * (4 + 3 * clamp((cb - 28) / 14, 0, 1))));
    if (row === 5) d = clamp(Math.min(d + (1 - R.b.back) * 5, cb + 9), Math.min(38, cb + 12), 58);
    // jugar muy al ataque deja a la gente arriba (y a la defensa, sola); muy atrás, todos por detrás del balón
    if (row >= 2) d += brave * (row >= 4 ? 3.2 : 1.8) * clamp((cb - 18) / 20, 0, 1);
    q.zx = clamp(d, 3, 80);
    q.zy = clamp(0.5 + (COL[col]! - 0.5) * narrow + (bay - 0.5) * (row === 5 ? 0.3 : 0.42), 0.05, 0.95) * W;
  }

  /* 1. quién sale al balón y quién le cubre */
  const gdx = -cx, gdy = MID - cy, gl = hyp(gdx, gdy) || 1, ux = gdx / gl, uy = gdy / gl; // hacia portería propia
  const lost = m.t - m.possSince;
  const engage = b < 66 + press * 22 || (lost < 4.5 && press > 0.45);
  let nPress = 1;
  if (b < 23 || (press > 0.7 && engage) || (lost < 4 && press > 0.5)) nPress = 2;
  const speed = (p: RP) => p.vmax * 0.95;
  // puntos por detrás del balón por los que se va el que conduce
  const cost = (q: Man) => {
    if (q.p.stun > 0.2) return 99;
    const px = cx + ux * 1.4, py = cy + uy * 1.4;
    let v = hyp(q.ax - px, q.ay - py) / speed(q.p);
    if (q.ax > cx + 1) v += 0.7 + Math.min(1.2, (q.ax - cx) * 0.06);
    if (q.row === 1 && b > 30) v += q.col >= 1 && q.col <= 3 ? 1.1 : Math.abs(q.zy - cy) < 14 ? 0.1 : 0.6;
    if (q.row === 5 && b < 50) v += 0.8;
    if (q.p.ch) v -= 0.45;
    return v;
  };
  const byCost = list.map((q) => ({ q, v: cost(q) })).sort((x, y) => x.v - y.v || x.q.p.i - y.q.p.i);
  let goalSide = 0;
  for (const q of list) if (q.ax < cx - 0.5 && Math.abs(q.ay - cy) < 16) goalSide++;
  // se ha ido solo: a por él los que lleguen
  const breakaway = !!c && !f && goalSide === 0 && cx < 52;
  if (breakaway) nPress = 2;
  for (const q of list) q.p.ch = false;
  if (c && !m.dead) for (let k = 0; k < Math.min(nPress, byCost.length); k++) {
    const { q } = byCost[k]!;
    if (k > 0 && !breakaway && byCost[k]!.v > 3.2) break;
    q.free = false;
    q.p.ch = true;
    chase(m, team, q, c, cx, cy, cvx, cvy, ux, uy, k, engage || cx < 36, press, breakaway);
  }
  if (c && !m.dead && b < 66) {
    // cobertura: por detrás del que sale, hacia portería
    const cov = byCost.find(({ q }) => q.free && q.ax < cx + 2 && !(q.row === 1 && q.col >= 1 && q.col <= 3 && b > 40));
    if (cov && cov.v < 3.4) {
      const g = b < 26 ? 4 : 6.5;
      cov.q.free = false;
      go(m, team, cov.q.p, Math.max(3, cx + ux * g), clamp(cy + uy * g + (MID - cy) * 0.12, 2, W - 2), 0.8, 'cubre', false);
    }
  }

  /* 2. cortar un pase que va por el aire o por el suelo */
  if (f && f.kind !== 'shot' && f.kind !== 'cross' && m.P[f.from]!.team === opp) {
    // los que lleguen a tiempo a algún punto del recorrido (hasta tres)
    const can: { q: Man; mg: number; x: number; y: number }[] = [];
    for (const q of list) {
      if (q.p.stun > 0.1) continue;
      let bm = -0.12, bx = 0, byy = 0;
      for (let k = 0; k < 7; k++) {
        const u = f.peak > 1.5 ? 0.88 + k * 0.02 : 0.12 + k * 0.14;
        const left = u * f.T - f.t;
        if (left < 0.02) continue;
        const [x, y] = m.flightPoint(u);
        const tp = Math.max(0, hyp(q.p.x - x, q.p.y - y) - 0.9) / speed(q.p) + 0.16 - ((q.p.c.def_awareness * q.p.mt) - 70) / 250;
        const mg = left - tp;
        if (mg > bm) { bm = mg; bx = x; byy = y; if (mg > 0.1) break; }
      }
      if (bx || byy) can.push({ q, mg: bm, x: bx, y: byy });
    }
    can.sort((x, y) => y.mg - x.mg || x.q.p.i - y.q.p.i);
    for (const g of can.slice(0, 3)) { g.q.free = false; go(m, team, g.q.p, m.ax(team, g.x), m.ay(team, g.y), 1, 'corta', false); }
  }

  /* la línea se cierra: si uno sale, los demás tapan su hueco; y si el balón viene por dentro, se juntan */
  {
    const wing = (q: Man) => q.row === 2 && (q.col === 0 || q.col === 4);
    const four = list.filter((q) => q.free && (q.row === 1 || (wing(q) && b < 42)));
    const need = clamp(list.filter((q) => q.row === 1).length, 3, 4);
    if (b < 46 && four.length < need) {
      // un medio se mete en la línea
      const m0 = list.filter((q) => q.free && !four.includes(q) && q.row <= 3 && q.col >= 1 && q.col <= 3 && q.ax < b + 6).sort((x, y) => x.row - y.row || hyp(x.ax - line, x.ay - cy) - hyp(y.ax - line, y.ay - cy))[0];
      if (m0) { m0.zx = line + 1.5; four.push(m0); }
    }
    four.sort((x, y) => x.ay * 0.5 + x.zy * 0.5 - y.ay * 0.5 - y.zy * 0.5 || x.p.i - y.p.i);
    const gap = (7.5 + 5 * clamp((cb - 16) / 24, 0, 1)) * (1.1 - compact * 0.2), n = four.length;
    // centrada entre el balón y la portería
    const mid = MID + (cby - MID) * (0.5 - 0.08 * clamp((32 - cb) / 14, 0, 1));
    four.forEach((q, k) => { const y = mid + (k - (n - 1) / 2) * gap; q.zy = clamp(q.zy * 0.25 + y * 0.75, 3, W - 3); });
  }

  /* 3. marcas: los rivales peligrosos, de más a menos, para quien los tenga más a mano */
  const threats: { o: RP; x: number; y: number; vx: number; vy: number }[] = [];
  for (const i of m.onPitch[opp]) {
    const o = m.P[i]!;
    if (o === c || o.pos === 'GK') continue;
    const x = m.ax(team, o.x), y = m.ay(team, o.y);
    if (x < Math.max(b + 5, line + 15) && x < 64) threats.push({ o, x, y, vx: o.vx * m.dir(team), vy: o.vy * m.dir(team) });
  }
  threats.sort((p, q) => p.x + Math.abs(p.y - MID) * 0.25 - q.x - Math.abs(q.y - MID) * 0.25 || p.o.i - q.o.i);
  for (const t of threats) {
    const db = hyp(t.x - b, t.y - by);
    const g = (t.x < 19 ? 0.9 : clamp(1.1 + (db - 8) * 0.12, 1.1, 4.4)) * (1 - 0.35 * clamp(t.o.st.xg / 0.8, 0, 1));
    const gx = -t.x, gy = MID - t.y, gn = hyp(gx, gy) || 1, qx = b - t.x, qy = by - t.y, qn = db || 1;
    const mx = t.x + t.vx * 0.3 + (gx / gn) * g * 0.8 + (qx / qn) * g * 0.45, my = t.y + t.vy * 0.3 + (gy / gn) * g * 0.8 + (qy / qn) * g * 0.45;
    let best: Man | null = null, bv = t.x < 22 ? 24 : 14;
    for (const q of list) {
      if (!q.free || q.row === 5 || q.p.stun > 0.6) continue;
      if (q.row === 4 && b > 45) continue;
      const v = hyp(q.ax - mx, q.ay - my) + 0.5 * hyp(q.zx - mx, q.zy - my) - (q.p.mk === t.o.i ? BRAIN.keepMark : 0) + (q.row === 1 && t.x > line + 9 ? 6 : 0) + (q.row >= 3 && t.x < line + 2 && b > 24 ? 4 : 0);
      if (v < bv) { bv = v; best = q; }
    }
    if (!best) continue;
    best.free = false;
    best.p.mk = t.o.i;
    const q = best;
    if (q.row === 1 && b > 30) {
      // la línea se mantiene junta: solo se ajusta de lado, y se cae con quien arranca a la espalda estando en juego
      const runner = t.x < line + 5 && (t.vx < -2.6 || t.o.run > 0) && t.x > m.lastMan(team) - 0.8;
      const depth = runner ? Math.max(4, t.x - 2 + t.vx * 0.45) : t.x < line + 1 && t.x > m.lastMan(team) ? Math.max(5, t.x - 0.8) : line;
      go(m, team, q.p, depth, runner || t.x < line + 5 ? q.zy * 0.2 + my * 0.8 : q.zy * 0.6 + my * 0.4, runner ? 1 : 0.72, 'marca', !runner);
    } else {
      const far = hyp(q.ax - mx, q.ay - my);
      go(m, team, q.p, Math.max(1.5, mx), clamp(my, 1, W - 1), far > 6 ? 0.95 : t.x < 24 ? 0.9 : 0.75, 'marca', far < 3 && t.x > 24);
    }
  }

  /* 4. los demás, a su zona; quien se ha quedado por delante del balón vuelve corriendo */
  for (const q of list) {
    if (!q.free) continue;
    q.p.mk = -1;
    q.p.run = 0;
    const d = hyp(q.zx - q.ax, q.zy - q.ay), behind = q.ax - q.zx;
    let u = d > 14 ? 0.8 : d > 7 ? 0.68 : 0.55;
    if (behind > 7 && b < 62 && q.row <= 4) u = Math.max(u, (q.row <= 3 ? 0.95 : 0.55 + q.R.b.back * 0.45) - (q.row >= 2 ? brave * 0.09 : 0));
    go(m, team, q.p, q.zx, q.zy, u, behind > 7 ? 'vuelve' : 'zona', u < 0.9);
  }
}

/** Salir al que lleva el balón: ponerse entre él y la portería, frenarle y entrar cuando se puede. */
function chase(m: Match, team: 0 | 1, q: Man, c: RP, cx: number, cy: number, cvx: number, cvy: number, ux: number, uy: number, k: number, engage: boolean, press: number, solo: boolean) {
  const p = q.p;
  const d = hyp(q.ax - cx, q.ay - cy);
  const beaten = q.ax > cx + 0.6;
  if (beaten || solo) {
    // por detrás: corre al punto donde le puede alcanzar, no a donde está ahora
    const v = p.vmax;
    let t = 0.3;
    for (let i = 0; i < 9; i++) { const x = cx + cvx * t + ux * 1.2, y = cy + cvy * t + uy * 1.2; if (hyp(q.ax - x, q.ay - y) <= v * t) break; t += 0.3; }
    return go(m, team, p, clamp(cx + cvx * t + ux * 1.2, 1, 104), clamp(cy + cvy * t + uy * 1.2, 1, W - 1), 1.04, 'persigue', false);
  }
  const shot = hyp(cx, cy - MID) < 24;
  let gap = engage ? (shot ? 0.9 : 1.25 - press * 0.35) : 6;
  if (c.pos === 'GK') gap = engage ? 3 : 14;
  // el segundo cierra por dentro el lado por el que podría salir
  const side = k === 1 ? (cy < MID ? 1 : -1) * 2 : 0;
  const lead = clamp(d / 8, 0.1, 0.7);
  const tx = cx + cvx * lead + ux * gap, ty = cy + cvy * lead + uy * gap + side;
  const u = d > 8 ? 1 : d > 3 ? 0.9 : shot ? 0.95 : 0.78;
  go(m, team, p, clamp(tx, 1, 104), clamp(ty, 1, W - 1), engage ? u : 0.6, engage ? 'presiona' : 'contiene', !engage);
}

/* ============================ portero ============================ */
/** Dónde se pone el portero. Con su equipo en posesión se adelanta poco; en un mano a mano sale a tapar. */
export function keeper(m: Match, p: RP, attacking: boolean): void {
  const team = p.team, sweeper = m.roleOf(p).key === 'skgk' ? 1 : 0;
  const [rx, ry] = m.ref();
  const b = m.ax(team, rx), by = m.ay(team, ry) - MID;
  const db = hyp(b, by) || 1;
  const set = (ax: number, ay: number, urg: number, job: string, shape = true) => go(m, team, p, clamp(ax, 0.4, 24), clamp(ay, 6, W - 6), urg, job, shape);
  // el suplente que acaba de entrar corre a su portería
  if (m.ax(team, p.x) > 24) return set(5, MID, 1, 'vuelve', false);
  if (attacking) {
    const out = clamp(3 + (b - 18) * 0.17, 3, 13 + sweeper * 4);
    return set(out, MID + clamp(by * 0.12, -3, 3), 0.5, 'coloca');
  }
  const opp = (1 - team) as 0 | 1;
  // balón a la espalda de la defensa: si llega antes que nadie, sale a por él
  const f = m.flight;
  if ((f && m.P[f.from]!.team === opp && f.kind !== 'shot' && f.kind !== 'cross') || m.ball === 'loose') {
    const ex = m.ax(team, f ? f.ex : m.bx + m.bvx * 0.7), ey = m.ay(team, f ? f.ey : m.by + m.bvy * 0.7);
    if (ex < 17 + sweeper * 7 && Math.abs(ey - MID) < 19) {
      const x = m.absX(team, ex), y = m.absY(team, ey);
      const mine = Math.max(0, hyp(p.x - x, p.y - y) - 1.2) / (p.vmax * 0.95), left = f ? f.T - f.t : 0;
      let his = 99;
      for (const i of m.onPitch[opp]) { const o = m.P[i]!; his = Math.min(his, Math.max(0, hyp(o.x - x, o.y - y) - 0.6) / (o.vmax * 0.95)); }
      if (Math.max(mine, left) < Math.max(his, left) - 0.12 || (mine < his - 0.35 && mine < 2.5)) return go(m, team, p, ex, ey, 1.05, 'sale', false);
    }
  }
  const c = m.ball === 'owned' && m.owner >= 0 && m.P[m.owner]!.team === opp ? m.P[m.owner]! : null;
  if (c && db < 34) {
    // ¿viene solo? sale a tapar ángulo; cuanto más cerca, más encima
    let cover = 0;
    for (const i of m.onPitch[team]) { const q = m.P[i]!; if (q === p) continue; const x = m.ax(team, q.x), y = m.ay(team, q.y) - MID; if (x < b - 0.3 && Math.abs(y - by * (x / Math.max(1, b))) < 4.5) cover++; }
    if (!cover && Math.abs(by) < 19) {
      const out = db > 24 ? 6 : clamp(db * 0.44, 2, 9);
      return set((b / db) * out, MID + (by / db) * out, 0.95, 'tapa', false);
    }
  }
  // sobre la línea que une el balón con el centro de su portería
  const out = db < 25 ? 0.7 + db * 0.1 : clamp(3.2 + (db - 25) * 0.13, 3.2, 10 + sweeper * 4);
  const s = clamp(by / db, -0.82, 0.82);
  set(Math.max(0.5, out * Math.sqrt(1 - s * s)), MID + out * s, db < 30 ? 0.8 : 0.55, 'coloca', db > 30);
}

/* ============================ córners y faltas laterales ============================ */
/** Reparte a los veintidós: rematadores, rechace y los que se quedan; y enfrente, palos, zona, marcas y uno arriba. */
export function setPiece(m: Match, team: 0 | 1, x: number, y: number, taker: number, corner: boolean): Record<number, [number, number]> {
  const out: Record<number, [number, number]> = {};
  const opp = (1 - team) as 0 | 1;
  const s = m.ay(team, y) < MID ? -1 : 1;
  const put = (p: RP | undefined, ax: number, ay: number) => { if (p) out[p.i] = [m.absX(team, ax), m.absY(team, ay)]; };
  const row = (p: RP) => m.tactic[p.team].slots[p.slot]!.row;
  const A = m.onPitch[team].map((i) => m.P[i]!).filter((p) => p.pos !== 'GK' && p.i !== taker);
  // se quedan atrás dos (tres si se juega a no perder): los que menos rematan y mejor defienden
  const stay = [...A].sort((a, b) => (row(a) >= 4 ? 40 : 0) + a.air - a.a.sprint_speed * 0.12 - ((row(b) >= 4 ? 40 : 0) + b.air - b.a.sprint_speed * 0.12) || a.i - b.i).slice(0, m.tactic[team].instr.mentality <= 2 ? 3 : 2);
  stay.forEach((p, k) => put(p, k === 2 ? 64 : 53, MID + (k === 0 ? -7 : k === 1 ? 7 : 0)));
  const rest = A.filter((p) => !stay.includes(p)).sort((a, b) => b.air + (row(b) >= 5 ? 5 : 0) - a.air - (row(a) >= 5 ? 5 : 0) || a.i - b.i);
  // salen de lejos y atacan su sitio cuando se golpea
  const D = corner ? 0 : 3;
  const spots: [number, number][] = [[93.5 - D, MID - s * 2], [95 - D, MID + s * 7.5], [94.5 - D, MID - s * 10], [89 - D, MID + s * 3], [85.5, MID + s * 13], [84, MID - s * 9], [97, MID + s * 22]];
  rest.forEach((p, k) => { const q = spots[Math.min(k, spots.length - 1)]!; put(p, q[0], q[1]); });
  const heads = rest.slice(0, 4);

  const B = m.onPitch[opp].map((i) => m.P[i]!).filter((p) => p.pos !== 'GK');
  const free = new Set(B);
  const take = (v: (p: RP) => number) => { const p = [...free].sort((a, b) => v(b) - v(a) || a.i - b.i)[0]; if (p) free.delete(p); return p; };
  // uno arriba para la contra
  put(take((p) => (row(p) >= 4 ? 30 : 0) + p.a.sprint_speed * 0.4 - p.air * 0.4), 58, MID + s * 4);
  // cada rematador, con el que mejor va por arriba de los que quedan
  for (const h of heads) { const p = take((q) => q.air + (row(q) <= 2 ? 8 : 0) + (row(q) >= 4 ? -6 : 0)); const at = out[h.i]!; if (p) out[p.i] = [at[0] + m.dir(team) * 1.1, at[1] + (at[1] > MID ? -0.5 : 0.5)]; }
  put(take((p) => (row(p) === 1 ? 6 : 0) - p.air * 0.2), 103.2, MID + s * 3.6);
  put(take((p) => p.air), 99.6, MID + s * 3);
  put(take((p) => p.air), 99.8, MID - s * 3.5);
  put(take((p) => p.a.long_shots), 88.5, MID + s * 7.5);
  put(take((p) => p.a.long_shots), 88, MID - s * 6.5);
  void x;
  return out;
}
