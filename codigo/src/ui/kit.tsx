/** Piezas comunes de la interfaz: datos, tablas, pestañas, formatos, camisetas y medias. */
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call } from '../db/client';
import type { Kit } from '../core/clubs';
import { POS_ES, POS_ORDER, type Pos } from '../core/attributes';
import { COUNTRY_ES } from '../core/names';
import { useBack } from './back';

export const f0 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : Math.round(x).toLocaleString('es-ES'));
export const f1 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
export const f2 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)} %` : '—');
export const money = (x: number | null | undefined) => {
  if (x === null || x === undefined || !Number.isFinite(x)) return '—';
  const a = Math.abs(x);
  if (a >= 1e6) return `${(x / 1e6).toLocaleString('es-ES', { maximumFractionDigits: a >= 1e8 ? 0 : 1 })} M€`;
  if (a >= 1e3) return `${Math.round(x / 1e3).toLocaleString('es-ES')} mil €`;
  return `${Math.round(x)} €`;
};
export const seasonLabel = (y: number) => `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
export const posEs = (p: string) => POS_ES[p as Pos] ?? p;
export const country = (c: string) => COUNTRY_ES[c] ?? c;

const sticky = new Map<string, unknown>();
/** Deja elegida una pestaña antes de abrir su pantalla. */
export const setSticky = (k: string, v: unknown) => { sticky.set(k, v); };
let anonN = 0;
export function useSticky<T>(key: string, init: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => (sticky.has(key) ? (sticky.get(key) as T) : init));
  const set = useCallback((x: T) => {
    sticky.set(key, x);
    setV(x);
  }, [key]);
  return [v, set];
}
export function usePersist<T>(key: string, init: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`fm.${key}`);
      return raw === null ? init : (JSON.parse(raw) as T);
    } catch {
      return init;
    }
  });
  const set = useCallback((x: T) => {
    try {
      localStorage.setItem(`fm.${key}`, JSON.stringify(x));
    } catch {
      /* sin almacenamiento */
    }
    setV(x);
  }, [key]);
  return [v, set];
}

const changeListeners = new Set<() => void>();
export function notifyChange() {
  dataCache.clear();
  for (const l of changeListeners) l();
}
export function useChangeTick(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN((x) => x + 1);
    changeListeners.add(f);
    return () => {
      changeListeners.delete(f);
    };
  }, []);
  return n;
}

const dataCache = new Map<string, unknown>();
export function useData<T>(op: string, args: unknown, deps: unknown[]): { data: T | null; error: string | null; reload: () => void } {
  const cacheKey = `${op}|${JSON.stringify(args)}`;
  const tick = useChangeTick();
  const [data, setData] = useState<T | null>(() => (dataCache.get(cacheKey) as T | undefined) ?? null);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const reload = useCallback(() => setN((x) => x + 1), []);
  useEffect(() => {
    let alive = true;
    setError(null);
    const cached = dataCache.get(cacheKey) as T | undefined;
    if (cached !== undefined) setData(cached);
    call<T>(op, args)
      .then((d) => {
        dataCache.set(cacheKey, d);
        if (alive) setData(d);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [op, n, tick, cacheKey, ...deps]);
  return { data, error, reload };
}

export function Loading({ error }: { error?: string | null }) {
  return error ? <p className="error">{error}</p> : <p className="muted">Cargando…</p>;
}

export function Tabs<T extends string>({ value, options, onChange, small }: { value: T; options: [T, string][]; onChange: (v: T) => void; small?: boolean }) {
  return (
    <div className={`tabs ${small ? 'small' : ''}`} role="tablist">
      {options.map(([v, label]) => (
        <button key={v} role="tab" aria-selected={v === value} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export interface Col<R> {
  key: string;
  label: string;
  title?: string;
  value: (r: R) => number | string | null;
  render?: (r: R) => ReactNode;
  left?: boolean;
  asc?: boolean;
}
export function Table<R>({ cols, rows, rowKey, onRow, highlight, defaultSort, id, page }: {
  cols: Col<R>[];
  rows: R[];
  rowKey: (r: R) => string | number;
  onRow?: (r: R) => void;
  highlight?: (r: R) => boolean;
  defaultSort?: { key: string; desc: boolean } | null;
  id?: string;
  page?: number;
}) {
  const anon = useRef(`anon${++anonN}`);
  const [shown, setShown] = useState(page ?? Infinity);
  const [sort, setSort] = useSticky<{ key: string; desc: boolean } | null>(`sort:${id ?? anon.current}`, defaultSort ?? null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const c = cols.find((x) => x.key === sort.key);
    if (!c) return rows;
    return [...rows].sort((a, b) => {
      const va = c.value(a), vb = c.value(b);
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;
      const d = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es');
      return sort.desc ? -d : d;
    });
  }, [rows, sort, cols]);
  return (
    <div className="tbl">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} title={c.title} className={`${c.left ? 'l' : ''} ${sort?.key === c.key ? 'sorted' : ''}`} onClick={() => setSort(sort?.key === c.key ? { key: c.key, desc: !sort.desc } : { key: c.key, desc: !c.left && !c.asc })}>
                {c.label}
                {sort?.key === c.key ? (sort.desc ? ' ▾' : ' ▴') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.slice(0, shown).map((r) => (
            <tr key={rowKey(r)} onClick={onRow ? () => onRow(r) : undefined} className={`${onRow ? 'tap' : ''} ${highlight?.(r) ? 'me' : ''}`}>
              {cols.map((c) => (
                <td key={c.key} className={c.left ? 'l' : ''}>
                  {c.render ? c.render(r) : (c.value(r) ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sorted.length > shown && <button className="sec more" onClick={() => setShown(shown + (page ?? 100))}>Mostrar más ({sorted.length - shown})</button>}
    </div>
  );
}

/** Ventana sobre la pantalla (se cierra tocando fuera o con el botón de volver). */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useBack(1, onClose);
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  );
}
export function Back({ onBack, label = 'Volver' }: { onBack: () => void; label?: string }) {
  return <button className="back" onClick={onBack}>‹ {label}</button>;
}

export function Toast({ text, ok = true }: { text: string | null | undefined; ok?: boolean }) {
  const [hidden, setHidden] = useState<string | null>(null);
  useEffect(() => {
    if (!text) return;
    setHidden(null);
    const t = setTimeout(() => setHidden(text), 4500);
    return () => clearTimeout(t);
  }, [text]);
  if (!text || hidden === text) return null;
  return <div className={`toast ${ok ? 'ok' : 'error'}`} role="status" onClick={() => setHidden(text)}>{text}</div>;
}

export function Ovr({ v, big }: { v: number; big?: boolean }) {
  const c = v >= 85 ? 'o4' : v >= 78 ? 'o3' : v >= 70 ? 'o2' : v >= 62 ? 'o1' : 'o0';
  return <span className={`ovr ${c} ${big ? 'big' : ''}`}>{Math.round(v)}</span>;
}
/** Lo que da en un rol: su media de siempre y, si ese rol le va especialmente bien, lo que sube. */
export function RoleOvr({ v, ovr }: { v: number; ovr: number }) {
  const up = Math.round(v) - Math.round(ovr);
  return up > 0 ? <span className="rolup"><Ovr v={ovr} /><em>+{up}</em></span> : <Ovr v={v} />;
}
export function PosTag({ p }: { p: string }) {
  const line = ['GK'].includes(p) ? 'gk' : ['CB', 'LB', 'RB', 'LWB', 'RWB'].includes(p) ? 'df' : ['CDM', 'CM', 'LM', 'RM', 'CAM'].includes(p) ? 'md' : 'fw';
  return <span className={`postag ${line}`}>{posEs(p)}</span>;
}
export function Cupo({ c }: { c: 'NAC' | 'COM' | 'EXT' }) {
  return <span className={`cupo ${c.toLowerCase()}`} title={c === 'EXT' ? 'Extracomunitario' : c === 'COM' ? 'Comunitario' : 'Español'}>{c}</span>;
}
export function Rating({ v }: { v: number | null | undefined }) {
  if (v === null || v === undefined || !Number.isFinite(v)) return <span className="muted">—</span>;
  const c = v >= 7.5 ? 'r4' : v >= 7 ? 'r3' : v >= 6.5 ? 'r2' : v >= 6 ? 'r1' : 'r0';
  return <span className={`rat ${c}`}>{f1(v)}</span>;
}

/** Camiseta del club (con rayas, aros, banda o mitades). */
export function Shirt({ kit, size = 26, num }: { kit: Kit; size?: number; num?: number | null }) {
  const id = useMemo(() => `k${Math.random().toString(36).slice(2, 8)}`, []);
  const body = 'M8 4 L14 2 Q16 5 18 2 L24 4 L30 10 L26 14 L23 11 L23 30 L9 30 L9 11 L6 14 L2 10 Z';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shirt" aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={kit.shirt} />
      <g clipPath={`url(#${id})`}>
        {kit.pattern === 'stripes' && [5, 11, 17, 23].map((x) => <rect key={x} x={x + 2} y="0" width="3" height="32" fill={kit.shirt2} />)}
        {kit.pattern === 'hoops' && [8, 16, 24].map((y) => <rect key={y} x="0" y={y} width="32" height="3.5" fill={kit.shirt2} />)}
        {kit.pattern === 'sash' && <path d="M4 2 L10 2 L30 30 L24 30 Z" fill={kit.shirt2} />}
        {kit.pattern === 'halves' && <rect x="16" y="0" width="16" height="32" fill={kit.shirt2} />}
        <rect x="0" y="26" width="32" height="6" fill={kit.shorts} opacity="0.0" />
      </g>
      <path d={body} fill="none" stroke={contrast(kit.shirt) === '#fff' ? 'rgba(255,255,255,0.38)' : 'rgba(0,0,0,0.35)'} strokeWidth="1" />
      {num !== undefined && num !== null && (
        <text x="16" y="21" textAnchor="middle" fontSize="10" fontWeight="800" fill={contrast(kit.shirt)} stroke={kit.shirt} strokeWidth="0.6" paintOrder="stroke">{num}</text>
      )}
    </svg>
  );
}
/** Color del club para barras y gráficos: el negro se aclara para que se vea también con el tema oscuro. */
export function barColor(hex: string): string {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const l = v[0]! * 0.299 + v[1]! * 0.587 + v[2]! * 0.114;
  return l < 48 ? '#7d8a98' : l > 235 ? '#d5dbd8' : hex;
}
export function contrast(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#111' : '#fff';
}

export function Bar({ v, max = 100, cls }: { v: number; max?: number; cls?: string }) {
  const w = Math.max(0, Math.min(100, (v / max) * 100));
  const c = cls ?? (w >= 70 ? '' : w >= 45 ? 'mid' : 'low');
  return <div className="fat"><i className={c} style={{ width: `${w}%` }} /></div>;
}

export type Nav = {
  player: (id: number) => void;
  match: (id: number) => void;
  club: (id: number) => void;
  back: () => void;
  tab: (k: string) => void;
  nations: () => void;
};

export function Confirm({ text, onYes, onNo, yes = 'Sí', no = 'Cancelar' }: { text: string; onYes: () => void; onNo: () => void; yes?: string; no?: string }) {
  useBack(1, onNo);
  return (
    <div className="modal" onClick={onNo}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <p>{text}</p>
        <div className="row">
          <button onClick={onYes}>{yes}</button>
          <button className="sec" onClick={onNo}>{no}</button>
        </div>
      </div>
    </div>
  );
}

/** Iconos de línea propios (se ven igual en todos los móviles). */
const ICONS: Record<string, string> = {
  home: 'M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6',
  squad: 'M8.5 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4M2.5 20c0-3.6 2.6-6 6-6s6 2.4 6 6M16 11a2.7 2.7 0 1 0-.6-5.3M17 14.3c2.7.4 4.5 2.6 4.5 5.7',
  board: 'M4 4h16v16H4zM12 4v16M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M4 9h3v6H4M20 9h-3v6h3',
  cup: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.5 5 4 5M16 6h3.5c0 3-1.5 5-4 5M12 13v4M8.5 20h7M10 17h4v3h-4z',
  market: 'M4 8h13l-3-3M20 16H7l3 3',
  club: 'M12 3 5 5.5V11c0 4.8 3 7.8 7 10 4-2.2 7-5.2 7-10V5.5zM12 8l1.2 2.4 2.6.4-1.9 1.9.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.9 2.6-.4z',
  play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', swap: 'M7 20V5M3.5 8.5 7 5l3.5 3.5M17 4v15M13.500 15.500 17 19l3.500-3.500',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400M9 14.800a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400',
  cam: 'M3 7.500h11v9H3zM14 11l6-3.500v9L14 13z',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  sound: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15 9a4 4 0 0 1 0 6M17.500 6.500a7.500 7.500 0 0 1 0 11', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', down: 'M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14', share: 'M12 15V4M8 7.500 12 4l4 3.500M6 11H5v9h14v-9h-1', check: 'M5 12.500 10 17.500 19.500 7',
};
export function Icon({ n, size = 22 }: { n: keyof typeof ICONS | string; size?: number }) {
  return <svg className={`icon i-${n}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONS[n] ?? ''} /></svg>;
}

export const EV_ICON: Record<string, string> = { goal: '⚽', shot_saved: '🧤', save_big: '🧤', shot_wide: '↗', shot_blocked: '⛔', post: '🥅', corner: '⛳', yellow: '🟨', red: '🟥', sub: '🔁', offside: '🚩', injury: '🚑', half: '⏸', full: '🏁', penalty: '❗', pen_miss: '✖', freekick: '🎯', tactic: '📋', kickoff: '▶', info: 'ℹ', foul: '·', chance: '!', skill: '✨' };
/** De portero a delantero: para ordenar por puesto en todas las tablas. */
export const posRank = (p: string): number => POS_ORDER[p as keyof typeof POS_ORDER] ?? 20;
