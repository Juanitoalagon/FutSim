// Prueba de interfaz 1.1: partida real desde archivo, entrenador, otras ligas, ficha con PlayStyles y directo.
import { chromium } from 'playwright';
const FILE = process.argv[2];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const shot = (n) => page.screenshot({ path: `shots/${n}.png`, fullPage: false });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.getByText('Partida rápida').waitFor();
await page.locator('input[type=file][accept*="json"]').first().setInputFiles(FILE);
await page.getByText(/clubes · .* jugadores/).waitFor({ timeout: 60000 });
await shot('20-portada-real');
await page.getByText(/Nueva partida real en/).click();
await page.getByText('Elige tu club').waitFor({ timeout: 120000 });
await shot('21-elegir-club');
await page.locator('.clubbtn').filter({ hasText: 'Athletic' }).first().click();
await page.getByText(/Dirigir al/).click();
await page.getByText('Próximo partido').waitFor({ timeout: 60000 });
await shot('22-inicio');
// Club › Entrenador
await page.locator('nav.tabs button, nav button').filter({ hasText: 'Club' }).last().click();
await page.getByText('Entrenador', { exact: true }).click();
await page.getByText('Mercado de entrenadores').waitFor();
await shot('23-entrenador');
// Competición › Otras ligas
await page.locator('nav.tabs button, nav button').filter({ hasText: /Competici/ }).last().click();
await page.getByText('Otras ligas').click();
await page.getByText(/Liga simulada en modo rápido/).waitFor();
await shot('24-otras-ligas');
// Plantilla y ficha de un jugador
await page.locator('nav.tabs button, nav button').filter({ hasText: /Plantilla|Equipo/ }).last().click();
await page.locator('table tbody tr').first().click();
await page.getByText('Potencial').waitFor();
await shot('25-ficha');
// Mercado: resto del mundo
await page.locator('nav.tabs button, nav button').filter({ hasText: 'Mercado' }).last().click();
await page.locator('select').first().selectOption('foreign');
await page.waitForTimeout(1500);
await shot('26-mercado-mundo');
// Directo
await page.locator('nav.bottom button').filter({ hasText: 'Inicio' }).last().click({ force: true });
await page.getByText('Continuar hasta el partido').click();
await page.getByText('Jugar en directo').waitFor({ timeout: 120000 });
await page.getByText('Jugar en directo').click();
await page.waitForTimeout(6000);
await shot('27-directo');
console.log(errors.length ? errors.join('\n') : 'sin errores');
await browser.close();
