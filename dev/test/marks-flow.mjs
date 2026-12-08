// Marks in table (v3.00): compile in the mock with fcc=marks|mark1, open a slide from the Final content check and
// capture the Content check bar closed and open. Captures in shots/content-check-v300/
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const OUT = 'shots/content-check-v300/';
const port = 6800 + Math.floor(Math.random() * 300); const server = await startServer(port);
const b = await chromium.launch();
for (const fm of ['marks', 'mark1']) {
  const p = await b.newPage({ viewport: { width: 320, height: 760 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('  PAGEERROR', e.message));
  await p.goto(`http://localhost:${port}/panel?dm=1&stage=ready&fcc=${fm}`); await p.waitForTimeout(1500);
  await p.click('#cbar'); await p.waitForTimeout(1800);
  if (await p.isVisible('#cpSteps .cp-step.warn .cp-act')) { await p.click('#cpSteps .cp-step.warn .cp-act'); await p.waitForTimeout(1500); }
  const r = await p.$('input[type=radio][value=keep]'); if (r) await r.check();
  if (await p.isVisible('#cpBtn')) { await p.click('#cpBtn'); await p.waitForTimeout(3500); }
  console.log(fm, 'final check:', await p.evaluate(() => { const s = document.getElementById('fccStep'); return s ? (s.querySelector('.fcc-sum') || {}).textContent + ' | ' + [...s.querySelectorAll('.fcc-row')].slice(0, 2).map((x) => x.textContent).join(' | ') : null; }));
  await p.screenshot({ path: OUT + fm + '-final-check.png' });
  await p.click('.fcc-row'); await p.waitForTimeout(2500);
  const bar = () => p.evaluate(() => ({ status: (document.querySelector('#cmpBody .cmp-msg') || {}).textContent, secs: [...document.querySelectorAll('#cmpBody .cmp-sec h3')].map((h) => h.textContent), row: (document.querySelector('.cmp-mk') || {}).textContent, list: document.querySelectorAll('.cmp-mklist li').length }));
  console.log(fm, 'bar:', JSON.stringify(await bar()));
  await p.screenshot({ path: OUT + fm + '-bar.png' });
  await p.click('.cmp-mk'); await p.waitForTimeout(400);
  console.log(fm, 'open:', JSON.stringify(await bar()));
  await p.screenshot({ path: OUT + fm + '-open.png' });
  await p.close();
}
await b.close(); server.close();
