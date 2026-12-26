// El directo de la 2.3: rival, notas, cambios al parar y banquillo automático. uso: node test/ui14.mjs partida.futsim [light|dark] [ancho] [todo|cambios|nada]
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386), who = process.argv[5] ?? 'todo';
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let k = 0;
const shot = async (n, full = false) => { await page.waitForTimeout(300); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) ok(`${n}: se sale (${w})`, false); await page.screenshot({ path: `shots/${th[0]}h-${who}${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 80, fullPage: full }); };
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head').waitFor({ timeout: 90000 }); await page.waitForTimeout(1200);
const go = page.getByRole('button', { name: /Continuar hasta el partido/ }); if (await go.count()) { await go.tap(); await page.getByRole('button', { name: /Jugar en directo/ }).waitFor({ timeout: 90000 }); }
await page.getByRole('button', { name: /Jugar en directo/ }).tap(); await page.locator('.present').waitFor({ timeout: 60000 }); await page.waitForTimeout(1200);
await shot('once');
const seg = { todo: /^Todo/, cambios: /^Cambios/, nada: /^Nada|^Yo/ }[who]; const b = page.getByRole('button', { name: seg }); if (await b.count()) await b.first().tap();
await page.getByRole('button', { name: 'Empezar partido' }).tap(); await page.waitForTimeout(7000); await shot('directo');
const tabs = await page.locator('.livebody [role=tab], .livetabs [role=tab]').allInnerTexts(); console.log('pestañas', tabs.join(' | '));
const seg2 = async (t) => { await page.getByRole('tab', { name: t, exact: true }).tap(); await page.waitForTimeout(400); };
await seg2('Rival'); await shot('rival', true); await seg2('Notas'); await shot('notas', true); await seg2('Partido'); await page.evaluate(() => scrollTo(0, 0));
// pide un cambio con el balón en juego
await page.getByRole('button', { name: /Equipo y cambios/ }).tap(); await page.waitForTimeout(600); await shot('equipo');
const cells = page.locator('.sheet-body .lp, .sheet-body [data-pid]'); console.log('fichas', await cells.count());
await page.goBack(); await page.waitForTimeout(400);
let tips = 0, seen = new Set();
for (let i = 0; i < 60; i++) {
  await page.waitForTimeout(1500);
  const t = await page.locator('.tipbar, .stmsg, .waitsub').allInnerTexts(); for (const x of t) if (!seen.has(x)) { seen.add(x); if (tips < 5) await shot(`aviso${tips}`); tips++; }
  const again = page.getByRole('button', { name: /Seguir|Empezar la segunda|2ª parte|Continuar/ }); if (await again.count()) { await again.first().tap().catch(() => {}); }
}
console.log('avisos', [...seen].join(' || ')); await seg2('Partido').catch(() => {}); await shot('minuto', true); await seg2('Rival').catch(() => {}); await shot('rival2', true);
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
