/// <reference lib="webworker" />
/** Hilo auxiliar: juega partidos y devuelve el resultado. No toca la base de datos. */
import { type MatchJob, runJob } from '../core/simjob';

self.onmessage = (ev: MessageEvent<{ id: number; job: MatchJob }>) => {
  const { id, job } = ev.data;
  try {
    postMessage({ id, r: runJob(job) });
  } catch (e) {
    postMessage({ id, error: (e as Error).message ?? String(e) });
  }
};
