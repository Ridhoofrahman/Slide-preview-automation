// node dev/test/stages.test.mjs : checks of slide-qa-marker/stages.js (no framework)
import { readFileSync } from "node:fs";
globalThis.window = globalThis;
const here = new URL("../../slide-qa-marker/", import.meta.url);
(0, eval)(readFileSync(new URL("positions.js", here), "utf8"));
(0, eval)(readFileSync(new URL("stages.js", here), "utf8"));
const { model, nextStage, stageNum } = globalThis.SlideStages;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };
const T = (h) => new Date(Date.UTC(2026, 11, 1, h)).toISOString();
let n = 0;
const shot = (num, h, o = {}) => Object.assign({ id: "s" + (++n), file_key: "fk", slide_id: "sid" + num, project: "Order #1", slide_number: num, version: 1, designer: "Bela", designer_id: "uBela", status: "approved", created_at: T(h) }, o);
const row = (stage, slides, h, o = {}) => Object.assign({ order_key: "1", stage, slides, assignee_id: "uBela", assignee_name: "Bela", created_at: T(h) }, o);

ok(stageNum("Revision 2") === 3 && nextStage("First Draft") === "Revision 1" && nextStage("Sample Draft") === "First Draft", "stage order");

// First Draft 1-5 (+ alternative 1a), delivered; Revision 1: slides 2, 4 again, new slides 7-8 (Kevin)
const fd = [1, 2, 3, 4, 5].map((k) => shot(k, 1, { stage: "First Draft" }));
const alt = shot(1, 2, { slide_id: "alt", alternative_of: 1, stage: "First Draft" });
const r1 = [shot(2, 10, { stage: "Revision 1", status: "ready" }), shot(8, 11, { slide_id: "n8", designer: "Kevin", designer_id: "uKevin", stage: "Revision 1" })];
const rows = [row("First Draft", [1, 2, 3, 4, 5], 0), row("Revision 1", [2, 4], 9), row("Revision 1", [7, 8], 9, { kind: "new", assignee_id: "uKevin", assignee_name: "Kevin" })];
const stages = [{ stage: "First Draft", delivered_at: T(5) }, { stage: "Revision 1" }];
const m = model({ shots: [...fd, alt, ...r1], rows, stages });
ok(m.current === "Revision 1" && m.explicit, "current stage = Revision 1");
ok(m.stage("First Draft").done && !m.stage("Revision 1").done, "First Draft done, Revision 1 running");
ok(m.baseOf("Revision 1") === 6, "base = 5 slides + the delivered alternative = 6 (got " + m.baseOf("Revision 1") + ")");
const v = m.view("Revision 1"), kinds = v.slots.map((s) => s.n + ":" + s.kind + (s.group ? "+" : "")).join(" ");
ok(kinds === "1:carried 2:work+ 3:carried 4:work 5:carried 6:carried 7:new 8:new+", "revision strip " + kinds);
ok(v.slots.find((s) => s.n === 6).before.group.latest === alt, "delivered alternative 1a is slide 6 in Revision 1");
ok(v.slots.find((s) => s.n === 4).before.group.latest.stage === "First Draft", "slide 4 keeps its First Draft send as 'before' but holds no position");
const pr = m.progress("Revision 1");
ok(pr.assigned === 4 && pr.sent === 2 && pr.approved === 1, "progress counts this stage only " + JSON.stringify(pr));
const fv = m.view("First Draft");
ok(fv.slots.map((s) => s.n).join() === "1,2,3,4,5" && fv.alts.length === 1 && fv.alts[0].label === "1a", "First Draft view unchanged, alternative 1a");
ok(m.groupsIn("Revision 1").find((x) => x.latest.slide_number === 2).rows.length === 1, "versions restart per stage (slide 2 has 1 version in Revision 1)");
ok(m.canRemove("Revision 1") === false && m.canAdd === false && m.next === "Revision 2", "can't remove a revision with sends; can't add before Drive");

// Recorded alternative position wins
const m2 = model({ shots: [...fd, alt], rows: rows.slice(0, 1), stages: [{ stage: "First Draft", delivered_at: T(5), final_count: 6, alt_positions: { "1a": 6 } }] });
ok(m2.canAdd && m2.next === "Revision 1" && m2.deckAfter("First Draft").get(6).group.latest === alt, "recorded alt position; Add Revision 1 available after Drive");

// Legacy order (no order_stages, shots without stage): v2.86 time rule
const old = [shot(1, 1), shot(2, 1), shot(2, 12, { id: "late" })];
const m3 = model({ shots: old, rows: [row("First Draft", [1, 2], 0), row("Revision 1", [2], 10)], delivered: { "First Draft": T(11) } });
ok(!m3.explicit && m3.stageOf(old[2]) === "Revision 1" && m3.stageOf(old[0]) === "First Draft", "legacy shots split by time");
ok(m3.view("Revision 1").slots.map((s) => s.n + ":" + s.kind).join() === "1:carried,2:work", "legacy revision strip");

// No stage at all (very old distribution): everything in the fallback stage
const m4 = model({ shots: [shot(1, 1)], rows: [{ slides: [1, 2], assignee_id: "uBela", created_at: T(0) }], fallback: "First Draft" });
ok(m4.current === "First Draft" && m4.view("First Draft").slots.length === 2, "unstaged order falls back to one stage");

// Sample Draft → First Draft: sample slides carry over
const m5 = model({ shots: [shot(1, 1, { stage: "Sample Draft" }), shot(3, 1, { stage: "Sample Draft" })], rows: [row("Sample Draft", [1, 3], 0), row("First Draft", [2, 4, 5], 9)], stages: [{ stage: "Sample Draft", delivered_at: T(5) }, { stage: "First Draft" }] });
ok(m5.view("First Draft").slots.map((s) => s.n + ":" + s.kind).join() === "1:carried,2:work,3:carried,4:work,5:work", "First Draft after a Sample Draft");
// Deck size for the next stage: recorded final count, else highest position + delivered alternatives (a guess)
ok(JSON.stringify(m2.nextBase()) === '{"n":6,"known":true}' && JSON.stringify(model({ shots: [...fd, alt], rows: rows.slice(0, 1), stages: [{ stage: "First Draft", delivered_at: T(5) }] }).nextBase()) === '{"n":6,"known":false}', "next stage deck size");

// v3.06: Sample Draft 1-3 compiled as Only approved slides (file of 3), uploaded. First Draft starts from the customer's deck
const sd = [1, 2, 3].map((k) => shot(k, 1, { stage: "Sample Draft" })), sdRows = [row("Sample Draft", [1, 2, 3], 0)];
const sdRec = (o) => [Object.assign({ stage: "Sample Draft", delivered_at: T(5), final_count: 3 }, o)];
const s1 = model({ shots: sd, rows: sdRows, stages: sdRec({ base_count: 24 }) });
ok(s1.next === "First Draft" && JSON.stringify(s1.nextBase()) === '{"n":24,"known":true}', "Add First Draft: recorded original deck (24), not the sample file's 3: " + JSON.stringify(s1.nextBase()));
ok(s1.baseOf("Sample Draft") === null, "the Sample Draft itself has no base");
const s2 = model({ shots: sd, rows: sdRows, stages: sdRec({}) });
ok(JSON.stringify(s2.nextBase()) === '{"n":3,"known":false}', "no recorded deck (compiled before v3.06): a guess the DM can correct, never 'known' from final_count: " + JSON.stringify(s2.nextBase()));
const s3 = model({ shots: sd, rows: sdRows.concat([row("First Draft", [4, 5, 6, 7, 8, 9, 10], 6)]), stages: sdRec({}).concat([{ stage: "First Draft" }]) });
ok(s3.baseOf("First Draft") === 10 && !s3.baseKnown("First Draft"), "First Draft without a count: base grows to its own slides (10), still a guess: " + s3.baseOf("First Draft"));
const s4 = model({ shots: sd, rows: sdRows.concat([row("First Draft", [4, 5], 6)]), stages: sdRec({ base_count: 24 }).concat([{ stage: "First Draft" }]) });
ok(s4.baseOf("First Draft") === 24 && s4.baseKnown("First Draft"), "First Draft base = recorded original deck (24)");
const s5 = model({ shots: [...fd, alt], rows: rows.slice(0, 1), stages: [{ stage: "First Draft", delivered_at: T(5), final_count: 6 }] });
ok(JSON.stringify(s5.nextBase()) === '{"n":6,"known":true}', "after a First Draft the uploaded file's count still decides");

console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
