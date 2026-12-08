// Final content check (v2.99): clicking the 5a row opens its Content check bar against original slide 5
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 320, height: 760 } });
await p.goto('http://localhost:5173/panel?dm=1&stage=ready&fcc=all'); await p.waitForTimeout(1500);
await p.click('#cbar'); await p.waitForTimeout(1800); await p.click('#cpBtn'); await p.waitForTimeout(3500);
const rows = await p.$$('.fcc-row'); for (const r of rows) if (/5a/.test(await r.textContent())) { await r.click(); break; }
await p.waitForTimeout(2500);
console.log(await p.evaluate(() => ({ head: document.getElementById('headSlide').textContent, status: (document.querySelector('#cmpBody .cmp-msg') || {}).textContent })));
await p.screenshot({ path: 'shots/content-check-v299/row-click-alt.png' }); await b.close();
