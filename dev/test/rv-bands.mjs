// Review page bands (Approved / Change requested / Version available): node dev/test/rv-bands.mjs
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const port = 6800 + Math.floor(Math.random() * 300); const server = await startServer(port);
const b = await chromium.launch();
const cases = [['approved', 'act=1&order=351265&slide=1'], ['changes2', 'act=1&order=351265&slide=2'], ['older', 'act=1&order=351265&slide=1']];
for (const [name, q] of cases) {
  const p = await b.newPage({ viewport: { width: 1440, height: 800 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/review?${q}`); await p.waitForTimeout(2500);
  if (name === 'approved') { await p.click('#approveBtn').catch(() => {}); await p.waitForTimeout(600); }
  console.log('  versions', await p.evaluate(() => [...document.getElementById('versionSelect').options].map((o) => o.text).join(',')));
  if (name === 'older') { await p.evaluate(() => { const c = currentShot(); const o = Object.assign({}, c, { id: 'old1', version: c.version, status: 'ready', created_at: new Date(Date.parse(c.created_at) - 3600e3).toISOString() }); c.version = (c.version || 1) + 1; S.shots.push(o); if (typeof buildIndex === 'function') buildIndex(); S.shotId = 'old1'; renderReview(); }); await p.waitForTimeout(600); }
  const r = await p.evaluate(() => ['rvFacts', 'decisionBox', 'approvedStrip', 'decidedBanner', 'olderBanner'].map((id) => { const e = document.getElementById(id); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return [id, e.hidden ? 'hidden' : `${r.top}-${r.bottom} ${cs.backgroundColor} ${cs.color} "${e.innerText.replace(/\n/g, ' ')}"`]; }));
  console.log(name, JSON.stringify(r), errs.join(' | '));
  await p.screenshot({ path: `shots/review-bands/${name}.png`, clip: { x: 1440 - 420, y: 0, width: 420, height: 360 } });
  await p.close();
}
await b.close(); server.close();
