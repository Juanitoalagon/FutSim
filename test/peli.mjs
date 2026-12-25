// Fotogramas seguidos del directo para verlo jugar. uso: node test/peli.mjs plantillas.json nºfotos cada(ms) [equipo]
import { chromium } from 'playwright';
import fs from 'fs';
const [, , file, N, every, team = 'Barcelona'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 393, height: 830 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await p.locator('input[type=file][accept*="json"]').first().setInputFiles(file);
await p.getByText(/Nueva partida real en/).click(); await p.getByText('Elige tu club').waitFor({ timeout: 120000 });
await p.locator('.clubbtn').filter({ hasText: team }).first().click(); await p.getByText(/Dirigir al/).click();
await p.getByText('Continuar hasta el partido').click(); await p.getByText('Jugar en directo').waitFor({ timeout: 120000 }); await p.getByText('Jugar en directo').click();
await p.locator('.xcard').first().waitFor({ timeout: 60000 }); await p.getByText('Empezar partido').tap();
fs.rmSync('shots/peli', { recursive: true, force: true }); fs.mkdirSync('shots/peli', { recursive: true });
let k = 0; const t0 = Date.now();
while (k < Number(N)) {
  const lab = await p.locator('.pp').getAttribute('aria-label'); if (lab === 'Seguir' && !(await p.locator('.repl').count())) { if (await p.locator('.sheet').count()) { await p.goBack(); await p.waitForTimeout(300); } await p.locator('.pp').tap(); }
  await p.locator('.stagew').screenshot({ path: `shots/peli/${String(k).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }); k++;
  await p.waitForTimeout(Math.max(0, k * Number(every) - (Date.now() - t0)));
}
await b.close();
