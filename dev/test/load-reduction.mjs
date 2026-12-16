// Load reduction (16 Dec 2026, panel v3.11 / dashboard 1.1): live updates filtered to the order / team, polling only as a
// fallback, exact order matching, per-order dashboard reloads. Runs against the mocks: node dev/test/load-reduction.mjs
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const port = 7100 + Math.floor(Math.random() * 300); const server = await startServer(port);
const browser = await chromium.launch();
let fails = 0;
const ok = (cond, msg, extra) => { console.log((cond ? '  ok   ' : '  FAIL ') + msg + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) fails++; };
async function open(path, w = 320, h = 694) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${port}${path}`); await page.waitForTimeout(2500);
  page.errors = errors; return page;
}
const binds = (page) => page.evaluate(() => window.__rt.filter((c) => !c.removed).map((c) => ({ topic: c.topic, joined: c.joined, b: c.binds.map(([, o]) => o.table + ':' + o.event + (o.filter ? ':' + o.filter : '')) })));
const qlog = (page) => page.evaluate(() => window.__qlog.splice(0));

console.log('Panel, designer (order #45236, SQL run)');
{
  const p = await open('/panel?st=seed&n=8');
  const ch = await binds(p);
  ok(ch.length === 1 && ch[0].joined, 'one live channel, joined', ch.map((c) => c.topic));
  const b = ch[0].b;
  ok(b.includes('slide_shots:*:order_key=eq.45236') && b.includes('slide_assignments:*:order_key=eq.45236') && b.includes('shot_comments:*:order_key=eq.45236'), 'filtered to the order', b);
  ok(!b.some((x) => /^(slide_assignments|shot_comments):\*$/.test(x)), 'no unfiltered distribution / comment binding');
  const all = (await qlog(p)).join(' ');
  ok(!/~/.test(all), 'no ilike search at start', all);
  ok(/slide_shots\[order_key\]/.test(all), 'exact order_key queries');
  // A DM approves slide 8 (realtime UPDATE for this order): the panel reloads and shows it
  await p.evaluate(() => { const r = window.__db.slide_shots.filter((x) => x.slide_number === 8).sort((a, b) => b.version - a.version)[0]; r.status = 'approved'; window.__rtEmit('slide_shots', 'UPDATE', Object.assign({}, r, { order_key: '45236' })); });
  await p.waitForTimeout(1500);
  ok((await p.evaluate(() => document.body.innerText)).includes('Approved'), 'approval shows live');
  // A change in another order: no reload
  await qlog(p);
  const n = await p.evaluate(() => window.__rtEmit('slide_shots', 'UPDATE', { id: 'x', project: 'Order #99999', order_key: '99999' }));
  await p.waitForTimeout(1200);
  ok(n === 0 && (await qlog(p)).length === 0, 'other order: not delivered, no queries');
  // Slide changes don't reload while joined
  await p.evaluate(() => { window.__sel = 9; refreshDeck(); }); await p.waitForTimeout(1200);
  ok(!(await qlog(p)).some((q) => q.startsWith('slide_shots')), 'switching slides: no reload while joined');
  // Polling: nothing in 21 s while joined (was every 20 s)
  await p.waitForTimeout(21000);
  ok(!(await qlog(p)).some((q) => q.startsWith('slide_shots')), 'no 20 s poll while joined');
  ok(!p.errors.length, 'no page errors', p.errors);
  await p.close();
}

console.log('Panel before the SQL (?nokey=1): old channel and search, 20 s poll');
{
  const p = await open('/panel?st=seed&n=8&nokey=1');
  const b = (await binds(p))[0].b;
  ok(b.includes('slide_shots:*:file_key=eq.' + (await p.evaluate(() => fileKey()))) && b.includes('slide_assignments:*'), 'old bindings', b);
  ok((await p.evaluate(() => document.body.innerText)).length > 50, 'panel renders');
  ok(!p.errors.length, 'no page errors', p.errors);
  await p.close();
}

console.log('Panel, channel refused (?rt=fail): polls every 20 s');
{
  const p = await open('/panel?st=seed&n=8&rt=fail');
  ok(await p.evaluate(() => !S.rtJoined && S.rtLegacy), 'fell back to the old channel', await binds(p));
  await qlog(p); await p.waitForTimeout(21000);
  ok((await qlog(p)).some((q) => q.startsWith('slide_shots')), 'polled within 21 s');
  await p.close();
}

console.log('Panel, DM compile bar');
{
  const p = await open('/panel?stage=ready&dm=1');
  ok(await p.evaluate(() => !document.getElementById('cbar').hidden), 'bar shown', await p.evaluate(() => document.getElementById('cbar').innerText));
  const before = await p.evaluate(() => document.getElementById('cbar').innerText);
  await qlog(p);
  await p.evaluate(() => { const r = window.__db.slide_shots.find((x) => x.status === 'approved' && !x.alternative_of); r.status = 'changes'; window.__rtEmit('slide_shots', 'UPDATE', Object.assign({}, r, { order_key: '45236' })); });
  await p.waitForTimeout(5000);
  const after = await p.evaluate(() => document.getElementById('cbar').innerText);
  ok(before !== after, 'bar follows a live change', [before, after]);
  ok(!(await qlog(p)).some((q) => /~/.test(q)), 'stagePlan without ilike');
  ok(!p.errors.length, 'no page errors', p.errors);
  await p.close();
}

console.log('Dashboard (DM, team Cascade)');
{
  const p = await open('/review', 1280, 760);
  const ch = await binds(p);
  ok(ch.length === 1 && ch[0].joined, 'one channel', ch.map((c) => c.topic));
  const b = ch[0].b;
  ok(b.includes('slide_shots:*:team=eq.Cascade') && b.includes('shot_comments:*:team=eq.Cascade') && b.includes('slide_shots:DELETE'), 'team filter + deletes', b);
  ok(!b.some((x) => x.startsWith('project_status')), 'no project_status');
  ok(b.some((x) => x.startsWith('slide_shots:*:order_key=in.(')), 'tag-team orders by key', b.filter((x) => x.includes('in.(')));
  // A send in one order: only that order is read again, after ~3 s
  const proj = await p.evaluate(() => Object.values(S.projects).find((x) => x.slides.length));
  await qlog(p);
  await p.evaluate((name) => { const r = window.__db.slide_shots.find((x) => x.project === name); r.status = 'approved'; window.__rtEmit('slide_shots', 'UPDATE', Object.assign({}, r)); }, proj.name);
  await p.waitForTimeout(1500);
  ok((await p.evaluate(() => window.__qlog.length)) === 0, 'nothing read before the 3 s debounce');
  await p.waitForTimeout(2500);
  const q = await qlog(p);
  ok(q.some((x) => x === 'slide_shots[order_key]') && !q.includes('profiles'), 'only that order reloaded', q);
  ok(await p.evaluate((name) => window.__db.slide_shots.filter((x) => x.project === name && x.status === 'approved').every((r) => S.shots.find((s) => s.id === r.id).status === 'approved'), proj.name), 'board has the new status');
  // Review page: details are fetched for the open version only
  ok(await p.evaluate(() => S.shots.every((s) => s.details === undefined)), 'board rows without details');
  await p.evaluate((key) => openProject(S.projects[key]), proj.key); await p.waitForTimeout(2000);
  const det = await p.evaluate(() => document.getElementById('detailsPop').textContent);
  ok(/Font used|Fonts|weren.t captured/.test(det), 'review page still shows the details', det.slice(0, 80));
  ok((await qlog(p)).includes('slide_shots[id]'), 'details read for the open version');
  ok(!p.errors.length, 'no page errors', p.errors);
  await p.close();
}

console.log('Dashboard before the SQL (?nokey=1)');
{
  const p = await open('/review?nokey=1', 1280, 760);
  const b = (await binds(p))[0].b;
  ok(b.includes('slide_shots:*') && !b.some((x) => x.includes('order_key')), 'unfiltered channel', b);
  ok(await p.evaluate(() => Object.keys(S.projects).length > 0), 'board loads');
  await qlog(p);
  await p.evaluate(() => { const r = window.__db.slide_shots[0]; window.__rtEmit('slide_shots', 'UPDATE', Object.assign({}, r)); });
  await p.waitForTimeout(4000);
  ok((await qlog(p)).includes('profiles'), 'full reload instead');
  ok(!p.errors.length, 'no page errors', p.errors);
  await p.close();
}

await browser.close(); server.close();
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
