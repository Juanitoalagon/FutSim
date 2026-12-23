import type { Universe } from '../core/season';
export interface Status {
  appVersion: string;
  schemaVersion: number;
  universe: Universe | null;
  revision: number;
  sizeBytes: number;
  lastExport: string | null;
}
export interface LoadProgress {
  msg: string;
}
