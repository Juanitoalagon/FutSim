// Prueba de la vista desde arriba. uso: node test/ui7.mjs plantillas.json   (con vite preview en 4173)
import { chromium } from 'playwright';
import fs from 'fs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const js3 = []; page.on('request', (r) => { if (/view-.*\.js/.test(r.url())) js3.push(r.url()); });
fs.mkdirSync('shots', { recursive: true });
const shot = (n) => page.screenshot({ path: `shots/${n}.jpg`, type: 'jpeg', quality: 85 });
const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="json"]').first().setInputFiles(process.argv[2]);
await page.getByText(/Nueva partida real en/).click();
await page.getByText('Elige tu club').waitFor({ timeout: 120000 });
await page.locator('.clubbtn').filter({ hasText: 'Barcelona' }).first().click();
await page.getByText(/Dirigir al/).click();
await page.getByText('Continuar hasta el partido').click();
await page.getByText('Jugar en directo').waitFor({ timeout: 120000 });
await page.getByText('Jugar en directo').click();
await page.locator('.xcard').first().waitFor({ timeout: 60000 });
await page.waitForTimeout(500);
await shot('a0-onces');
ok('sin cargar el 3D', js3.length === 0);
await page.getByText('Empezar partido').tap();
for (let i = 1; i <= 6; i++) { await page.waitForTimeout(3300); await shot(`a${i}`); }
const gear = () => page.locator('[aria-label="Ajustes del partido"]').tap();
await gear(); await page.waitForTimeout(300); await shot('a7-ajustes');
await page.getByRole('button', { name: 'De pie' }).tap(); await gear(); await page.waitForTimeout(2500); await shot('a8-depie');
await gear(); await page.getByRole('button', { name: 'Entero', exact: true }).tap(); await page.getByText('Nombres de todos').tap(); await gear(); await page.waitForTimeout(1500); await shot('a9-entero');
const f = await page.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const k = () => { if (++n < 90) requestAnimationFrame(k); else r((n / (performance.now() - t)) * 1000); }; k(); }));
console.log('imágenes por segundo aquí:', f.toFixed(0));
await gear(); await page.getByRole('button', { name: 'Seguir', exact: true }).tap(); await gear();
await page.locator('.spd button').nth(3).tap();
for (let i = 0; i < 90 && !(await page.locator('.replist button').count()); i++) { await page.waitForTimeout(1500); if (await page.locator('.sheet').count()) { await page.goBack(); await page.waitForTimeout(300); } const pp = page.locator('.pp'); if ((await pp.getAttribute('aria-label')) === 'Seguir' && await pp.isEnabled()) await pp.tap(); }
await page.locator('.replist button').first().waitFor({ timeout: 2000 }).catch(() => console.log('sin repeticiones'));
if (await page.locator('.replist button').count()) {
  await page.locator('.replist button').first().tap(); await page.locator('.rcam').waitFor();
  await page.waitForTimeout(1800); await shot('b1-repe'); await page.waitForTimeout(1500); await shot('b2-repe');
  await page.locator('.rcam').tap(); await page.waitForTimeout(500); await page.locator('.repl').tap().catch(() => {}); 
}
// a 3D y vuelta
await gear(); await page.getByRole('button', { name: '3D', exact: true }).tap(); await page.waitForTimeout(6000); await gear(); await page.waitForTimeout(500); await shot('b3-3d');
ok('3D bajo demanda', js3.length > 0);
await gear(); await page.getByRole('button', { name: 'Desde arriba' }).tap(); await gear(); await page.waitForTimeout(800); await page.locator('.pp').tap(); await page.waitForTimeout(1500); await shot('b4-vuelta');
await page.setViewportSize({ width: 915, height: 412 }); await page.waitForTimeout(1500); await page.evaluate(() => window.scrollTo(0, 0)); await shot('b5-tumbado');
console.log(errors.length ? errors.join('\n') : 'sin errores');
await browser.close();
