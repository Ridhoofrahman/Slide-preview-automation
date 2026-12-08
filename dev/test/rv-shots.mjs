import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const OUT='/Users/ridhofrahman/Slide-preview-automation/shots/revision-rounds/';
const port = 5800 + Math.floor(Math.random()*300); const server = await startServer(port);
const browser = await chromium.launch();
const cases = JSON.parse(process.argv[2]);
for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 });
  const errors=[]; page.on('pageerror', e=>errors.push(String(e))); page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
  await page.goto(`http://localhost:${port}/review?${c.q}`); await page.waitForTimeout(2200);
  if (c.js) { await page.evaluate(c.js); await page.waitForTimeout(600); }
  if (c.hover) { await page.hover(c.hover); await page.waitForTimeout(400); }
  if (c.click) { await page.click(c.click); await page.waitForTimeout(400); }
  await page.screenshot({ path: OUT + c.name + '.png' });
  const info = await page.evaluate(() => ({ stage: document.getElementById('rvStage')?.innerText, banner: document.getElementById('rvStageBanner')?.hidden ? '-' : document.getElementById('rvStageBanner')?.innerText, title: document.querySelector('.rv-ptitle')?.innerText, ap: document.getElementById('approvedStrip')?.hidden ? '-' : document.getElementById('approvedStrip')?.innerText, rail: [...document.querySelectorAll('#rail .rv-thumb, .rv-rail .rv-thumb')].map(t=>t.className.replace('rv-thumb','').trim()+':'+(t.innerText||'').replace(/\s+/g,' ').trim()).join(' | ') }));
  console.log(c.name, JSON.stringify(info), errors.length? 'ERR '+errors.join(' | '):'');
  await page.close();
}
await browser.close(); server.close();
