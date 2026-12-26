// Pantallas de la 2.3 en tamaño móvil. uso: node test/ui13.mjs partida.futsim [light|dark] [ancho] (con vite preview en 4173)
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386);
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let k = 0;
const shot = async (n, full = false) => { await page.waitForTimeout(450); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) ok(`${n}: se sale (${w})`, false); await page.screenshot({ path: `shots/${th[0]}g${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 80, fullPage: full }); };
const tab = async (t) => { await page.locator('nav.bottom button').filter({ hasText: t }).tap(); await page.waitForTimeout(500); };
const seg = async (t, i = 0) => { await page.getByRole('tab', { name: t, exact: true }).nth(i).tap(); await page.waitForTimeout(600); };
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head').waitFor({ timeout: 90000 }); await page.waitForTimeout(1500);
await shot('inicio', true);
await tab('Plantilla'); await shot('plantilla', true);
await page.getByRole('button', { name: 'Repartir dorsales libres' }).tap(); await shot('reparto');
await page.locator('tbody tr').nth(6).tap(); await page.waitForTimeout(700); await shot('ficha');
await page.getByRole('button', { name: /Dorsal/ }).tap(); await shot('dorsal'); await page.locator('.nums button').nth(8).tap(); await shot('dorsal9'); await page.locator('.modal-card > button').tap(); await shot('dorsal-hecho');
await seg('Partidos'); await shot('ficha-partidos', true);
await tab('Competición'); await seg('1ª Federación'); await shot('fed', true);
await seg('Copas'); await shot('copa', true); for (const t of ['Supercopa', 'Superc. Europa', 'De fuera']) if (await page.getByRole('tab', { name: t, exact: true }).count()) { await seg(t); await shot(`c-${t.replace(/\W/g, '')}`, true); }
await seg('Selecciones'); await shot('nac-partidos', true); await seg('Grupos'); await shot('nac-grupos', true); await seg('Goleadores'); await shot('nac-top'); await seg('Los míos'); await shot('nac-mios'); await seg('Campeones'); await shot('nac-camp');
await seg('Grupos'); await page.locator('.nt tbody tr').first().tap(); await shot('pais', true); await page.goBack(); await page.waitForTimeout(400); ok('Atrás vuelve de un país', await page.locator('.nt').count());
await tab('Club'); await seg('Histórico'); await shot('hist', true); await seg('Jugadores'); await shot('hist-jug', true); await page.locator('section select').first().selectOption('cs'); await shot('hist-cs'); await seg('Récords'); await shot('hist-rec', true); await seg('Temporadas'); await shot('hist-temp', true);
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
