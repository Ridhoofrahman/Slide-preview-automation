// Content check in Node: runs the real engine (slide-qa-marker/compare-original.js) on two .pptx files and prints the
// items per slide. Same calls as the panel: readDeck() both files, compare(withLinks(orig), withLinks(design), {threshold: 0.5}).
//
//   node scripts/compare-check.js [original.pptx] [designed.pptx] [--slide N] [--before <git ref>] [--json out.json]
//
// --before HEAD   also runs the engine as it is in that commit and prints a before/after table per slide
// --slide 7       only that slide (items in full)
// Defaults: the pilot case Manhattan "WM - Yard Management" (8 Dec 2026) in ~/Downloads/Medly test/Manhattan/.
import { JSDOM } from "jsdom";
import { readFileSync, writeFileSync, openAsBlob } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ENGINE = "slide-qa-marker/compare-original.js";
const DIR = join(homedir(), "Downloads", "Medly test", "Manhattan");
const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const only = flag("--slide"), before = flag("--before"), jsonOut = flag("--json");
const origPath = args[0] || join(DIR, "WM - Yard Management.pptx");
const designPath = args[1] || join(DIR, "354630_WM - Yard Management_First Draft.pptx");

globalThis.DOMParser = new JSDOM("").window.DOMParser;
function load(src) { const g = {}; new Function("globalThis", "window", src)(g, undefined); return g.CompareOriginal; }
const after = load(readFileSync(join(ROOT, ENGINE), "utf8"));
const old = before ? load(execFileSync("git", ["show", `${before}:${ENGINE}`], { cwd: ROOT, encoding: "utf8" })) : null;

async function run(E) {
  const [o, d] = [await E.readDeck(await openAsBlob(origPath)), await E.readDeck(await openAsBlob(designPath))];
  const n = Math.max(o.slides.length, d.slides.length), out = [];
  for (let i = 0; i < n; i++) out.push(o.slides[i] && d.slides[i] ? E.compare(E.withLinks(o.slides[i]), E.withLinks(d.slides[i]), { threshold: 0.5 }) : null);
  return out;
}
// Counted like the panel: every item but Added text is one difference (a "marks" item is one too)
const counted = (items) => (items || []).filter((x) => x.cat !== "added").length;
const tally = (items) => { const t = {}; (items || []).forEach((x) => { const k = x.cat + (x.loc && x.loc !== "text" ? "/" + x.loc : ""); t[k] = (t[k] || 0) + 1; }); return t; };
const txt = (p) => (p ? [p.pre, p.mid ? "[" + p.mid + "]" : "", p.post].filter(Boolean).join(" ") : "");
function show(it) {
  if (it.cat === "added") return `  added     ${JSON.stringify(it.text)}`;
  if (it.cat === "missing") return `  missing   ${JSON.stringify(it.orig.mid)} (${it.loc})`;
  if (it.cat === "marks") return `  marks     ${it.count} in table: ${it.marks.map((m) => m.text + " @ " + m.label).join(" | ")}`;
  if (it.cat === "format") return `  format    ${it.fmt} ${it.dir}: ${txt(it.orig)}`;
  if (it.cat === "linkmissing" || it.cat === "linkchanged") return `  ${it.cat} ${it.text} ${it.url || ""}`;
  return `  ${it.cat.padEnd(9)} ${txt(it.orig)}  →  ${txt(it.slide)}`;
}

const A = await run(after), B = old ? await run(old) : null;
A.forEach((items, i) => {
  if (only && +only !== i + 1) return;
  if (!items) { console.log(`Slide ${i + 1}: not in both files`); return; }
  console.log(`Slide ${i + 1}: ${counted(items)} differences, ${items.length - counted(items)} added`);
  items.forEach((it) => console.log(show(it)));
});
if (B) {
  console.log("\nBefore/after (" + before + " → working copy): differences counted like the panel, + added text");
  console.log("| Slide | Before | After | Before items | After items |\n|---|---|---|---|---|");
  const fmt = (t) => Object.entries(t).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
  A.forEach((items, i) => {
    if (only && +only !== i + 1) return;
    const b = B[i];
    console.log(`| ${i + 1} | ${counted(b)} + ${(b || []).length - counted(b)} added | ${counted(items)} + ${(items || []).length - counted(items)} added | ${fmt(tally(b))} | ${fmt(tally(items))} |`);
  });
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(A, null, 1));
