import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [w, h, tag] of [[412, 915, 'movil'], [915, 412, 'horizontal']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  await page.getByText('Nueva partida ficticia').click();
  await page.getByText('Elige tu club').waitFor({ timeout: 60000 });
  await page.getByText('Athletic').first().click();
  await page.getByText('Dirigir al Athletic').click();
  await page.getByText('Continuar hasta el partido').click();
  await page.getByText('Jugar en directo').waitFor({ timeout: 60000 });
  await page.getByText('Jugar en directo').click();
  await page.locator('canvas.pitch3d').waitFor();
  await page.locator('.livebar .play').click();
  await page.getByRole('button', { name: 'x16' }).click();
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `shots/30-${tag}-tv.png` });
  await page.getByRole('button', { name: /Detrás/ }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `shots/31-${tag}-detras.png` });
  await ctx.close();
}
await browser.close();
