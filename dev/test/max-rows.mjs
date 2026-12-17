// Max rows (17 Dec 2026, dashboard 1.7 / panel v3.13): Supabase returns at most 1000 rows per request, so the board lost every
// order older than the newest 1000 shots. With 2,500 shots (mock ?many=2500, the mock caps requests at 1000 rows like Supabase)
// every order must show its slides, cover and progress, the review page shows old orders' slides, and the daily clean-up keeps
// active orders. Runs against the mocks: node dev/test/max-rows.mjs
import { chromium } from 'playwright';
import { startServer } from '../serve.mjs';
const port = 7400 + Math.floor(Math.random() * 300); const server = await startServer(port);
const browser = await chromium.launch();
let fails = 0;
const ok = (cond, msg, extra) => { console.log((cond ? '  ok   ' : '  FAIL ') + msg + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) fails++; };

console.log('Dashboard with 2,500 shots');
{
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
  const warns = []; p.on('console', (m) => { if (m.type() === 'warning') warns.push(m.text()); });
  await p.goto(`http://localhost:${port}/review?many=2500`); await p.waitForTimeout(5000);
  const r = await p.evaluate(() => {
    const ids = Array.from({ length: 60 }, (_, i) => 800000 + i);
    const proj = (id) => S.projects['order #' + id];
    const cards = [...document.querySelectorAll('.bd-card')];
    const card = (id) => cards.find((c) => c.getAttribute('aria-label') === 'Open Order #' + id);
    return {
      shots: S.shots.length,
      want: window.__db.slide_shots.filter((x) => x.created_at >= new Date(Date.now() - 30 * 864e5).toISOString()).length,
      complete: S.shotsComplete,
      missing: ids.filter((id) => !proj(id) || !proj(id).slides.length),
      counts: [...new Set(ids.map((id) => (proj(id) || { slides: [] }).slides.length))],
      emptyCards: ids.filter((id) => { const c = card(id); return !c || c.classList.contains('empty'); }),
      oldest: (() => { const c = card(800000); return c ? { cover: !!c.querySelector('.bd-fan img[data-k]'), text: c.innerText.replace(/\s+/g, ' ').slice(0, 120) } : null; })(),
      kept: window.__db.slide_shots.filter((x) => x.project === 'Order #700001').length,
      gone: window.__db.slide_shots.filter((x) => x.project === 'Order #700002').length,
    };
  });
  ok(r.shots === r.want && r.shots > 2500, 'every shot of the last 30 days loaded', [r.shots, r.want]);
  ok(r.complete === true, 'read is complete (not stopped at the page limit)');
  ok(!r.missing.length, 'every order has its slides', r.missing.slice(0, 5));
  ok(r.counts.length <= 2 && r.counts.includes(42), 'slides per order as sent (42; the last order fewer)', r.counts);
  ok(!r.emptyCards.length, 'no order card shows "nothing sent yet"', r.emptyCards.slice(0, 5));
  ok(r.oldest && r.oldest.cover, 'oldest order (#800000, 27 days) has its cover', r.oldest);
  ok(r.kept === 2, 'clean-up keeps an active order\'s slide older than 30 days (#700001)', r.kept);
  ok(r.gone === 0, 'clean-up removes an order with no activity for 30 days (#700002)', r.gone);
  ok(!warns.some((w) => /stopped after/.test(w)), 'no page-limit warning', warns);
  // Review page of the oldest order: its slides in the strip
  await p.evaluate(() => openProject(S.projects['order #800000'])); await p.waitForTimeout(2000);
  const strip = await p.evaluate(() => document.querySelectorAll('#rvRail img').length);
  ok(strip === 42, 'review page shows the oldest order\'s 42 slides', strip);
  ok(!errors.length, 'no page errors', errors);
  await p.close();
}

await browser.close(); server.close();
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
