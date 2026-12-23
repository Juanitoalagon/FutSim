/** Almacén sencillo (IndexedDB): copias de la partida y, si el navegador no deja usar OPFS, la propia partida. */
export interface SlotRow { id: string; name: string; at: number; auto: boolean; size: number; bytes: Uint8Array }

function open(): Promise<IDBDatabase> {
  return new Promise((ok, ko) => {
    const r = indexedDB.open('futsim', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('slots', { keyPath: 'id' });
      r.result.createObjectStore('files');
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error ?? new Error('IndexedDB no disponible'));
    r.onblocked = () => ko(new Error('Almacén ocupado por otra pestaña'));
  });
}
async function tx<T>(store: 'slots' | 'files', mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await open();
  try {
    return await new Promise<T>((ok, ko) => {
      const t = d.transaction(store, mode);
      const r = f(t.objectStore(store));
      t.oncomplete = () => ok(r.result);
      t.onabort = t.onerror = () => ko(t.error ?? r.error ?? new Error('No se ha podido guardar'));
    });
  } finally {
    d.close();
  }
}
export const putFile = (k: string, v: Uint8Array) => tx('files', 'readwrite', (s) => s.put(v, k));
export const getFile = (k: string) => tx<Uint8Array | undefined>('files', 'readonly', (s) => s.get(k) as IDBRequest<Uint8Array | undefined>);
export const putSlot = (r: SlotRow) => tx('slots', 'readwrite', (s) => s.put(r));
export const getSlot = (id: string) => tx<SlotRow | undefined>('slots', 'readonly', (s) => s.get(id) as IDBRequest<SlotRow | undefined>);
export const delSlot = (id: string) => tx('slots', 'readwrite', (s) => s.delete(id));
export async function listSlots(): Promise<Omit<SlotRow, 'bytes'>[]> {
  const all = await tx<SlotRow[]>('slots', 'readonly', (s) => s.getAll() as IDBRequest<SlotRow[]>);
  return all.map(({ bytes: _b, ...r }) => r).sort((a, b) => b.at - a.at);
}
