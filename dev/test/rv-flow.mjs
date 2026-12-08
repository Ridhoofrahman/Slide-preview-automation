// Mock flows for the review page and its dialogs: node dev/test/rv-flow.mjs '<json [{q, steps:[{js|click|fill:[sel,val]|shot}]}]>'
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const OUT = 'shots/revision-rounds/';
const port = 6500 + Math.floor(Math.random() * 300); const server = await startServer(port);
const browser = await chromium.launch();
for (const c of JSON.parse(process.argv[2])) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}/review?${c.q}`); await page.waitForTimeout(2200);
  for (const s of c.steps) {
    if (s.js) console.log('  js →', JSON.stringify(await page.evaluate(s.js)));
    if (s.click) await page.click(s.click);
    if (s.fill) await page.fill(s.fill[0], s.fill[1]);
    if (s.select) await page.selectOption(s.select[0], s.select[1]);
    await page.waitForTimeout(s.wait || 500);
    if (s.shot) { const d = await page.$('#assignDialog[open] .as-dialog, #assignDialog[open]'); await page.screenshot({ path: OUT + s.shot + '.png' }); console.log('  shot', s.shot); }
  }
  if (errors.length) console.log('  PAGE ERRORS', errors.join(' | '));
  await page.close();
}
await browser.close(); server.close();
