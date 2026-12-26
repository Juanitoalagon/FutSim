// Archivo de más ligas y torneos nuevos. uso: node test/ui15.mjs partida.futsim extra.json [light|dark] [ancho]
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const th = process.argv[4] ?? 'light', W = Number(process.argv[5] ?? 386);
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
let k = 0; const shot = async (n, full = false) => { await page.waitForTimeout(450); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) console.log(`${n}: se sale (${w})`); await page.screenshot({ path: `shots/${th[0]}x${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 80, fullPage: full }); };
const tab = async (t) => { await page.locator('nav.bottom button').filter({ hasText: t }).tap(); await page.waitForTimeout(500); };
const seg = async (t) => { await page.getByRole('tab', { name: t, exact: true }).first().tap(); await page.waitForTimeout(600); };
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head').waitFor({ timeout: 90000 }); await page.waitForTimeout(1500);
await tab('Club'); await seg('Datos'); await shot('datos');
const t0 = Date.now(); await page.locator('section', { hasText: 'Más ligas y jugadores' }).locator('input[type=file]').setInputFiles(process.argv[3]); await page.getByText('Ya está en esta partida').waitFor({ timeout: 90000 }); console.log('añadir', Date.now() - t0, 'ms', (await page.locator('.toast, [role=status]').allInnerTexts()).join(' ')); await shot('datos2');
await tab('Competición'); await seg('Otras ligas'); console.log('ligas', await page.locator('main select option').allInnerTexts()); await page.locator('main select').first().selectOption({ label: (await page.locator('main select option').allInnerTexts()).find((x) => /Portugal|Primeira|Liga Port/.test(x)) }); await shot('portugal', true);
await seg('Copas'); await shot('copas', true); if (await page.getByRole('tab', { name: 'Intercontinental', exact: true }).count()) { await seg('Intercontinental'); await shot('inter', true); }
await tab('Mercado'); await seg('Buscar'); await shot('buscar', true); console.log((await page.locator('main').innerText()).slice(0, 300).replace(/\n/g, ' '));
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
