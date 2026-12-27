// Fotos de la vista 3D. uso: node test/v3d.mjs "query" salida.jpg "js antes" [ancho] [alto]
import { chromium } from 'playwright';
const [, , q, out, js, W = '390', H = '500'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('·', m.text().slice(0, 400)); });
await p.goto(`http://localhost:5199/test/c3d.html?${q}`); await p.waitForFunction(() => window.listo, null, { timeout: 60000 });
for (const [i, j] of js.split('@@').entries()) { console.log(JSON.stringify(await p.evaluate(j))); await p.screenshot({ path: out.replace('.jpg', `${i}.jpg`), type: 'jpeg', quality: 82 }); }
await b.close();
