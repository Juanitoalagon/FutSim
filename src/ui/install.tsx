/** Instalar la app y saber si ya funciona sin conexión. */
import { useEffect, useState } from 'react';
import { Icon } from './kit';

interface PromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let deferred: PromptEvent | null = null;
let justInstalled = false;
const subs = new Set<() => void>();
const ping = () => subs.forEach((f) => f());
/** Hay que escuchar desde el principio: Chrome avisa una sola vez al abrir la página. */
export function listenInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as PromptEvent; ping(); });
  window.addEventListener('appinstalled', () => { deferred = null; justInstalled = true; ping(); });
}
const standalone = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

type Off = 'mirando' | 'descargando' | 'lista' | 'no';
async function offlineState(): Promise<Off> {
  if (!('serviceWorker' in navigator)) return 'no';
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return 'descargando';
  if (reg.installing) return 'descargando';
  const keys = (await caches.keys()).filter((k) => k.includes('precache'));
  for (const k of keys) {
    const c = await caches.open(k);
    const urls = (await c.keys()).map((r) => r.url);
    if (urls.some((u) => /index\.html/.test(u)) && urls.some((u) => /\.wasm/.test(u))) return 'lista';
  }
  return 'descargando';
}

export function InstallCard({ compact }: { compact?: boolean }) {
  const [, tick] = useState(0);
  const [off, setOff] = useState<Off>('mirando');
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const f = () => tick((x) => x + 1);
    subs.add(f);
    let alive = true;
    const look = () => offlineState().then((s) => { if (!alive) return; setOff(s); if (s === 'descargando') setTimeout(look, 1500); }).catch(() => alive && setOff('no'));
    look();
    return () => { alive = false; subs.delete(f); };
  }, []);
  const ua = navigator.userAgent;
  const android = /Android/i.test(ua), ios = /iPhone|iPad/i.test(ua);
  // el navegador de dentro de otra app (GitHub, Telegram…) no sabe instalar
  const inApp = /; wv\)|FBAN|FBAV|Instagram|Telegram/i.test(ua);
  const other = android && /MiuiBrowser|XiaoMi\/|SamsungBrowser|Firefox|OPR\/|DuckDuckGo/i.test(ua);
  const inst = standalone() || justInstalled;
  if (compact && inst) return null;
  const ready = off === 'lista';
  return (
    <section className={`savecard ${ready ? '' : 'warnb'}`}>
      <Icon n={inst ? 'check' : 'down'} size={30} />
      <div>
        <b>{inst ? 'FutSim está instalada' : 'Instala FutSim en el móvil'}</b>
        <div className="small muted">{off === 'lista' ? 'Ya funciona sin conexión.' : off === 'no' ? 'Este navegador no puede guardarla para usarla sin conexión.' : 'Preparándola para usar sin conexión… no cierres todavía.'}</div>
      </div>
      {!inst && (
        <div className="row">
          {deferred ? (
            <button onClick={async () => { const d = deferred!; await d.prompt(); const r = await d.userChoice; deferred = null; if (r.outcome !== 'accepted') setHelp(true); tick((x) => x + 1); }}>Instalar</button>
          ) : (
            <button className="sec" onClick={() => setHelp(!help)}>Cómo instalarla</button>
          )}
        </div>
      )}
      {!inst && help && (
        <div className="small" style={{ gridColumn: '1 / -1' }}>
          {ios ? <p>En Safari: botón Compartir › «Añadir a pantalla de inicio».</p> : (
            <>
              {(inApp || other) && <p className="warn">Estás en un navegador que no instala bien. Abre esta misma dirección en <b>Chrome</b>.</p>}
              <p>En Chrome: menú <b>⋮</b> › <b>Añadir a pantalla de inicio</b> › <b>Instalar</b>.</p>
              <p>Si no aparece el icono en un Xiaomi, Redmi o POCO, el móvil lo está bloqueando: <b>Ajustes › Aplicaciones › Gestionar aplicaciones › Chrome › Otros permisos › Accesos directos en la pantalla de inicio</b> y ponlo en permitir. Luego repite la instalación.</p>
              <p>No uses el modo incógnito: ni instala ni guarda.</p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
