// Review page: list the CSS rules that match an element (debug helper)
import { chromium } from 'playwright';
const [q, sel] = [process.argv[2], process.argv[3]];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 800 } });
await p.goto('http://localhost:5173/review?' + q); await p.waitForTimeout(2500);
console.log((await p.evaluate((sel) => { const e = document.querySelector(sel), out = [];
  for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (x) { continue; } for (const r of rs) if (r.selectorText && e.matches(r.selectorText)) out.push(r.cssText.slice(0, 220)); }
  return out; }, sel)).join('\n'));
await b.close();
