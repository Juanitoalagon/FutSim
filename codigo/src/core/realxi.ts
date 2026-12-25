/**
 * El once habitual de cada club, tal como viene en el archivo de plantillas (posición y rol de cada uno).
 * Es la referencia de los entrenadores: quien es titular en la realidad sale de titular mientras esté bien.
 */
import type { Db } from './schema';
import type { SqClub } from './realworld';
import { type Slot, guessFormation, rolesFor, slotPos } from './tactics';

export interface BaseXI { f: string; s: { r: number; c: number; k: string; e: string }[] }

const AT: Record<string, [number, number]> = {
  GK: [0, 2], RB: [1, 4], LB: [1, 0], RCB: [1, 3], LCB: [1, 1], CB: [1, 2], RWB: [2, 4], LWB: [2, 0], CDM: [2, 2], RDM: [2, 3], LDM: [2, 1],
  RCM: [3, 3], LCM: [3, 1], CM: [3, 2], RM: [3, 4], LM: [3, 0], CAM: [4, 2], RAM: [4, 3], LAM: [4, 1], RW: [4, 4], LW: [4, 0], ST: [5, 2], RS: [5, 3], LS: [5, 1], CF: [5, 2],
};
/** Rol de EA → los del juego, en orden de preferencia (se usa el primero que valga en esa posición). */
const ROLE_EA: Record<string, string[]> = {
  'Goalkeeper': ['gk'], 'Sweeper Keeper': ['skgk'], 'Ball-Playing Keeper': ['skgk'],
  'Defender': ['cb'], 'Stopper': ['stp'], 'Ball-Playing Defender': ['bpd'], 'Wide Back': ['cb'],
  'Fullback': ['fb', 'cwb'], 'Wingback': ['wb', 'cwb'], 'Attacking Wingback': ['wb', 'cwb'], 'Falseback': ['ifb', 'cwb'], 'Inverted Wingback': ['ifb', 'cwb'],
  'Holding': ['dm', 'dlp'], 'Centre-Half': ['dm'], 'Deep-Lying Playmaker': ['dlp'], 'Wide Half': ['bwm', 'cm'], 'Box Crasher': ['bwm', 'b2b'],
  'Box-to-Box': ['b2b', 'bwm'], 'Playmaker': ['am', 'mez'], 'Half-Winger': ['mez', 'am'], 'Shadow Striker': ['ss'], 'Classic 10': ['tre'],
  'Winger': ['w'], 'Wide Midfielder': ['wm', 'w'], 'Wide Playmaker': ['iw'], 'Inside Forward': ['if', 'iw'],
  'Advanced Forward': ['af'], 'Target Forward': ['tm'], 'Poacher': ['pch'], 'False 9': ['f9'],
};

export function baseXI(c: SqClub): BaseXI | null {
  const xi = c.xi ?? [];
  if (xi.length !== 11 || xi.some((x) => !x.slot || !AT[x.slot])) return null;
  const has = (k: string) => xi.some((x) => x.slot === k);
  const cbs = xi.filter((x) => ['RCB', 'LCB', 'CB'].includes(x.slot!)).length;
  // con mediapunta y doble pivote, los de banda juegan arriba (4-2-3-1); con tres centrales, los laterales son carrileros
  const wide = cbs === 2 && (has('CAM') || has('RAM')) && (has('RDM') || has('LDM') || has('CDM'));
  const s = xi.map((x) => {
    let [r, c0] = AT[x.slot!]!;
    if (wide && (x.slot === 'LM' || x.slot === 'RM')) r = 4;
    if (cbs === 3 && (x.slot === 'LB' || x.slot === 'RB')) r = 2;
    const ok = rolesFor(slotPos({ row: r, col: c0 })).map((q) => q.key);
    return { r, c: c0, k: (ROLE_EA[x.role ?? ''] ?? []).find((k) => ok.includes(k)) ?? ok[0]!, e: String(x.id) };
  });
  if (new Set(s.map((q) => q.r * 10 + q.c)).size !== 11) return null;
  s.sort((a, b) => a.r - b.r || a.c - b.c);
  return { f: guessFormation(s.map((q) => ({ row: q.r, col: q.c }) as Slot)), s };
}

/** Guarda los onces del archivo en los clubes de la partida. */
export function storeXIs(db: Db, clubs: SqClub[]): number {
  let n = 0;
  for (const c of clubs) {
    const x = baseXI(c);
    if (!x) continue;
    db.exec('UPDATE club SET xi = ? WHERE ext_id = ?', [JSON.stringify(x), String(c.id)]);
    n++;
  }
  return n;
}
