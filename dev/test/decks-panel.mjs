// Multiple decks per order in the add-in (v3.14): deck question, header, per-deck sends, compile + Drive deck by deck,
// wrong-deck warning, last deck = all on Drive, single-deck order unchanged. Captures in shots/multi-deck/panel-*.png
// Run with the dev server up: node dev/test/decks-panel.mjs
import { chromium } from 'playwright';
const B = 'http://localhost:5173/panel?';
const OUT = 'shots/multi-deck/';
const b = await chromium.launch();
let fails = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) fails++; };
async function page(q, h) {
  const p = await b.newPage({ viewport: { width: 320, height: h || 760 } });
  p.on('pageerror', (e) => { console.log('  PAGEERROR', e.message); fails++; });
  await p.goto(B + q); await p.waitForTimeout(1800); return p;
}
const vis = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.closest('[hidden]') && e.getClientRects().length > 0; }, sel);
const txt = (p, sel) => p.evaluate((s) => (document.querySelector(s) || {}).textContent || '', sel);
async function shot(p, name) { await p.screenshot({ path: OUT + 'panel-' + name + '.png' }); }
async function compile(p) {
  await p.click('#cbar'); await p.waitForTimeout(2000);
  if (await vis(p, '#cpSteps .cp-step.warn .cp-act')) { await p.click('#cpSteps .cp-step.warn .cp-act:last-of-type'); await p.waitForTimeout(1500); }
  await p.click('#cpBtn'); await p.waitForTimeout(3500);
}
async function upload(p) {
  await p.click('#cpBtn'); await p.waitForTimeout(1200);   // Continue to upload
  const name = await p.inputValue('#dvName');
  if (!name) await p.fill('#dvName', 'Northwind Pitch');   // single deck: no default name (as before)
  await p.click('#dvBtn'); await p.waitForTimeout(4000);
  return name;
}

// 0. v3.19 (Uda's test #52803): Deck 1 compiled with Only approved slides; the final content check must finish, not spin
{ const p = await page('stage=ready&dm=1&decks=3&deck=1&fcc=diff', 900);
  await p.click('#cbar'); await p.waitForTimeout(2000);
  if (await vis(p, '#cpSteps .cp-step.warn .cp-act')) { await p.click('#cpSteps .cp-step.warn .cp-act:last-of-type'); await p.waitForTimeout(1500); }
  const r = await p.$('input[type=radio][value=only]'); if (r) await r.check();
  await p.click('#cpBtn'); await p.waitForTimeout(5000);
  const mk = await p.evaluate(() => JSON.parse(Office.context.document.settings.get('slideshot.compiled') || 'null'));
  ok(mk && mk.deckNo === 1 && mk.mode === 'only', 'only mark: deckNo 1 kept apart from the slide count: ' + JSON.stringify(mk && { deck: mk.deck, deckNo: mk.deckNo, mode: mk.mode }));
  const st = await p.evaluate(() => FCC.state);
  ok(st !== 'idle' && st !== 'checking', 'final content check finished after an Only compile: ' + st);
  await shot(p, 'fcc-only-deck1');
  await p.close(); }

// 1. Designer assigned in one deck only: no question, Deck 2 is saved, header shows it, same position as Kevin's Deck 1 slide 1
{ const p = await page('decks=d1&n=1');
  ok(!(await vis(p, '#deckView')) && await vis(p, '#appView'), 'designer in one deck: question skipped');
  ok(await p.evaluate(() => Office.context.document.settings.get('slideqa.deck')) === '2', 'deck 2 saved in the document');
  ok((await txt(p, '#deckText')) === 'Deck 2 · Appendix', 'header deck line: ' + await txt(p, '#deckText'));
  ok(await p.evaluate(() => viewFor(currentSlide()).mode) === 'notsent', 'slide 1 of deck 2 is mine, not Kevin\'s deck 1 slide 1');
  ok(/Assigned to you/.test(await txt(p, '#assignTag')), 'assign tag: ' + await txt(p, '#assignTag'));
  await shot(p, 'designer-header');
  await p.click('#markBtn'); await p.waitForTimeout(3000);
  const sent = await p.evaluate(() => Object.values(S.latest).map((r) => [r.slide_number, r.deck_no]));
  ok(sent.length === 1 && sent[0][0] === 1 && sent[0][1] === 2, 'send carries deck_no 2: ' + JSON.stringify(sent));
  await p.close(); }

// 2. Designer in two decks: "Which deck is this?", menu with statuses, pick Deck 1
{ const p = await page('decks=d2&n=1');
  ok(await vis(p, '#deckView'), 'designer in two decks: question shown');
  ok((await txt(p, '#deckSub')) === 'This order has 3 decks. Which one is this file?', 'question text');
  await shot(p, 'deck-question');
  await p.click('#deckSel'); await p.waitForTimeout(300);
  const items = await p.evaluate(() => [...document.querySelectorAll('.ms-menu .ms-item')].map((x) => x.textContent));
  ok(items.length === 3 && /Deck 1Annual report/.test(items[0]), 'menu items: ' + JSON.stringify(items));
  await shot(p, 'deck-question-menu');
  await p.keyboard.press('Escape');
  await p.click('#deckBtn'); await p.waitForTimeout(200);
  ok((await txt(p, '#deckErr')) === 'Choose the deck of this file.', 'no pick: error');
  await p.selectOption('#deckSel', '1'); await p.click('#deckBtn'); await p.waitForTimeout(1500);
  ok(await vis(p, '#appView') && (await txt(p, '#deckText')) === 'Deck 1 · Annual report', 'picked Deck 1');
  ok(await p.evaluate(() => S.mySlides.join(',')) === '11', 'my slides in deck 1: ' + await p.evaluate(() => S.mySlides.join(',')));
  await p.close(); }

// 3. DM, 3 decks: pick the deck first, compile bar + header, other decks, compile, upload into the deck's folder
{ const p = await page('stage=ready&dm=1&decks=3');
  ok(await vis(p, '#deckView'), 'DM: deck question on first open');
  await p.selectOption('#deckSel', '1'); await p.click('#deckBtn'); await p.waitForTimeout(2500);
  ok((await txt(p, '#deckText')) === 'Deck 1 · Annual report', 'DM header deck line');
  await shot(p, 'dm-bar');
  await p.click('#cbar'); await p.waitForTimeout(2000);
  ok(await vis(p, '#cpDeck') && (await txt(p, '#cpDeckNo')) === 'Deck 1' && (await txt(p, '#cpDeckName')) === 'Annual report', 'compile header shows the deck');
  ok(await vis(p, '#cpOtherBtn') && !(await vis(p, '#cpOtherList')), 'other decks: closed by default');
  await shot(p, 'compile-confirm');
  await p.click('#cpOtherBtn'); await p.waitForTimeout(400);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#cpOtherList .cp-odk-r')].map((r) => r.textContent));
  ok(rows.length === 2 && /Deck 2Appendix3\/3 approved/.test(rows[0]) && /Deck 3Speaker notes1\/2 approved/.test(rows[1]), 'other decks rows: ' + JSON.stringify(rows));
  await shot(p, 'compile-other-open');
  const plan = await p.evaluate(() => ({ total: CB.plan.total, people: CB.plan.people, size: CB.plan.deckSize }));
  ok(plan.total === 7 && plan.size === 12, 'plan is deck 1 only: ' + JSON.stringify(plan));
  await p.click('#cpBtn'); await p.waitForTimeout(3500);
  ok(/Completed/.test(await txt(p, '#cpSteps')), 'compiled');
  ok(await p.evaluate(() => JSON.parse(Office.context.document.settings.get('slideshot.compiled')).deckNo) === 1, 'compiled mark has deckNo 1');
  ok(await p.evaluate(() => (window.__updates || []).some(([t, u]) => t === 'order_stages' && u.compiled_at)), 'order_stages.compiled_at written');
  const name = await upload(p);
  ok(name === 'Annual report', 'file name defaults to the deck name: ' + name);
  const st = await p.evaluate(() => window.__start);
  ok(st.deck && st.deck.no === 1 && st.deck.folder === 'Annual report', 'start sends the deck folder: ' + JSON.stringify(st.deck));
  ok((await txt(p, '#dvDoneT')) === 'Deck 1 is ready to share!', 'done title: ' + await txt(p, '#dvDoneT'));
  ok(!(await vis(p, '#dvFolder')), 'no order folder before the last deck');
  await shot(p, 'upload-done-deck1');
  await p.close(); }

// 4. Last deck: decks 2 and 3 already on Drive -> "All 3 decks are on Drive" + Order folder
{ const p = await page('stage=ready&dm=1&decks=3&deck=1&up=23', 900);
  await compile(p); await upload(p);
  ok((await txt(p, '#dvDoneT')) === 'All 3 decks are on Drive', 'F1 title: ' + await txt(p, '#dvDoneT'));
  ok(await vis(p, '#dvFolder') && /folders\/mock45236/.test(await txt(p, '#dvFolderLink')), 'order folder card');
  ok((await txt(p, '#dvLinkT')) === 'This deck · Annual report', 'this deck card title');
  ok(/First Draft is complete/.test(await txt(p, '#dvDoneText')), 'F1 text: ' + await txt(p, '#dvDoneText'));
  await shot(p, 'upload-all-decks');
  await p.close(); }

// 5. Other deck statuses: Uploaded and Compiled
{ const p = await page('stage=ready&dm=1&decks=3&deck=1&up=2&cmp=3');
  await p.click('#cbar'); await p.waitForTimeout(2000); await p.click('#cpOtherBtn'); await p.waitForTimeout(400);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#cpOtherList .cp-odk-r .st')].map((r) => r.className + ':' + r.textContent));
  ok(rows[0] === 'st ok:Uploaded' && rows[1] === 'st wait:Compiled', 'statuses: ' + JSON.stringify(rows));
  await shot(p, 'compile-other-statuses');
  // change deck from the compile header: the question with the current deck, Cancel goes back
  await p.hover('.cp-head'); await p.click('#cpDeckEdit'); await p.waitForTimeout(1200);
  ok(await vis(p, '#deckView') && await p.inputValue('#deckSel') === '1', 'pencil opens the question with Deck 1');
  await p.click('#deckCancel'); await p.waitForTimeout(300);
  ok(await vis(p, '#compileView'), 'Cancel back to compile');
  await p.close(); }

// 6. Wrong deck: the file has 8 slides, Deck 1 has 12
{ const p = await page('stage=ready&dm=1&decks=3&deck=1&dfile=8');
  await p.click('#cbar'); await p.waitForTimeout(2000);
  const t = await txt(p, '#cpSteps');
  ok(/Possibly wrong deck/.test(t) && /Deck 1 has 12 slides\. This file has 8\./.test(t), 'wrong deck warning: ' + t);
  ok(await p.evaluate(() => [...document.querySelectorAll('#cpSteps .cp-act')].map((x) => x.textContent).join('|')) === 'Select the deck again|Continue anyway', 'two actions');
  await shot(p, 'wrong-deck');
  await p.click('#cpSteps .cp-act:last-of-type'); await p.waitForTimeout(1500);
  ok(!/Possibly wrong deck/.test(await txt(p, '#cpSteps')), 'Continue anyway goes on: ' + (await txt(p, '#cpSteps')).slice(0, 80));
  await p.close(); }

// 7. Single-deck order: nothing changes
{ const p = await page('stage=ready&dm=1', 900);
  ok(!(await vis(p, '#deckView')) && !(await vis(p, '#deckLine')), 'single deck: no question, no deck line');
  await compile(p);
  ok(!(await vis(p, '#cpDeck')) && !(await vis(p, '#cpOther')), 'single deck: no deck in compile');
  await upload(p);
  ok(!(await p.evaluate(() => window.__start)).deck, 'single deck: no deck sent to Drive');
  ok((await txt(p, '#dvDoneT')) === 'Deck is ready to share!', 'single deck title unchanged');
  await shot(p, 'single-unchanged');
  await p.close(); }

await b.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
