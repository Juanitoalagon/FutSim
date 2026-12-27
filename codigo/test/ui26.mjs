// La 2.6: previa con el tiempo, dibujos, subida por rol y cámaras. uso: node test/ui26.mjs partida.futsim [light|dark] [ancho]
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = []; const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386), only = process.argv[5] ?? '', clima = process.argv[6];
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let k = 0; const shot = async (n, full = false) => { await page.waitForTimeout(350); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) console.log(`${n}: SE SALE ${w}`); await page.screenshot({ path: `shots/26${th[0]}-${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 78, fullPage: full }); };
const tab = (n) => page.locator('nav.bottom button', { hasText: n }).tap();
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head, nav.bottom').first().waitFor({ timeout: 90000 }); await page.waitForTimeout(1200);
if (!only || only === 'club') {
  await tab('Inicio'); await shot('inicio');
  await tab('Táctica'); await page.waitForTimeout(700); await shot('tactica', true); await page.locator('.fchips button', { hasText: '4-2-2-2' }).first().tap(); await page.waitForTimeout(400); await shot('t4222');
  await page.locator('.lchip').nth(9).tap(); await page.waitForTimeout(500); await shot('roles', true);
  await tab('Plantilla'); await page.waitForTimeout(500); await page.locator('tbody tr').nth(18).tap(); await page.waitForTimeout(700); await page.getByRole('button', { name: 'Ver todo el campo' }).tap(); await shot('ficha', true); await page.goBack();
}
if (!only || only === 'live') {
  await tab('Inicio'); await page.waitForTimeout(500);
  const go = page.getByRole('button', { name: /Continuar hasta el partido/ }); if (await go.count()) { await go.tap(); await page.getByRole('button', { name: /Jugar en directo/ }).waitFor({ timeout: 90000 }); }
  if (clima) await page.evaluate((c) => { window.__clima = c; }, clima);
  await page.getByRole('button', { name: /Jugar en directo/ }).tap(); await page.locator('.present').waitFor({ timeout: 60000 }); await page.waitForTimeout(3000); await shot('presentacion');
  await page.getByRole('button', { name: 'Empezar partido' }).tap(); await page.waitForTimeout(9000); await shot('directo');
  await page.locator('.cambtn').tap(); await page.waitForTimeout(500); await shot('camaras');
  for (const c of ['Televisión', 'Tras la portería', 'Libre']) { if (!(await page.locator('.camlist').count())) await page.locator('.cambtn').tap(); await page.locator('.camlist').waitFor(); await page.locator('.camlist button', { hasText: c }).first().tap(); await page.waitForTimeout(2500); await shot('cam-' + c.replace(/\s/g, '')); }
  const playing = () => page.locator('.ctl .pp').getAttribute('aria-label'); const antes = await playing();
  await page.mouse.move(190, 300); await page.mouse.down(); await page.mouse.move(260, 330, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(1500); console.log('arrastrar no pausa:', antes === (await playing())); await shot('libre2');
  await page.getByRole('button', { name: 'Planes rápidos' }).tap(); await page.waitForTimeout(700); await shot('planes'); await page.mouse.click(10, 120); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Ajustes del partido' }).tap(); await page.waitForTimeout(500); await shot('ajustes'); await page.getByRole('button', { name: 'Chapas' }).tap(); await page.mouse.click(10, 120); await page.waitForTimeout(3500); await shot('chapas'); await page.locator('.cambtn').tap(); await page.waitForTimeout(400); await shot('chapascam');
}
console.log(errors.length ? [...new Set(errors)].join('\n') : 'sin errores'); await browser.close();
