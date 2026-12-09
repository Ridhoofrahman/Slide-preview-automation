// Change Order ID (v3.02, pilot #354971): a file first linked to the wrong order (#11111, ?wrong=1) is switched to #45236.
// Captures in shots/change-order-v302/
import { chromium } from 'playwright';
const OUT = 'shots/change-order-v302/';
const b = await chromium.launch();
const log = (...a) => console.log(...a);
let fails = 0; const ok = (c, m) => { log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const ctx = await b.newContext({ viewport: { width: 320, height: 694 } });
const p = await ctx.newPage(); p.on('pageerror', (e) => log('  PAGEERROR', e.message));
// Record every text the slide header shows, to catch a flicker (local position first, then remapped)
await p.addInitScript(() => { window.__heads = []; new MutationObserver(() => { const h = document.getElementById('headSlide'), a = document.getElementById('appView'); if (h && a && !a.hidden) { const t = h.textContent; if (window.__heads[window.__heads.length - 1] !== t) window.__heads.push(t); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true }); });
const head = () => p.evaluate(() => ({ order: document.getElementById('projectName').textContent, slide: document.getElementById('headSlide').textContent, status: document.getElementById('curStatus').hidden ? '' : document.getElementById('curStatus').textContent, tags: [...document.querySelectorAll('.tag')].filter((t) => t.offsetParent).map((t) => t.textContent), text: document.getElementById('appView').innerText }));
const sel = async (n) => { await p.evaluate((n) => { window.__sel = n; return refreshDeck(); }, n); await p.waitForTimeout(500); };
const pencilOpacity = () => p.evaluate(() => getComputedStyle(document.getElementById('orderEdit')).opacity);

await p.goto('http://localhost:5173/panel?wrong=1&n=1'); await p.waitForTimeout(1800);
let h = await head();
ok(h.order === '#11111', 'starts on the wrong order #11111: ' + h.order);
ok(/Danny/.test(h.text) || /Change/i.test(h.text), 'A: slide 1 shows the #11111 feedback');
await p.screenshot({ path: OUT + '1-order-A-slide1.png' });
await sel(10); h = await head(); ok(/Slide 10 → Slide 2/.test(h.slide), 'A: slide 10 shows "Slide 10 → Slide 2": ' + h.slide);
await sel(1);

// Pencil: hidden at rest, shown on hover of the header box and on Tab focus
await p.mouse.move(160, 600); ok(await pencilOpacity() === '0', 'pencil hidden at rest');
await p.hover('#headSlide'); await p.waitForTimeout(100); ok(await pencilOpacity() === '1', 'pencil shown while hovering the header box (over the slide number)');
await p.screenshot({ path: OUT + '2-header-hover.png', clip: { x: 0, y: 0, width: 320, height: 80 } });
await p.mouse.move(160, 600); await p.waitForTimeout(100);
await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
await p.keyboard.press('Tab'); let tabs = 1;
while (tabs < 15 && !(await p.evaluate(() => document.activeElement && document.activeElement.id === 'orderEdit'))) { await p.keyboard.press('Tab'); tabs++; }
ok(await p.evaluate(() => document.activeElement.id === 'orderEdit'), 'pencil reachable with Tab (' + tabs + ' presses)');
ok(await pencilOpacity() === '1', 'pencil shown on keyboard focus');
await p.screenshot({ path: OUT + '3-header-focus.png', clip: { x: 0, y: 0, width: 320, height: 80 } });
ok(await p.evaluate(() => document.getElementById('orderEdit').getAttribute('aria-label')) === 'Change Order ID', 'aria-label "Change Order ID"');

// Header Order ID: not editable, but selectable
ok(await p.evaluate(() => { const e = document.getElementById('projectName'); return e.tagName === 'SPAN' && !e.isContentEditable; }), 'header Order ID is plain text, not an input');
await p.mouse.move(160, 600); await p.dblclick('#projectName'); 
ok(/11111/.test(await p.evaluate(() => String(getSelection()))), 'header Order ID can be selected: "' + (await p.evaluate(() => String(getSelection()))) + '"');
await p.keyboard.type('999'); ok((await head()).order === '#11111', 'typing does not change it');

// Pencil → Cancel keeps everything
const before = await head();
await p.hover('#headSlide'); await p.click('#orderEdit'); await p.waitForTimeout(300);
ok(await p.isVisible('#orderView') && await p.isVisible('#orderCancel'), 'order step opens with Cancel');
ok(await p.inputValue('#orderInput') === '', 'Order ID field starts empty');
ok((await p.textContent('#orderSentText')) === 'Slides you sent to #11111 stay there. Ask your DM to delete them.', 'note: ' + await p.textContent('#orderSentText'));
await p.screenshot({ path: OUT + '4-change-step.png' });
await p.fill('#orderInput', '#77777'); await p.click('#orderBtn'); await p.waitForTimeout(300);
ok(/can't find this order/.test(await p.textContent('#orderInputError')), 'unknown order still refused');
await p.screenshot({ path: OUT + '5-change-step-unknown.png' });
await p.click('#orderCancel'); await p.waitForTimeout(300);
const after = await head();
ok(await p.isVisible('#appView') && after.order === before.order && after.slide === before.slide && after.text === before.text, 'Cancel returns to the slide unchanged');

// Pencil → #45236
await p.hover('#headSlide'); await p.click('#orderEdit'); await p.waitForTimeout(300);
await p.fill('#orderInput', '45236'); await p.click('#orderBtn'); await p.waitForTimeout(400);
if (await p.isVisible('#orderWork')) { log('  working-file note shown; Continue again'); await p.click('#orderBtn'); }
await p.waitForLoadState('load'); await p.waitForTimeout(2200);
h = await head();
ok(h.order === '#45236', 'after the change: ' + h.order);
ok(!/Danny|11111/.test(h.text), 'B: no #11111 feedback or order in the panel');
ok(h.status === 'Not sent yet', 'B: slide 1 is "Not sent yet": ' + h.status);
const heads = await p.evaluate(() => window.__heads);
ok(heads.length === 1 && heads[0] === 'Slide 1', 'B: no flicker, header only showed ' + JSON.stringify(heads));
await p.screenshot({ path: OUT + '6-order-B-slide1.png' });
await sel(10); h = await head(); ok(h.slide === 'Slide 10' && h.status === 'Not sent yet', 'B: slide 10 sits at its B position, not sent: ' + h.slide + ' / ' + h.status);
await p.screenshot({ path: OUT + '7-order-B-slide10.png' });
await p.hover('#headSlide'); await p.click('#orderEdit'); await p.waitForTimeout(300);
ok(await p.isHidden('#orderSent'), 'B: no "stay there" note (nothing sent to #45236 from this file)');

// Back to #11111: its sends show again
await p.fill('#orderInput', '11111'); await p.click('#orderBtn'); await p.waitForTimeout(400);
if (await p.isVisible('#orderWork')) await p.click('#orderBtn');
await p.waitForLoadState('load'); await p.waitForTimeout(2200);
h = await head(); ok(h.order === '#11111' && /Danny/.test(h.text), 'back on #11111: its sends and feedback show again');
await sel(10); h = await head(); ok(/Slide 10 → Slide 2/.test(h.slide), 'back on #11111: "' + h.slide + '"');

// First-time step: no Cancel
const q = await ctx.newPage(); await q.goto('http://localhost:5173/panel?ask=1'); await q.waitForTimeout(1500);
ok(await q.isVisible('#orderView') && await q.isHidden('#orderCancel') && await q.isHidden('#orderSent'), 'first-time step: no Cancel, no note');
await q.screenshot({ path: OUT + '8-first-time-step.png' });
await b.close();
log(fails ? fails + ' FAILED' : 'all passed');
