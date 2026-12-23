/** Instalar la app y saber si ya funciona sin conexión. */
import { useEffect, useState } from 'react';
import { APP_VERSION } from '../core/schema';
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

/** Android sabe si la app ya está instalada aunque hayas perdido el icono. */
async function alreadyInstalled(): Promise<boolean> {
  const n = navigator as unknown as { getInstalledRelatedApps?: () => Promise<unknown[]> };
  try { return ((await n.getInstalledRelatedApps?.()) ?? []).length > 0; } catch { return false; }
}
/** Lo que hace falta saber para averiguar por qué no se instala, en un texto que se puede copiar. */
async function diagnosis(): Promise<string> {
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  const est = await navigator.storage?.estimate?.().catch(() => undefined);
  let files = 0;
  try { for (const k of await caches.keys()) if (k.includes('precache')) files += (await (await caches.open(k)).keys()).length; } catch { /* sin caché */ }
  return [
    `FutSim ${APP_VERSION} · ${location.href}`,
    `Navegador: ${navigator.userAgent}`,
    `Abierta como app: ${standalone() ? 'sí' : 'no'} · ya instalada según Android: ${(await alreadyInstalled()) ? 'sí' : 'no'}`,
    `Chrome ofrece instalar: ${deferred ? 'sí' : 'no'}`,
    `Sin conexión: ${await offlineState().catch(() => 'error')} (${reg?.active ? 'activo' : reg ? 'a medias' : 'sin registrar'}, ${files} archivos)`,
    `Espacio: ${est ? `${Math.round((est.usage ?? 0) / 1e6)} de ${Math.round((est.quota ?? 0) / 1e6)} MB` : '?'} · con red: ${navigator.onLine ? 'sí' : 'no'}`,
  ].join('\n');
}

export function InstallCard({ compact }: { compact?: boolean }) {
  const [, tick] = useState(0);
  const [off, setOff] = useState<Off>('mirando');
  const [help, setHelp] = useState(false);
  const [had, setHad] = useState(false);
  const [diag, setDiag] = useState<string | null>(null);
  const [res, setRes] = useState<string | null>(null);
  useEffect(() => {
    const f = () => tick((x) => x + 1);
    subs.add(f);
    let alive = true;
    const look = () => offlineState().then((s) => { if (!alive) return; setOff(s); if (s === 'descargando') setTimeout(look, 1500); }).catch(() => alive && setOff('no'));
    look();
    void alreadyInstalled().then((x) => alive && setHad(x));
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
            <button onClick={async () => { const d = deferred!; await d.prompt(); const r = await d.userChoice; deferred = null; if (r.outcome !== 'accepted') setHelp(true); else setRes('Android la está instalando. Tarda hasta un minuto y el icono puede salir en la lista de aplicaciones, no en la pantalla de inicio.'); tick((x) => x + 1); }}>Instalar</button>
          ) : (
            <button className="sec" onClick={() => setHelp(!help)}>Cómo instalarla</button>
          )}
        </div>
      )}
      {res && <p className="small" style={{ gridColumn: '1 / -1' }}>{res}</p>}
      {!inst && had && <p className="small warn" style={{ gridColumn: '1 / -1' }}>Android dice que FutSim <b>ya está instalada</b>, por eso Chrome no la vuelve a ofrecer. Búscala por su nombre en la lista de aplicaciones; si no sale, desinstálala en Ajustes › Aplicaciones › FutSim y repite.</p>}
      {!inst && help && (
        <div className="small" style={{ gridColumn: '1 / -1' }}>
          {ios ? <p>En Safari: botón Compartir › «Añadir a pantalla de inicio».</p> : (
            <>
              {(inApp || other) && <p className="warn">Estás en un navegador que no instala bien. Abre esta misma dirección en <b>Chrome</b>.</p>}
              <p>En Chrome: menú <b>⋮</b> › <b>Añadir a pantalla de inicio</b> › <b>Instalar</b>.</p>
              <p>Si no aparece el icono en un Xiaomi, Redmi o POCO, el móvil lo está bloqueando: <b>Ajustes › Aplicaciones › Gestionar aplicaciones › Chrome › Otros permisos › Accesos directos en la pantalla de inicio</b> y ponlo en permitir. Luego repite la instalación.</p>
              <p>Si al tocar «Instalar» no pasa nada, actualiza <b>Chrome</b> y <b>Servicios de Google Play</b> en Play Store: son los que crean la app.</p>
              <p>No uses el modo incógnito: ni instala ni guarda.</p>
              <button className="sec small-btn" onClick={async () => { const t = await diagnosis(); setDiag(t); try { await navigator.clipboard.writeText(t); } catch { /* se puede seleccionar a mano */ } }}>{diag ? 'Diagnóstico copiado' : 'Copiar diagnóstico'}</button>
              {diag && <pre className="diag">{diag}</pre>}
            </>
          )}
        </div>
      )}
    </section>
  );
}
