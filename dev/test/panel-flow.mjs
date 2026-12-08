// Mock flows for the add-in panel: node dev/test/panel-flow.mjs '<json [{q, steps:[{js|click|shot}]}]>' (320 × 694, like the pane)
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const OUT = 'shots/revision-rounds/';
const port = 6800 + Math.floor(Math.random() * 300); const server = await startServer(port);
const browser = await chromium.launch();
for (const c of JSON.parse(process.argv[2])) {
  const page = await browser.newPage({ viewport: { width: 320, height: c.h || 694 }, deviceScaleFactor: 2 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/panel?${c.q}`); await page.waitForTimeout(2500);
  for (const s of c.steps) {
    if (s.click) await page.click(s.click);
    if (s.fill) await page.fill(s.fill[0], s.fill[1]);
    if (s.btn) await page.locator('button:visible', { hasText: s.btn }).first().click();
    await page.waitForTimeout(s.wait || 600);
    if (s.js) console.log('  js →', JSON.stringify(await page.evaluate(s.js)));
    if (s.shot) { await page.screenshot({ path: OUT + s.shot + '.png' }); console.log('  shot', s.shot); }
  }
  if (errors.length) console.log('  PAGE ERRORS', errors.join(' | '));
  await page.close();
}
await browser.close(); server.close();
