// Fin de temporada y partida a medias en tamaño móvil. uso: node test/ui10.mjs partida-al-final.futsim partida-a-medias.futsim (con vite preview en 4173)
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
for (const [k, file] of [['fin', process.argv[2]], ['medias', process.argv[3]]]) {
  const ctx = await browser.newContext({ viewport: { width: 386, height: 830 }, colorScheme: 'light', deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const shot = (n) => page.screenshot({ path: `shots/${n}.jpg`, type: 'jpeg', quality: 85 });
  const wide = async (n) => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`${n}: no se sale (${w})`, w <= 0); };
  const nav = (t) => page.locator('nav.bottom button').filter({ hasText: t }).tap();
  const tab = async (t) => { await page.getByRole('tab', { name: t, exact: true }).first().tap(); await page.waitForTimeout(900); };
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(file); await page.locator('.club-head').waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
  if (k === 'fin') {
    await wide('Fin de temporada'); await shot('j0-fin');
    await page.getByText(/Empezar la temporada/).tap(); await page.locator('.recap').waitFor({ timeout: 60000 }); await page.waitForTimeout(700); await wide('Resumen'); await shot('j1-resumen');
    await page.locator('.recap').evaluate((e) => e.scrollTo(0, 420)); await page.waitForTimeout(200); await shot('j2-resumen');
    await page.locator('.recap').evaluate((e) => e.scrollTo(0, 9999)); await page.waitForTimeout(200); await shot('j3-resumen');
    await page.getByText(/^A por la/).tap(); await page.waitForTimeout(500); await shot('j4-nueva');
  } else {
    await wide('Inicio a medias'); await shot('k0-inicio');
    await nav('Club'); await tab('Entrenamiento'); await page.mouse.wheel(0, 700); await page.waitForTimeout(400); await wide('Entrenamiento'); await shot('k1-entreno');
    await tab('Economía'); await wide('Economía'); await shot('k2-dinero'); await tab('Bandeja'); await shot('k3-bandeja');
    await nav('Mercado'); await tab('Buscar'); await page.locator('.filters select').first().selectOption('ending'); await page.locator('tbody tr').first().waitFor({ timeout: 20000 }); await wide('Acaban contrato'); await shot('k4-acaban');
    await page.locator('tbody tr').first().tap(); await page.waitForTimeout(900); await wide('Ficha de quien acaba'); await shot('k5-ficha');
    await nav('Plantilla'); await page.waitForTimeout(900); await wide('Plantilla'); await shot('k6-plantilla');
  }
  await ctx.close();
}
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
