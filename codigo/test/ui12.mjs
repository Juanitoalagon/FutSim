// El directo de la 2.1 en tamaño móvil. uso: node test/ui12.mjs partida.futsim [light|dark] [ancho] (con vite preview en 4173)
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386);
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = (n) => page.screenshot({ path: `shots/${th[0]}${n}.jpg`, type: 'jpeg', quality: 85 });
const wide = async (n) => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`${n}: no se sale (${w})`, w <= 0); };
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head').waitFor({ timeout: 60000 }); await page.waitForTimeout(1200);
const go = page.getByRole('button', { name: /Continuar hasta el partido/ }); if (await go.count()) { await go.tap(); await page.waitForTimeout(3500); }
await shot('e0-previa');
const play = page.getByRole('button', { name: /Jugar el partido|Ver el partido|Jugar/ }).first(); await play.tap(); await page.locator('.present').waitFor({ timeout: 60000 }); await page.waitForTimeout(1800); await shot('e1-once');
await page.locator('.present').tap({ position: { x: 190, y: 300 } }); await page.waitForTimeout(900); await shot('e2-once');
const name2 = await page.locator('.tsheet h2').innerText(); await page.goBack(); await page.waitForTimeout(900); const name1 = await page.locator('.tsheet h2').innerText().catch(() => ''); ok(`Atrás vuelve al primer once (${name2} → ${name1})`, name1 && name1 !== name2);
await page.goBack(); await page.waitForTimeout(1200); ok('Atrás desde el primero sale', !(await page.locator('.present').count())); await shot('e3-fuera');
await page.getByRole('button', { name: /Jugar el partido|Ver el partido|Jugar/ }).first().tap(); await page.locator('.present').waitFor({ timeout: 60000 }); await page.waitForTimeout(1200); await page.getByRole('button', { name: 'Empezar partido' }).tap(); await page.waitForTimeout(9000);
await wide('Directo'); await shot('e4-directo'); await page.getByRole('button', { name: 'Planes rápidos' }).tap(); await page.waitForTimeout(500); await wide('Planes'); await shot('e5-planes');
await page.locator('.planbox .planchips button', { hasText: 'Todo al ataque' }).tap(); await page.waitForTimeout(2500); await shot('e6-ataque'); await page.getByRole('tab', { name: 'Táctica', exact: true }).tap(); await page.waitForTimeout(500); await wide('Táctica en vivo'); await page.locator('.livebody').evaluate((e) => e.scrollIntoView()); await shot('e7-tactica');
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(12000);
await page.getByRole('button', { name: /Equipo y cambios/ }).tap(); await page.waitForTimeout(700); await wide('Cambios'); await shot('e8-cambios'); await page.locator('.sheet-body').evaluate((e) => e.scrollTo(0, 500)); await page.waitForTimeout(300); await shot('e9-banquillo');
await page.goBack(); await page.waitForTimeout(500); await shot('e10-fin');
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
