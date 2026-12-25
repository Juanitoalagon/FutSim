// Novedades de la 2.1 en tamaño móvil. uso: node test/ui11.mjs partida-a-medias.futsim [light|dark] (con vite preview en 4173)
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = []; const ok = (n, v) => console.log(`${n}:`, v ? 'ok' : 'MAL');
const th = process.argv[3] ?? 'light', W = Number(process.argv[4] ?? 386);
const ctx = await browser.newContext({ viewport: { width: W, height: 830 }, colorScheme: th, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = (n) => page.screenshot({ path: `shots/${th[0]}${n}.jpg`, type: 'jpeg', quality: 85 });
const wide = async (n) => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`${n}: no se sale (${w})`, w <= 0); };
const nav = (t) => page.locator('nav.bottom button').filter({ hasText: t }).tap();
const tab = async (t) => { await page.getByRole('tab', { name: t, exact: true }).first().tap(); await page.waitForTimeout(900); };
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.locator('input[type=file][accept*="futsim"]').first().setInputFiles(process.argv[2]); await page.locator('.club-head').waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
await nav('Táctica'); await page.waitForTimeout(900); await tab('Ataque'); await wide('Táctica ataque'); await shot('a1-ataque');
await page.locator('.shaperow button').nth(1).tap(); await page.waitForTimeout(300); await tab('Defensa'); await wide('Táctica defensa'); await shot('a2-defensa'); await tab('Balón parado'); await wide('Balón parado'); await shot('a3-parado'); await tab('Once'); await page.locator('.lbench').scrollIntoViewIfNeeded(); await shot('a4-banquillo');
await nav('Club'); await tab('Cantera'); await wide('Cantera'); await shot('b1-cantera'); await tab('Atributos'); await shot('b2-cantera'); await page.locator('tbody tr').first().tap(); await page.waitForTimeout(400); await shot('b3-juvenil'); await page.goBack(); await page.waitForTimeout(400);
await tab('Fútbol 7'); await wide('Fútbol 7'); await shot('b4-f7'); await tab('Fichar'); await page.waitForTimeout(600); await wide('Fichar juveniles'); await shot('b5-fichar');
await tab('Entrenamiento'); await page.mouse.wheel(0, 760); await page.waitForTimeout(400); await wide('Entrenamiento'); await shot('b6-entreno');
await tab('Economía'); await page.mouse.wheel(0, 500); await page.waitForTimeout(300); await wide('Economía'); await shot('b7-dinero');
await nav('Mercado'); await tab('Recomendados'); await page.locator('.chips .chip', { hasText: /^LD$/ }).first().tap(); await page.waitForTimeout(1500); await wide('Recomendados'); await shot('c1-recom');
await page.locator('.rolechips .chip').nth(2).tap(); await page.waitForTimeout(1800); await shot('c2-recom-rol');
const r = page.locator('.recp').first(); if (await r.count()) { await r.tap(); await page.waitForTimeout(900); const b = page.getByRole('button', { name: 'Hacer oferta' }); if (await b.count() && await b.isEnabled()) { await b.tap(); await page.waitForTimeout(400); await page.locator('.sharebar button', { hasText: '80 %' }).first().tap(); await page.getByRole('button', { name: 'Enviar oferta' }).tap(); await page.waitForTimeout(500); await wide('Negociación'); await shot('c3-negocia'); await page.goBack(); } await page.waitForTimeout(400); }
await nav('Mercado'); await tab('Ofertas'); await wide('Ofertas'); await shot('c4-ofertas'); await tab('Buscar'); await shot('c5-buscar');
await nav('Inicio'); await page.waitForTimeout(700); await shot('d0-inicio');
console.log(errors.length ? errors.join('\n') : 'sin errores'); await browser.close();
