// Final content check (v2.99): drives the mock compile flows and saves captures to shots/content-check-v299/
import { chromium } from 'playwright';
const B = 'http://localhost:5173/panel?dm=1&';
const OUT = 'shots/content-check-v299/';
const b = await chromium.launch();
const log = (...a) => console.log(...a);
async function page(q) { const p = await b.newPage({ viewport: { width: 320, height: 760 } }); p.on('pageerror', (e) => log('  PAGEERROR', e.message)); await p.goto(B + q); await p.waitForTimeout(1500); return p; }
const state = (p) => p.evaluate(() => { const r = document.getElementById('fccStep'); return r ? { sum: (r.querySelector('.fcc-sum') || {}).textContent || '', rows: [...r.querySelectorAll('.fcc-row')].map((x) => x.textContent), cls: r.className } : null; });
async function openBar(p) { await p.click('#cbar'); await p.waitForTimeout(1800); }
async function compile(p, mode) {
  await openBar(p);
  const any = await p.$('#cpBtn2:not([hidden])'); // Continue anyway etc. not expected here
  if (await p.isVisible('#cpSteps .cp-step.warn .cp-act')) { await p.click('#cpSteps .cp-step.warn .cp-act'); await p.waitForTimeout(1500); }   // Continue anyway
  if (mode) { const r = await p.$(`input[type=radio][value=${mode}]`); if (r) await r.check(); }
  if (await p.isVisible('#cpBtn')) { await p.click('#cpBtn'); await p.waitForTimeout(3500); }
}
async function shot(p, name) { await p.screenshot({ path: OUT + name + '.png' }); }
const cases = [
  ['fd-keep-diff', 'stage=ready&fcc=diff', 'keep'],
  ['fd-keep-ok', 'stage=ready&fcc=ok', 'keep'],
  ['fd-sample-only-diff', 'stage=fdsample&fcc=diff', 'only'],
  ['sd-only-diff', 'stage=sample&fcc=diff', 'only'],
  ['fd-none', 'stage=ready&fcc=none', 'keep'],
  ['fd-error', 'stage=ready&fcc=fail', 'keep'],
  ['rev-hidden', 'stage=rev&fcc=diff', null],
  ['fd-all-alt', 'stage=ready&fcc=all', 'keep'],
];
for (const [name, q, mode] of cases) {
  const p = await page(q);
  await compile(p, mode);
  log(name, JSON.stringify(await state(p)), 'buttons:', await p.evaluate(() => [document.getElementById('cpBtn'), document.getElementById('cpBtn2')].filter((x) => !x.hidden).map((x) => x.textContent + (x.disabled ? '(disabled)' : '')).join(' | ')));
  await shot(p, name);
  await p.close();
}
// C8: compiled before v2.99 (no checks in the mark): positions from the plan
{ const p = await page('stage=again&fcc=diff'); await openBar(p); await p.waitForTimeout(1500); log('c8-again', JSON.stringify(await state(p))); await shot(p, 'c8-again'); await p.close(); }
// C8 checking state (slow engine), captured mid-run
{ const p = await page('stage=again&fcc=ok'); await p.evaluate(() => { const o = window.PowerPoint.run; window.PowerPoint.run = async (f) => { await new Promise((r) => setTimeout(r, 400)); return o(f); }; });
  await p.click('#cbar'); await p.waitForFunction(() => /Comparing/.test((document.querySelector('#fccStep .fcc-sum') || {}).textContent || ''), null, { timeout: 15000 });
  log('checking', JSON.stringify(await state(p))); await shot(p, 'checking'); await p.close(); }
// No original, then choose one: the check runs at once
{ const p = await page('stage=again&fcc=none'); await openBar(p); await p.waitForTimeout(1200); log('none', JSON.stringify(await state(p)));
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.fcc-pick')]); await fc.setFiles({ name: 'Original.pptx', mimeType: 'application/zip', buffer: Buffer.from('PK fake') });
  await p.waitForTimeout(2500); log('after choose', JSON.stringify(await state(p))); await p.close(); }
// Row click: back to the slide, its Content check bar open; DM bar on someone else's compiled slide
{ const p = await page('stage=ready&fcc=diff'); await compile(p, 'keep');
  const rows = await p.$$('.fcc-row'); const label = await rows[0].textContent(); await rows[0].click(); await p.waitForTimeout(2500);
  log('row click', label, JSON.stringify(await p.evaluate(() => ({ view: !document.getElementById('appView').hidden, head: document.getElementById('headSlide').textContent, bar: !document.getElementById('cmp').hidden, open: document.getElementById('cmp').classList.contains('open'), status: (document.querySelector('#cmpBody .cmp-msg') || {}).textContent, title: document.querySelector('.cmp-title').textContent }))));
  await shot(p, 'row-click-bar');
  // back to the compile view: results stay
  await p.click('#cbar'); await p.waitForTimeout(2500); log('back, kept', JSON.stringify(await state(p)));
  // a slide that isn't compiled (slide 6 of the customer's file): no bar for the DM
  await p.evaluate(() => { window.__sel = 6; refreshDeck(); }); await p.click('#cpBar'); await p.waitForTimeout(1500);
  log('slide 6 (not compiled)', JSON.stringify(await p.evaluate(() => ({ head: document.getElementById('headSlide').textContent, bar: !document.getElementById('cmp').hidden }))));
  await p.close(); }
await b.close();
