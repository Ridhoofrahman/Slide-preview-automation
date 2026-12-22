// Dashboard 1.9 (22 Dec 2026): Notification settings (account menu + dialog, Figma 1884:26800 / 1884:26868) and the order
// card ⋯ menu (Figma 1884:30882): Copy final link only when the order's stage is on Drive, a nested deck menu for 2+ decks.
// Mocks: /review?ns=missing|hourly|fail, ?viewer=1|temp, ?decks=up|done. Screenshots in shots/notify-settings/.
// node dev/test/notify-menu.mjs
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';

const port = 5700 + Math.floor(Math.random() * 200); await startServer(port);
const browser = await chromium.launch();
const OUT = 'shots/notify-settings/';
let fails = 0;
const ok = (c, m, extra) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || extra === undefined ? '' : ' ' + JSON.stringify(extra))); if (!c) fails++; };
async function open(q, w = 1280, h = 800) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`http://localhost:${port}/review?${q}`); await page.waitForTimeout(1800);
  page.errs = errs; return page;
}
const visible = (page, sel) => page.$eval(sel, (e) => !e.hidden && e.getClientRects().length > 0).catch(() => false);
const items = (page) => page.$$eval('.bd-cmenu > .bd-menuitem', (a) => a.map((x) => x.textContent));
const card = (page, order) => page.$(`.bd-card:has(h3:text-is("Order #${order}"))`);
async function menuOf(page, order) { const c = await card(page, order); await (await c.$('.bd-more')).click(); await page.waitForTimeout(150); return c; }

// 1. Account menu item: DMs and active Temporary DMs, once the table exists
{
  const page = await open('dist=1');
  await page.click('#meBtn'); await page.waitForTimeout(150);
  const list = await page.$$eval('#meMenu .bd-menuitem', (a) => a.filter((x) => !x.hidden).map((x) => x.textContent));
  ok(list[0] === 'Notification settings' && list[1] === 'Assign temporary DM', 'DM: Notification settings first, above Assign temporary DM', list);
  await page.screenshot({ path: OUT + '1-account-menu.png' });
  await page.click('#nsOpen'); await page.waitForTimeout(200);
  ok(await page.$eval('#nsDialog', (d) => d.open), 'dialog opens');
  ok((await page.$eval('#nsTitle', (e) => e.textContent)) === 'Notification settings', 'title');
  ok((await page.$eval('#nsDesc', (e) => e.textContent)) === 'Choose when you’d like to receive order updates in Slack.', 'subtitle');
  const opts = await page.$$eval('.ns-opt', (a) => a.map((x) => [x.querySelector('input').value, x.querySelector('.ns-name').textContent, x.querySelector('input').checked]));
  ok(JSON.stringify(opts.map((o) => o[1])) === JSON.stringify(['When a slide is done', 'When a designer is done', 'Hourly summary', 'Off']), 'options in the prompt order', opts);
  ok(opts[0][2] && opts.filter((o) => o[2]).length === 1, 'no saved choice: When a slide is done is selected');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.value === 'slide'), 'focus on the selected option');
  const box = await page.$eval('#nsDialog', (d) => { const r = d.getBoundingClientRect(); return [Math.round(r.width)]; });
  ok(box[0] === 600, 'dialog 600 wide (Figma 480 at 0.8 scale)', box);
  const geo = await page.$eval('.ns-opt', (o) => { const d = o.querySelector('.ns-dot').getBoundingClientRect(), r = o.getBoundingClientRect(), s = o.querySelector('.ns-sub').getBoundingClientRect(); return [Math.round(d.width), Math.round(d.left - r.left), Math.round(s.left - r.left), Math.round(d.top - r.top)]; });
  ok(JSON.stringify(geo) === JSON.stringify([16, 12, 36, 10]), 'option: 16px dot 12px in, description 24px after the dot, dot centred on the 20px title line', geo);
  await page.screenshot({ path: OUT + '2-dialog-default.png' });
  // Real radio keys: arrows move the selection, focus ring visible
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  ok(await page.evaluate(() => document.activeElement.value === 'hourly' && document.activeElement.checked), 'ArrowDown ×2 → Hourly summary');
  const ring = await page.$eval('.ns-opt input:checked + .ns-dot', (e) => getComputedStyle(e).outlineStyle);
  ok(ring === 'solid', 'visible focus ring on the radio', ring);
  await page.screenshot({ path: OUT + '3-dialog-keyboard.png' });
  // Esc closes without saving
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  ok(!(await page.$eval('#nsDialog', (d) => d.open)), 'Esc closes');
  ok((await page.evaluate(() => window.__db.notification_settings.length)) === 0, 'nothing saved after Esc');
  await page.click('#meBtn'); await page.click('#nsOpen'); await page.waitForTimeout(150);
  ok(await page.$eval('input[value="slide"]', (e) => e.checked), 'reopened: still When a slide is done');
  // Save
  await page.click('.ns-opt:has(input[value="designer"])'); await page.click('#nsSave'); await page.waitForTimeout(300);
  ok(!(await page.$eval('#nsDialog', (d) => d.open)), 'Save closes');
  const saved = await page.evaluate(() => window.__db.notification_settings);
  ok(saved.length === 1 && saved[0].user_id === 'dm1' && saved[0].review_mode === 'designer', 'saved one row for me', saved);
  await page.click('#meBtn'); await page.click('#nsOpen'); await page.waitForTimeout(150);
  ok(await page.$eval('input[value="designer"]', (e) => e.checked), 'reopened: shows the saved choice');
  await page.click('#nsCancel');
  ok(page.errs.length === 0, 'no page errors', page.errs);
  await page.close();
}
{ // A saved choice is read at sign-in
  const page = await open('dist=1&ns=hourly');
  await page.click('#meBtn'); await page.click('#nsOpen'); await page.waitForTimeout(150);
  ok(await page.$eval('input[value="hourly"]', (e) => e.checked), 'saved Hourly summary is selected');
  await page.screenshot({ path: OUT + '4-dialog-hourly.png' });
  await page.close();
}
{ // Save fails: dialog stays open with an error, nothing changes
  const page = await open('dist=1&ns=fail');
  await page.click('#meBtn'); await page.click('#nsOpen'); await page.waitForTimeout(150);
  await page.click('.ns-opt:has(input[value="off"])'); await page.click('#nsSave'); await page.waitForTimeout(300);
  ok(await page.$eval('#nsDialog', (d) => d.open), 'failed save: dialog stays open');
  ok((await page.$eval('#nsErr', (e) => e.textContent)) === 'Couldn’t save your setting. Try again.', 'failed save: error shown');
  await page.screenshot({ path: OUT + '5-dialog-error.png' });
  await page.keyboard.press('Escape'); await page.click('#meBtn'); await page.click('#nsOpen'); await page.waitForTimeout(150);
  ok(await page.$eval('input[value="slide"]', (e) => e.checked), 'failed save: setting unchanged');
  await page.close();
}
for (const [q, want, what] of [['dist=1&ns=missing', false, 'before the SQL: item hidden'], ['dist=1&viewer=1', false, 'designer (viewer): item hidden'],
  ['dist=1&viewer=temp', true, 'active Temporary DM: item shown']]) {
  const page = await open(q);
  await page.click('#meBtn'); await page.waitForTimeout(150);
  ok((await visible(page, '#nsOpen')) === want, what);
  if (q.includes('temp')) await page.screenshot({ path: OUT + '6-account-menu-temp-dm.png' });
  await page.close();
}

// 2. Order card ⋯ menu
{
  const page = await open('');
  await menuOf(page, '351265');
  ok(JSON.stringify(await items(page)) === JSON.stringify(['Assign order', 'Delete order']), 'not on Drive: no Copy final link, no Compile', await items(page));
  await page.screenshot({ path: OUT + '7-menu-not-uploaded.png', clip: { x: 0, y: 0, width: 1280, height: 480 } });
  await page.keyboard.press('Escape');
  const c = await menuOf(page, '45236');
  ok(JSON.stringify(await items(page)) === JSON.stringify(['Copy final link', 'Assign order', 'Delete order']), 'uploaded, one deck: Copy final link first', await items(page));
  const g = await page.evaluate(() => { const m = document.querySelector('.bd-cmenu').getBoundingClientRect(), a = document.querySelector('.bd-more[aria-expanded="true"]').getBoundingClientRect(), i = document.querySelector('.bd-cmenu .bd-menuitem').getBoundingClientRect();
    return { w: Math.round(m.width), dx: Math.round(m.left - a.left), dy: Math.round(m.top - a.bottom), ih: Math.round(i.height), sh: getComputedStyle(document.querySelector('.bd-cmenu')).boxShadow.includes('rgba(163, 173, 194') }; });
  ok(g.w === 180 && g.dx === -5 && g.dy === 8 && g.ih === 38 && g.sh, 'menu 180 wide, 5px left of ⋯, 8px under it, items 38 high, Shadow/m', g);
  await page.screenshot({ path: OUT + '8-menu-one-deck.png', clip: { x: 0, y: 0, width: 1280, height: 480 } });
  await page.click('.bd-cmenu .bd-menuitem:has-text("Copy final link")'); await page.waitForTimeout(300);
  ok((await page.evaluate(() => navigator.clipboard.readText())) === 'https://drive.google.com/file/d/mock2/view', 'one deck: click copies the link');
  ok((await page.$eval('#toast', (e) => e.textContent)) === 'Link to Revision 1 copied', 'copied feedback as before');
  ok(!(await page.$('.bd-cmenu')), 'menu closes after copying');
  // Keyboard: Enter on ⋯ focuses the first item, arrows move, Esc returns to ⋯
  await (await c.$('.bd-more')).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => document.activeElement.textContent === 'Copy final link'), 'Enter on ⋯: focus on the first item');
  await page.keyboard.press('ArrowDown'); ok(await page.evaluate(() => document.activeElement.textContent === 'Assign order'), 'ArrowDown moves');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); ok(await page.evaluate(() => document.activeElement.textContent === 'Delete order'), 'ArrowUp wraps');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  ok(!(await page.$('.bd-cmenu')) && (await page.evaluate(() => document.activeElement.classList.contains('bd-more'))), 'Esc closes and returns to ⋯');
  ok(page.errs.length === 0, 'no page errors', page.errs);
  await page.close();
}
{ // Temporary DM: no Delete order
  const page = await open('dist=1&viewer=temp');
  await page.click('.bd-nav[data-view="orders"] button'); await page.waitForTimeout(300);
  const cs = await page.$$('.bd-card'); if (cs.length) { await (await cs[0].$('.bd-more')).click(); await page.waitForTimeout(150); }
  ok(!(await items(page)).includes('Delete order') && (await items(page)).includes('Assign order'), 'Temporary DM: Assign order, no Delete order', await items(page));
  await page.close();
}
{ // 2 of 3 decks uploaded: hidden
  const page = await open('decks=up');
  await menuOf(page, '351265');
  ok(!(await items(page)).includes('Copy final link'), '2 of 3 decks on Drive: Copy final link hidden', await items(page));
  await page.close();
}
{ // Every deck uploaded: nested menu
  const page = await open('decks=done', 1280, 1000);
  await menuOf(page, '351265');
  ok((await items(page))[0] === 'Copy final link', 'all decks on Drive: Copy final link first');
  const parent = '.bd-cmenu > .bd-menuitem[aria-haspopup="menu"]';
  ok(!!(await page.$(parent + ' svg')), 'chevron right on the item');
  await page.hover(parent); await page.waitForTimeout(150);
  ok(await visible(page, '.bd-sub'), 'hover opens the nested menu');
  const subItems = await page.$$eval('.bd-sub .rv-deckitem', (a) => a.map((x) => [...x.querySelectorAll('.t > *')].map((y) => y.textContent).join(' / ')));
  ok(JSON.stringify(subItems) === JSON.stringify(['Deck 1 / Annual report', 'Deck 2 / Appendix', 'Deck 3 / Speaker notes']), 'one item per deck, "Deck N" over the name, no status', subItems);
  ok(!(await page.$('.bd-sub .st')), 'no status in the nested items');
  const pos = await page.evaluate(() => { const s = document.querySelector('.bd-sub').getBoundingClientRect(), m = document.querySelector('.bd-cmenu').getBoundingClientRect(), p = document.querySelector('.bd-cmenu > .bd-menuitem').getBoundingClientRect(), f = document.querySelector('.bd-sub .rv-deckitem').getBoundingClientRect();
    return { right: s.left >= m.right, gap: Math.round(s.left - m.right), level: Math.round(f.top - p.top) }; });
  ok(pos.right && pos.gap === 4 && pos.level === 0, 'nested menu right of the menu, 4px apart, first deck level with the item', pos);
  // Move the pointer across into the nested menu: it stays open
  const sb = await page.$eval('.bd-sub .rv-deckitem:nth-child(2)', (e) => { const r = e.getBoundingClientRect(); return [r.left + 20, r.top + 10]; });
  await page.mouse.move(sb[0], sb[1], { steps: 8 }); await page.waitForTimeout(400);
  ok(await visible(page, '.bd-sub'), 'stays open while the pointer moves into it');
  await page.screenshot({ path: OUT + '9-menu-decks-nested.png' });
  await page.click('.bd-sub .rv-deckitem:nth-child(2)'); await page.waitForTimeout(300);
  ok((await page.evaluate(() => navigator.clipboard.readText())) === 'https://drive.google.com/file/d/mockdeck2/view', 'click Deck 2 copies Deck 2 link');
  ok((await page.$eval('#toast', (e) => e.textContent)) === 'Link to Deck 2 copied', 'copied feedback');
  // Click and keys
  await menuOf(page, '351265');
  await page.mouse.move(5, 5); await page.click(parent); await page.waitForTimeout(150);
  ok(await visible(page, '.bd-sub'), 'click opens it');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  await menuOf(page, '351265'); await page.mouse.move(5, 5);
  await page.focus(parent); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => document.activeElement.closest('.bd-sub') && document.activeElement.textContent.startsWith('Deck 1')), 'ArrowRight opens and focuses Deck 1');
  await page.keyboard.press('ArrowDown'); ok(await page.evaluate(() => document.activeElement.textContent.startsWith('Deck 2')), 'ArrowDown in the nested menu');
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100);
  ok(!(await visible(page, '.bd-sub')) && (await page.evaluate(() => document.activeElement.textContent === 'Copy final link')), 'ArrowLeft closes it, focus back on the item');
  await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => !!document.activeElement.closest('.bd-sub')), 'Enter opens it with focus inside');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  ok(!(await visible(page, '.bd-sub')) && !!(await page.$('.bd-cmenu')), 'Esc in the nested menu closes only that');
  await page.keyboard.press('Escape');
  ok(page.errs.length === 0, 'no page errors', page.errs);
  await page.close();
}
{ // Last card on the right: menu and nested menu open to the left (a window width where the 3-deck order is the last card in its row)
  let done = false;
  for (const w of [1100, 1180, 1280, 1366, 1440, 1536, 1600, 1720, 1920]) {
    const page = await open('decks=done', w, 800);
    const last = await page.evaluate(() => { const c = [...document.querySelectorAll('.bd-card')].find((x) => x.querySelector('h3').textContent === 'Order #351265');
      const r = c.getBoundingClientRect(); return innerWidth - r.right < r.width; });
    if (!last) { await page.close(); continue; }
    await menuOf(page, '351265');
    const g1 = await page.evaluate(() => { const m = document.querySelector('.bd-cmenu').getBoundingClientRect(), a = document.querySelector('.bd-more[aria-expanded="true"]').getBoundingClientRect(); return { right: Math.round(m.right), anchorRight: Math.round(a.right), vw: innerWidth }; });
    ok(g1.right <= g1.vw - 8 && g1.right === g1.anchorRight + 5, 'last card (window ' + w + '): the menu opens to the left of ⋯, inside the window', g1);
    await page.hover('.bd-cmenu > .bd-menuitem[aria-haspopup="menu"]'); await page.waitForTimeout(150);
    const g2 = await page.evaluate(() => { const s = document.querySelector('.bd-sub').getBoundingClientRect(), m = document.querySelector('.bd-cmenu').getBoundingClientRect(); return { left: s.right <= m.left, gap: Math.round(m.left - s.right), inside: s.left >= 0 }; });
    ok(g2.left && g2.gap === 4 && g2.inside, 'nested menu opens to the left, 4px apart', g2);
    await page.screenshot({ path: OUT + '10-menu-last-card.png' });
    await page.close(); done = true; break;
  }
  ok(done, 'found a window width where the 3-deck order is the last card');
}
await browser.close();
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
