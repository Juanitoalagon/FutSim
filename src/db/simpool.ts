/**
 * Reparte los partidos de una jornada entre varios hilos. El resultado es idéntico con uno o con cuatro: cada
 * partido lleva su propia semilla. Si el navegador no deja crear hilos, se juegan aquí mismo.
 */
import type { MatchResult } from '../core/engine';
import { type MatchJob, runJob } from '../core/simjob';

interface Slot { w: Worker; busy: number | null }
let slots: Slot[] | null = null;
let broken = false;
let idle = 0;

const size = () => Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
function ensure(): Slot[] {
  if (!slots) slots = Array.from({ length: size() }, () => ({ w: new Worker(new URL('./simworker.ts', import.meta.url), { type: 'module' }), busy: null }));
  return slots;
}
function close() {
  for (const s of slots ?? []) s.w.terminate();
  slots = null;
}

export async function playAll(jobs: MatchJob[], progress?: (done: number, total: number) => void): Promise<MatchResult[]> {
  clearTimeout(idle);
  const out = new Array<MatchResult | undefined>(jobs.length);
  if (jobs.length > 1 && !broken && typeof Worker !== 'undefined' && size() > 1) {
    try {
      await new Promise<void>((ok, ko) => {
        const pool = ensure();
        let next = 0, done = 0;
        const give = (s: Slot) => {
          if (next >= jobs.length) { s.busy = null; return; }
          s.busy = next++;
          s.w.postMessage({ id: s.busy, job: jobs[s.busy] });
        };
        for (const s of pool) {
          s.w.onmessage = (ev: MessageEvent<{ id: number; r?: MatchResult; error?: string }>) => {
            if (ev.data.error || !ev.data.r) return ko(new Error(ev.data.error ?? 'partido sin resultado'));
            out[ev.data.id] = ev.data.r;
            progress?.(++done, jobs.length);
            if (done === jobs.length) ok();
            else give(s);
          };
          s.w.onerror = (e) => ko(new Error(e.message || 'hilo de simulación caído'));
          give(s);
        }
      });
    } catch {
      // algo ha fallado en los hilos: se terminan aquí los que falten
      broken = true;
      close();
    }
  }
  for (let i = 0; i < jobs.length; i++) {
    if (out[i]) continue;
    out[i] = runJob(jobs[i]!);
    progress?.(i + 1, jobs.length);
  }
  // sin uso, los hilos se cierran para no gastar memoria
  idle = self.setTimeout(close, 20000);
  return out as MatchResult[];
}
