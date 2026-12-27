// La 2.5: club en 3D, cantera, mercado, táctica y partido con muñecos. uso: node test/ui25.mjs partida.futsim [light|dark] [ancho]
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = []; const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386), only = process.argv[5] ?? '';
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let k = 0; const shot = async (n, full = false) => { await page.waitForTimeout(350); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) console.log(`${n}: SE SALE ${w}`); await page.screenshot({ path: `shots/25${th[0]}-${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 78, fullPage: full }); };
const tab = (n) => page.locator('nav.bottom button', { hasText: n }).tap();
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head, nav.bottom').first().waitFor({ timeout: 90000 }); await page.waitForTimeout(1200);
if (!only || only === 'club') {
  await tab('Club'); await page.locator('.est3d canvas').waitFor(); await page.waitForTimeout(3500); await shot('club', true);
  await page.locator('.pin[data-k=shop]').dispatchEvent('click'); await page.waitForTimeout(500); await shot('tienda', true);
  await page.locator('.pin[data-k=stadium]').dispatchEvent('click'); await page.waitForTimeout(500); await shot('estadio');
  await page.locator('.ccard', { hasText: 'Cantera' }).tap(); await page.getByRole('tab', { name: 'Ojeadores' }).tap(); await page.waitForTimeout(500);
  await page.locator('.regions button', { hasText: 'Brasil' }).tap(); await page.getByRole('button', { name: 'DC', exact: true }).tap(); await page.waitForTimeout(300); await shot('ojeadores', true);
  await page.getByRole('button', { name: /Mandarlo a/ }).tap(); await page.waitForTimeout(700); await shot('viaje');
  await page.goBack(); await page.waitForTimeout(500); await page.locator('.ccard', { hasText: 'Cuentas' }).tap(); await shot('cuentas', true); await page.locator('.back').tap();
  await page.locator('.ccard', { hasText: 'Bandeja' }).tap(); await shot('bandeja');
  await tab('Mercado'); await page.getByRole('tab', { name: 'Interesados' }).tap(); await page.waitForTimeout(900); await shot('interesados', true);
  await tab('Plantilla'); await page.waitForTimeout(500); await page.locator('th', { hasText: 'Pos' }).first().tap(); await shot('orden');
  await page.locator('tbody tr').nth(20).tap(); await page.waitForTimeout(700); await page.locator('.traits summary').first().tap().catch(() => {}); await shot('ficha', true);
  await tab('Táctica'); await page.waitForTimeout(700); await page.getByRole('button', { name: /Guardar esta táctica/ }).tap(); await page.locator('.presets input').fill('La buena'); await page.getByRole('button', { name: 'Guardar', exact: true }).tap(); await page.waitForTimeout(500); await shot('guardada');
  await page.locator('.planbtn').tap(); await page.locator('.plan').waitFor(); await shot('plan'); const o = page.locator('.opts2 button').nth(1); if (await o.count()) { await o.tap(); await shot('planB'); } await page.goBack();
}
if (!only || only === 'live') {
  await tab('Inicio'); await page.waitForTimeout(500);
  const go = page.getByRole('button', { name: /Continuar hasta el partido/ }); if (await go.count()) { await go.tap(); await page.getByRole('button', { name: /Jugar en directo/ }).waitFor({ timeout: 90000 }); }
  await page.getByRole('button', { name: /Jugar en directo/ }).tap(); await page.locator('.present').waitFor({ timeout: 60000 }); await page.waitForTimeout(3000); await shot('presentacion');
  await page.getByRole('button', { name: 'Empezar partido' }).tap(); await page.waitForTimeout(9000); await shot('directo');
  await page.getByRole('button', { name: 'Planes rápidos' }).tap(); await page.waitForTimeout(700); await shot('plan-directo'); await page.mouse.click(10, 120); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Ajustes del partido' }).tap(); await page.waitForTimeout(500); await shot('ajustes'); await page.getByRole('button', { name: 'Campo entero' }).tap(); await page.mouse.click(10, 120); await page.waitForTimeout(3000); await shot('entero');
  await page.getByRole('button', { name: /Equipo y cambios/ }).tap(); await page.waitForTimeout(700); await page.locator('.recs summary', { hasText: 'Quién sube' }).tap(); await page.waitForTimeout(300); await shot('equipo'); await page.goBack(); await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Ajustes del partido' }).tap(); await page.getByRole('button', { name: 'Chapas' }).tap(); await page.mouse.click(10, 120); await page.waitForTimeout(3500); await shot('chapas');
}
console.log(errors.length ? [...new Set(errors)].join('\n') : 'sin errores'); await browser.close();
