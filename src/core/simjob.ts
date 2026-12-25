/** Un partido por jugar, con todo lo que necesita el motor (se puede mandar a otro hilo). */
import { type MTeamIn, type MatchResult, setCalibration, simulateMatch } from './engine';

export interface MatchJob {
  home: MTeamIn;
  away: MTeamIn;
  seed: number;
  knockout: boolean;
  agg?: [number, number];
  /** Final en campo neutral. */
  neutral?: boolean;
  mode: 'ficticio' | 'real';
}
export function runJob(j: MatchJob): MatchResult {
  setCalibration(j.mode);
  return simulateMatch(j.home, j.away, j.seed, j.knockout, j.agg, j.neutral);
}
/** Ejecuta un proceso por tandas en este mismo hilo (pruebas y navegadores sin hilos). */
export function drive<T>(g: Generator<MatchJob[], T, MatchResult[]>): T {
  let s = g.next();
  while (!s.done) s = g.next(s.value.map(runJob));
  return s.value;
}
