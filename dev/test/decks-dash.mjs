// Multiple decks per order on the dashboard (18 Dec 2026): mock order #351265 with 3 decks (dev/mock-review.js ?decks=…).
// Checks the review page deck dropdown, the stage banner, Distribution rows, the Assign dialog with decks, and that a
// single-deck order shows no deck UI. Screenshots in shots/multi-deck/.   node dev/test/decks-dash.mjs
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';

const port = 5700 + Math.floor(Math.random() * 200), server = await startServer(port);
const browser = await chromium.launch();
const OUT = 'shots/multi-deck/';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
async function open(q, w = 1280, h = 800) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://localhost:${port}/review?${q}`); await page.waitForTimeout(1800);
  page.errs = errs; return page;
}
const text = (page, sel) => page.$eval(sel, (e) => e.textContent.trim()).catch(() => '');

// 1. Review page, side strip: deck dropdown, Deck 1 first
{
  const page = await open('decks=3&order=351265&slide=1', 1440, 900);
  await page.waitForTimeout(600);
  ok(!(await page.$eval('#rvDeck', (e) => e.hidden)), 'deck dropdown shown for a 3-deck order');
  ok((await text(page, '#rvDeck .rv-deckbtn span')) === 'Deck 1', 'Deck 1 shown first');
  const n1 = await page.$$eval('#rvRail .rv-thumb', (a) => a.length);
  ok(n1 === 12, 'Deck 1 strip has 12 slides (' + n1 + ')');
  await page.screenshot({ path: OUT + 'review-side-deck1.png' });
  await page.click('#rvDeck .rv-deckbtn'); await page.waitForTimeout(200);
  const items = await page.$$eval('#rvDeck .rv-deckitem', (a) => a.map((x) => x.textContent));
  ok(items.length === 3 && /^Deck 1Annual report12\/12approved$/.test(items[0]) && !/slides/.test(items.join('')), 'menu: ' + items.join(' | '));
  await page.screenshot({ path: OUT + 'review-deck-menu.png' });
  await page.click('#rvDeck .rv-deckitem:nth-child(2)'); await page.waitForTimeout(500);
  ok((await text(page, '#rvDeck .rv-deckbtn span')) === 'Deck 2', 'switched to Deck 2');
  const labels = await page.$$eval('#rvRail .rv-thumb .n', (a) => a.map((x) => x.textContent));
  ok(labels.join(',') === '1,2,3,4,5,6,7,8', 'Deck 2 positions start at 1: ' + labels.join(','));
  const pr = await page.$eval('#rvProgress', (e) => e.getAttribute('aria-label'));
  ok(/2 of 8/.test(pr), 'progress follows the deck: ' + pr);
  await page.screenshot({ path: OUT + 'review-side-deck2.png' });
  ok(!page.errs.length, 'no page errors ' + page.errs.join(' | '));
  await page.close();
}
// 2. Top strip (≤ 1200px)
{
  const page = await open('decks=3&order=351265&slide=1', 1100, 900);
  await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + 'review-top-deck1.png' });
  ok(!(await page.$eval('#rvDeck', (e) => e.hidden)), 'deck dropdown shown');
  ok(await page.$eval('#rvDeck', (e) => !!e.closest('.rv-head') && e.nextElementSibling && e.nextElementSibling.id === 'rvAdjust'), 'narrow: deck dropdown in the header, before Adjust');
  await page.click('.rv-deckbtn'); await page.waitForTimeout(200);
  const m = await page.$eval('.rv-deckmenu', (e) => { const r = e.getBoundingClientRect(); return { r: r.right, w: innerWidth }; });
  ok(m.r <= m.w, 'narrow: deck menu inside the window');
  await page.screenshot({ path: OUT + 'review-top-deck-menu.png' });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(400);
  ok(await page.$eval('#rvDeck', (e) => !!e.closest('.rv-strip')), 'wide again: deck dropdown back in the side strip');
  await page.close();
}
// 3. Banner: 2 of 3 uploaded; then every deck on Drive
{
  const page = await open('decks=up&order=351265&slide=1', 1440, 900); await page.waitForTimeout(600);
  const t = await text(page, '#rvStageBannerText');
  ok(t === '2 of 3 decks are uploaded. Deck 2 · Appendix is left.', 'banner: ' + t);
  ok(await page.$eval('#rvStageBannerBtn', (e) => e.hidden), 'no Add Revision 1 yet');
  await page.screenshot({ path: OUT + 'review-banner-2of3.png' }); await page.close();
  const p2 = await open('decks=done&order=351265&slide=1', 1440, 900); await p2.waitForTimeout(600);
  ok((await text(p2, '#rvStageBannerText')) === 'First Draft is uploaded successfully.', 'all decks on Drive: done banner');
  ok((await text(p2, '#rvStageBannerBtn')) === 'Add Revision 1', 'Add Revision 1 offered');
  await p2.screenshot({ path: OUT + 'review-banner-done.png' }); await p2.close();
}
// 4. Distribution: one row per order and deck
{
  const page = await open('decks=3&dist=1', 1280, 900);
  await page.click('.bd-nav[data-view="distribution"]'); await page.waitForTimeout(500);
  const rows = await page.$$eval('.dd-order', (a) => a.map((x) => x.textContent));
  ok(rows.some((r) => r === 'Order #351265 · Deck 2') && rows.some((r) => r === 'Order #351265 · Deck 1'), 'Distribution rows: ' + rows.filter((r) => /351265/.test(r)).join(' | '));
  await page.screenshot({ path: OUT + 'distribution.png', fullPage: true }); await page.close();
}
// 5. Assign dialog: Adjust a 3-deck order, add Revision 1 with a new slide in Deck 2
{
  const page = await open('decks=3&order=351265&slide=1', 1440, 900); await page.waitForTimeout(600);
  await page.click('#rvAdjust'); await page.waitForTimeout(400);
  const decks = await page.$$eval('#asDecks .as-deckrow', (a) => a.map((x) => x.querySelector('.nm').value + '/' + x.querySelector('.ct input').value));
  ok(decks.join(',') === 'Annual report/12,Appendix/8,Speaker notes/5', 'decks prefilled: ' + decks.join(','));
  const rowDecks = await page.$$eval('#asRows select.as-deck', (a) => a.map((x) => x.value));
  ok(rowDecks.join(',') === '1,2,2,3', 'rows sorted by deck: ' + rowDecks.join(','));
  await page.screenshot({ path: OUT + 'assign-adjust.png' });
  // same position in two decks is fine: save as is
  await page.click('#asSave'); await page.waitForTimeout(800);
  ok(!(await page.$eval('#assignDialog', (d) => d.open)), 'saved (slide 1 in Deck 1 and in Deck 2 is not a conflict)');
  const rowsDb = await page.evaluate(() => window.__db.slide_assignments.filter((a) => a.order_key === '351265').map((a) => a.deck_no + ':' + a.slides.join('-')));
  ok(rowsDb.sort().join(',') === '1:1-2-3-4-5-6-7-8-9-10-11-12,2:1-2-3-4-5,2:6-7-8,3:1-2-3-4-5', 'saved rows keep their deck: ' + rowsDb.join(','));
  // a slide past the deck's size
  await page.click('#rvAdjust'); await page.waitForTimeout(400);
  await page.fill('#asRows .as-row:nth-child(4) .as-sl[data-t="fu"]', '1-6');
  await page.click('#asSave'); await page.waitForTimeout(300);
  ok(/Slide 6 of Deck 3 isn't there: Deck 3 has 5 slides/.test(await text(page, '#asErr')), 'range checked per deck: ' + await text(page, '#asErr'));
  await page.keyboard.press('Escape'); await page.close();
}
{
  const page = await open('decks=done&order=351265&slide=1', 1440, 900); await page.waitForTimeout(600);
  await page.click('#rvStageBannerBtn'); await page.waitForTimeout(400);
  ok((await text(page, '#asTitle')) === 'Add Revision 1', 'Add Revision 1 dialog');
  await page.click('#asAddNew'); await page.waitForTimeout(200);
  await page.selectOption('#asNews .as-row select.as-who', 'uBudi');
  await page.selectOption('#asNews .as-row select.as-deck', '2');
  ok((await text(page, '#asNews .as-nbtext')) === 'Deck 2 has 8 slides. New slides should start at 9.', 'new slide info per deck: ' + await text(page, '#asNews .as-nbtext'));
  await page.fill('#asNews .as-row .as-sl[data-t="fu"]', '8');
  await page.selectOption('#asRows .as-row select.as-who', 'uThomas');
  await page.selectOption('#asRows .as-row select.as-deck', '1');
  await page.fill('#asRows .as-row .as-sl[data-t="f05"]', '2');
  await page.evaluate(() => { const i = document.querySelector('#asDueSlot .as-duein'); const d = new Date(Date.now() + 864e5); i.value = d.toISOString().slice(0, 11) + '17:00'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.click('#asSave'); await page.waitForTimeout(300);
  ok(/New slides start at 9/.test(await text(page, '#asNews .as-nberr')), 'new slide must start after Deck 2: ' + await text(page, '#asNews .as-nberr'));
  await page.fill('#asNews .as-row .as-sl[data-t="fu"]', '9');
  await page.screenshot({ path: OUT + 'assign-add-revision.png' });
  await page.click('#asSave'); await page.waitForTimeout(900);
  const db = await page.evaluate(() => ({ rows: window.__db.slide_assignments.filter((a) => a.order_key === '351265' && a.stage === 'Revision 1').map((a) => a.deck_no + ':' + a.kind + ':' + a.slides.join('-')),
    st: window.__db.order_stages.filter((r) => r.stage === 'Revision 1').map((r) => r.deck_no + ':' + r.base_count) }));
  ok(db.rows.sort().join(',') === '1:work:2,2:new:9', 'Revision 1 rows: ' + db.rows.join(','));
  ok(db.st.sort().join(',') === '1:12,2:8,3:5', 'Revision 1 deck sizes: ' + db.st.join(','));
  await page.close();
}
// 6. New order with decks: + Deck adds Deck 1 and Deck 2
{
  const page = await open('decks=3', 1440, 900);
  await page.click('.bd-new'); await page.waitForTimeout(400);
  ok(!(await page.$eval('#asAddDeck', (e) => e.hidden)), '+ Deck shown');
  ok(await page.$eval('#asDecks', (e) => e.hidden), 'no deck rows before + Deck');
  await page.click('#asAddDeck'); await page.waitForTimeout(200);
  ok((await page.$$('#asDecks .as-deckrow')).length === 2, 'first + Deck adds Deck 1 and Deck 2');
  await page.fill('#asDecks .as-deckrow:nth-child(1) .nm', 'Annual report'); await page.fill('#asDecks .as-deckrow:nth-child(1) .ct input', '12');
  await page.fill('#asDecks .as-deckrow:nth-child(2) .nm', 'Appendix'); await page.fill('#asDecks .as-deckrow:nth-child(2) .ct input', '8');
  await page.screenshot({ path: OUT + 'assign-new-2decks.png' });
  await page.click('#asRows select.as-deck'); await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + 'assign-deck-menu.png' });
  await page.keyboard.press('Escape');
  await page.click('#asDecks .as-deckrow:nth-child(2) .as-deckx'); await page.waitForTimeout(200);
  ok(await page.$eval('#asDecks', (e) => e.hidden), 'removing Deck 2 goes back to one deck (no deck UI)');
  await page.keyboard.press('Escape'); await page.close();
}
// 7. Single-deck order unchanged; before the SQL no + Deck
{
  const page = await open('order=45236&slide=1', 1440, 900); await page.waitForTimeout(600);
  ok(await page.$eval('#rvDeck', (e) => e.hidden), 'single-deck order: no deck dropdown');
  ok(!(await page.$('.bd-decks')), 'no DECKS chip on single-deck cards');
  await page.close();
  const p0 = await open('decks=0', 1280, 800);
  await p0.click('.bd-new'); await p0.waitForTimeout(300);
  ok(await p0.$eval('#asAddDeck', (e) => e.hidden), 'before sql/order-decks.sql: no + Deck');
  ok(!p0.errs.length, 'no page errors without the table ' + p0.errs.join(' | '));
  await p0.close();
}
await browser.close(); server.close();
console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
