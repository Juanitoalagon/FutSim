/**
 * Botón (o gesto) de volver del móvil. Cada cosa que se abre encima (una ficha, el partido, una hoja de cambios)
 * pide una «capa»; volver cierra la de arriba en vez de salir del juego.
 */
import { useEffect, useRef } from 'react';

interface Layer { owner: object; close: () => boolean | void }
const layers: Layer[] = [];
let depth = 0;
let moving = false;
let queued = false;

function sync() {
  queued = false;
  if (moving) return;
  try {
    while (depth < layers.length) history.pushState({ d: ++depth }, '');
    if (depth > layers.length) {
      moving = true;
      history.go(layers.length - depth);
      // si el navegador no avisa, no nos quedamos esperando
      setTimeout(() => { if (moving) { moving = false; depth = (history.state as { d?: number } | null)?.d ?? 0; later(); } }, 600);
    }
  } catch { /* historial no disponible */ }
}
function later() {
  if (queued) return;
  queued = true;
  setTimeout(sync, 0);
}
if (typeof window !== 'undefined') {
  try {
    history.scrollRestoration = 'manual';
    history.replaceState({ d: 0 }, '');
  } catch { /* sin historial */ }
  window.addEventListener('popstate', (e) => {
    depth = (e.state as { d?: number } | null)?.d ?? 0;
    if (moving) { moving = false; return later(); }
    while (layers.length > depth) {
      const l = layers.pop()!;
      if (l.close() === false) { layers.push(l); break; }
    }
    later();
  });
}

/** Registra `count` capas mientras existan. `close` cierra una; si devuelve false, la capa se queda. */
export function useBack(count: number | boolean, close: () => boolean | void) {
  const n = Number(count);
  const fn = useRef(close);
  fn.current = close;
  const owner = useRef({});
  useEffect(() => {
    const mine = () => layers.filter((l) => l.owner === owner.current).length;
    while (mine() < n) layers.push({ owner: owner.current, close: () => fn.current() });
    while (mine() > n) layers.splice(layers.findLastIndex((l) => l.owner === owner.current), 1);
    later();
  }, [n]);
  useEffect(() => {
    const o = owner.current;
    return () => {
      for (let i = layers.length - 1; i >= 0; i--) if (layers[i]!.owner === o) layers.splice(i, 1);
      later();
    };
  }, []);
}
