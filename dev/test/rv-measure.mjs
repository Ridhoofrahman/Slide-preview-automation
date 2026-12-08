// Review page: measure the panel title against the left header and the strip against the sender band
import { chromium } from 'playwright';
const q = process.argv[2] || 'rev=fd';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 800 } });
await p.goto('http://localhost:5173/review?' + q); await p.waitForTimeout(2500);
const r = await p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { top: r.top, h: r.height, bottom: r.bottom, font: cs.fontSize + '/' + cs.lineHeight + ' ' + cs.fontWeight + ' ' + cs.color }; };
  return { head: g('.review > .rv-head'), ptitle: g('.rv-ptitle'), slide: g('.rv-ptitle-l b') || g('.rv-ptitle b'), ver: g('.rv-ptitle .rv-vsel select') || g('.rv-ptitle-r'), strip: g('.rv-stripwrap'), sender: g('.rv-sender') }; });
console.log(JSON.stringify(r, null, 1));
if (process.argv[3]) await p.screenshot({ path: process.argv[3] });
await b.close();
