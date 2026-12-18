// Slideshot: explicit stages of an order (Revision rounds, Uda 7-8 Dec 2026; Figma 1719:8845). Shared by panel.html and
// review-app.html; needs positions.js (SlidePositions) first.
//
// Every stage (Sample Draft, First Draft, Revision 1, 2, ...) is its own round with its own positions and versions. A stage
// is done once its final file is on Google Drive; a done stage is read-only. One logic for every stage: the First Draft is
// not a special case.
//
// Inputs (one order):
//   shots      slide_shots rows (any stage); a row's stage = row.stage (set by the database since sql/revision-stages.sql),
//              else the time-based v2.86 rule (orders running before explicit stages)
//   rows       slide_assignments rows of every stage (kind 'work' | 'new'; rows without kind are 'work')
//   stages     order_stages rows ({stage, base_count, final_count, alt_positions, delivered_at}); on a Sample Draft row
//              base_count = the customer's deck size, recorded by the add-in at the Sample Draft upload (v3.06)
//   delivered  {stage: uploaded_at} from deliveries (DMs only; designers get done from order_stages.delivered_at)
//   fallback   stage name when the order has no stage at all (old distributions saved without a stage)
(function (g) {
  const P = g.SlidePositions;
  const STAGES = ["Sample Draft", "First Draft"].concat(Array.from({ length: 10 }, (_, i) => "Revision " + (i + 1)));
  const stageNum = (s) => (s === "Sample Draft" ? 0 : s === "First Draft" ? 1 : /^Revision (\d+)$/.test(s || "") ? Number(RegExp.$1) + 1 : -1);
  const nextStage = (s) => { const i = stageNum(s); return i < 0 || i + 1 >= STAGES.length ? "" : STAGES[i + 1]; };
  const t = (r) => String((r && r.created_at) || "");
  const altKey = (n, i) => n + String.fromCharCode(97 + Math.min(25, i));   // 1a, 1b…
  const byNum = (a, b) => a - b;

  // Where an alternative delivered in a stage sits in the next stage's deck. Provisional (Uda confirms with stakeholders
  // after 11 Dec 2026): the recorded position from the upload, else after every other slide in label order (the compile
  // appends alternatives at the end, normal slides first). Kept in this one function so the rule is easy to change.
  function altPosition(stage, label, index, lastPos) {
    const rec = stage.alts && stage.alts[label];
    return Number(rec) > 0 ? Number(rec) : lastPos + index + 1;
  }

  function model(input) {
    const shots = (input.shots || []).filter(Boolean), rows = input.rows || [], recs = input.stages || [], delivered = input.delivered || {};
    const names = new Set();
    rows.forEach((a) => { if (a.stage) names.add(a.stage); });
    recs.forEach((s) => { if (s.stage) names.add(s.stage); });
    shots.forEach((s) => { if (s.stage) names.add(s.stage); });
    (input.stageNames || []).forEach((n) => names.add(n));   // multiple decks: every deck of an order has the order's stages
    if (!names.size && (rows.length || shots.length)) names.add(input.fallback || "First Draft");
    const list = [...names].filter((n) => stageNum(n) >= 0).sort((a, b) => stageNum(a) - stageNum(b)).map((name) => {
      const rec = recs.find((s) => s.stage === name) || {};
      const own = rows.filter((a) => (a.stage || (names.size === 1 ? name : "")) === name);
      const work = new Set(), news = new Set(), who = {};
      own.forEach((a) => (a.slides || []).forEach((n) => { n = Number(n); (a.kind === "new" ? news : work).add(n); who[n] = a; }));
      return { name, num: stageNum(name), rec, rows: own, work, news, who,
        start: own.map(t).filter(Boolean).sort()[0] || String(rec.created_at || ""),
        deliveredAt: String(delivered[name] || rec.delivered_at || ""), final: rec.final_count || null,
        alts: rec.alt_positions || null };
    });
    list.forEach((s) => { s.done = !!s.deliveredAt; });
    const index = {}; list.forEach((s, i) => { index[s.name] = i; });
    // v2.86 rule for sends without a stage: a stage starts at the earlier of its first assignment and the Drive upload of
    // the stage before it; a send belongs to the last stage that started before it (else the first)
    const starts = list.map((s, i) => { const prev = list[i - 1]; return [s.start, prev && prev.deliveredAt].filter(Boolean).sort()[0] || ""; });
    function stageOf(shot) {
      if (shot.stage && index[shot.stage] != null) return shot.stage;
      if (!list.length) return "";
      let at = 0; starts.forEach((st, i) => { if (st && t(shot) >= st) at = i; });
      return list[at].name;
    }
    const shotsIn = {}; list.forEach((s) => { shotsIn[s.name] = []; });
    shots.forEach((x) => { const st = stageOf(x); if (shotsIn[st]) shotsIn[st].push(x); });

    // Groups per stage: positions and versions never cross stages
    const groupsIn = {};
    list.forEach((s) => {
      const gr = P.groups(shotsIn[s.name], "", (id, n) => (s.who[n] ? s.who[n].assignee_id : null));
      const out = Object.entries(gr.groups).map(([key, rows]) => ({ key: s.name + "|" + key, rows, latest: rows[0], stage: s.name }));
      // Alternative labels in this stage: order of first send per base slide
      const alts = out.filter((x) => x.latest.alternative_of).sort((a, b) => a.latest.alternative_of - b.latest.alternative_of || t(a.rows[a.rows.length - 1]).localeCompare(t(b.rows[b.rows.length - 1])));
      const seen = {}; alts.forEach((x) => { const n = x.latest.alternative_of; x.label = altKey(n, seen[n] = (seen[n] == null ? 0 : seen[n] + 1)); });
      out.forEach((x) => { if (!x.label) x.label = String(x.latest.slide_number); });
      groupsIn[s.name] = out;
    });

    // The deck at the end of a stage: position → {stage, group}. Positions of earlier stages carry over; this stage's sends
    // replace them; its alternatives become regular slides after the last one (altPosition).
    const decks = {};
    function deckAfter(name) {
      if (decks[name]) return decks[name];
      const i = index[name], prev = list[i - 1], deck = new Map(prev ? deckAfter(prev.name) : []);
      const own = groupsIn[name].filter((x) => !x.latest.alternative_of);
      own.sort((a, b) => t(a.latest).localeCompare(t(b.latest))).forEach((x) => deck.set(x.latest.slide_number, { stage: name, group: x }));
      const last = Math.max(0, ...deck.keys(), ...list[i].news);
      groupsIn[name].filter((x) => x.latest.alternative_of).forEach((x, k) => deck.set(altPosition(list[i], x.label, k, last), { stage: name, group: x }));
      return (decks[name] = deck);
    }
    // v3.06 (14 Dec 2026): the deck a stage hands to the next one. A Sample Draft's uploaded file can hold only the sample
    // slides (compiled as Only approved slides), so after a Sample Draft the next deck is the customer's deck size the add-in
    // recorded at the Sample Draft upload (order_stages.base_count of the Sample Draft row: the deck when it started), never
    // the Sample Draft file's count. Without it: what Slideshot knows (highest position + delivered alternatives, a guess).
    function handOff(prev) {
      if (prev.name === "Sample Draft") return Number(prev.rec.base_count) > 0 ? { n: Number(prev.rec.base_count), known: true } : null;
      return Number(prev.final) > 0 ? { n: Number(prev.final), known: true } : null;
    }
    const guess = (name) => Math.max(0, ...deckAfter(name).keys());
    // Slides in the deck when a stage starts: recorded, else what the previous stage handed off, else what Slideshot knows
    function baseOf(name) {
      const i = index[name], s = list[i]; if (!s || i === 0) return null;   // the first stage has no base (a Sample Draft's base_count is the original deck)
      if (Number(s.rec.base_count) > 0) return Number(s.rec.base_count);
      const prev = list[i - 1], h = handOff(prev);
      return h ? h.n : Math.max(guess(prev.name), ...s.work);   // a guess never pushes this stage's own slides out of the deck
    }
    // Is the stage's base recorded (the dialog shows it as text) or a guess (a field the DM can correct)?
    function baseKnown(name) {
      const i = index[name], s = list[i]; if (!s || i === 0) return false;
      return Number(s.rec.base_count) > 0 || !!handOff(list[i - 1]);
    }

    // Deck size for a stage that isn't added yet (the next one): what the current stage hands off, else what Slideshot knows
    // (highest position + delivered alternatives). known = recorded in order_stages (the DM can only edit a guess).
    function nextBase() {
      const cur = list[list.length - 1]; if (!cur) return { n: 0, known: false };
      return handOff(cur) || { n: guess(cur.name), known: false };
    }
    // What the review strip shows for a stage
    function view(name) {
      const i = index[name], s = list[i]; if (!s) return { slots: [], alts: [], base: null };
      const prev = list[i - 1], carried = prev ? deckAfter(prev.name) : new Map(), base = baseOf(name);
      const own = groupsIn[name], at = {};
      own.filter((x) => !x.latest.alternative_of).forEach((x) => { (at[x.latest.slide_number] = at[x.latest.slide_number] || []).push(x); });
      const nums = new Set([...carried.keys(), ...s.work, ...s.news, ...Object.keys(at).map(Number)]);
      const slots = [];
      [...nums].sort(byNum).forEach((n) => {
        const assigned = s.work.has(n) || s.news.has(n), mine = at[n] || [];
        const kind = s.news.has(n) ? "new" : assigned ? "work" : mine.length ? "sent" : "carried";
        // before = the slide as the previous stage left it (shown greyed for carried slots)
        const before = carried.get(n) || null;
        if (mine.length) mine.forEach((group) => slots.push({ n, kind, group, assignee: s.who[n] || null, before }));
        else slots.push({ n, kind, group: null, assignee: s.who[n] || null, before });
      });
      return { slots, alts: own.filter((x) => x.latest.alternative_of), base };
    }
    // Progress of a stage: assigned positions (work + new) and how many of them have an approved send in this stage
    function progress(name) {
      const s = list[index[name]]; if (!s) return { assigned: 0, sent: 0, approved: 0, changes: 0 };
      const v = view(name), assigned = s.work.size + s.news.size;
      const mine = v.slots.filter((x) => (x.kind === "work" || x.kind === "new") && x.group);
      const pos = {}; mine.forEach((x) => { const st = x.group.latest.status; pos[x.n] = pos[x.n] === "approved" ? "approved" : st; });
      const st = Object.values(pos);
      return { assigned, sent: st.length, approved: st.filter((x) => x === "approved").length, changes: st.filter((x) => x === "changes").length };
    }
    const current = list.length ? list[list.length - 1].name : "";
    const cur = list[list.length - 1] || null;
    return {
      explicit: recs.length > 0, list, current, stage: (n) => list[index[n]] || null, stageOf, shotsIn: (n) => shotsIn[n] || [],
      groupsIn: (n) => groupsIn[n] || [], deckAfter, baseOf, baseKnown, nextBase, view, progress,
      // The next stage can be added once the current one is on Drive (and there is a next one)
      canAdd: !!(cur && cur.done && nextStage(cur.name)), next: cur ? nextStage(cur.name) : "First Draft",
      // A stage can be removed before anything is sent in it (and only when an earlier stage exists)
      canRemove: (n) => !!(list[index[n]] && index[n] > 0 && !(shotsIn[n] || []).length),
    };
  }
  g.SlideStages = { STAGES, stageNum, nextStage, model, altPosition };

  // Multiple decks per order (Uda, 18 Dec 2026; sql/order-decks.sql). One order (same number, same stage) can have several
  // decks; each deck has deck_no 1..n, a name and, per stage, a slide count (order_stages.base_count of that stage and deck).
  // Positions are per deck. An order without order_decks rows is one default deck (deck_no 1) and shows no deck UI anywhere.
  const deckOf = (r) => Number(r && r.deck_no) || 1;
  // decks(records, ...rowLists): [{no, name}] by number. Records = order_decks rows of one order; deck numbers seen in other
  // rows (slides, distribution) are added without a name, so a deck is never lost when its record is missing.
  function decks(records) {
    const by = {};
    (records || []).forEach((d) => { const n = deckOf(d); by[n] = { no: n, name: String(d.name || "").trim() }; });
    Array.prototype.slice.call(arguments, 1).forEach((list) => (list || []).forEach((r) => { const n = deckOf(r); if (!by[n]) by[n] = { no: n, name: "" }; }));
    const out = Object.values(by).sort((a, b) => a.no - b.no);
    return out.length ? out : [{ no: 1, name: "" }];
  }
  const multi = (list) => (list || []).length > 1;
  const label = (d) => "Deck " + (d && d.no ? d.no : d || 1);
  // "Deck 2 · Appendix" (name left out when empty)
  const full = (d) => label(d) + (d && d.name ? " \u00B7 " + d.name : "");
  const only = (no) => (r) => deckOf(r) === (Number(no) || 1);
  g.SlideDecks = { deckOf, decks, multi, label, full, only };
})(typeof window !== "undefined" ? window : globalThis);
