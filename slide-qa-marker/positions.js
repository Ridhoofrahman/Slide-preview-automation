// Slideshot: which sent slide holds an order position (v2.87, pilot order #354513). Shared by panel.html and review-app.html.
//
// One position = one slide, whatever file it was sent from. At a position (normal slides; alternatives are left alone),
// the newest send supersedes an older send when
//   (a) it is from the same designer (a revision done in another file, or a slide pasted over a sent one), or
//   (b) the older one was sent before the order's current stage was assigned (stageStart), or
//   (c) the newer one is from the designer the position is assigned to now (assigneeOf), e.g. the DM moved the slide
//       from Bela to Kevin in the middle of a stage: Kevin's send takes over, Bela's stays as history.
// Decided by created_at, never by version or file_key. Two designers at one position within the current stage are a
// conflict and both stay ("sent twice") unless (c) applies.
//
// Rows are slide_shots rows: { id, file_key, slide_id, project, slide_number, alternative_of, version, designer,
// designer_id, created_at, deck_no }. Positions are keyed by (order, deck, position); stages are kept apart by the callers. A slide = file_key|slide_id; its latest row (newest created_at) says where it sits now.
(function (g) {
  const t = (r) => String((r && r.created_at) || "");
  const orderOf = (r) => String((r && r.project) || "").replace(/\D/g, "");
  const slideKey = (r) => r.file_key + "|" + r.slide_id;
  const sameDesigner = (q, r) => (q.designer_id && r.designer_id ? q.designer_id === r.designer_id : (q.designer || "") === (r.designer || ""));
  const startFor = (stageStart, r) => String((typeof stageStart === "function" ? stageStart(orderOf(r)) : stageStart) || "");
  const atPosition = (r) => !!r && !r.alternative_of && !!r.slide_number;
  // Multiple decks per order (18 Dec 2026): positions are per deck (each deck starts at 1); rows without deck_no = deck 1
  const deckOf = (r) => Number(r && r.deck_no) || 1;
  const posOf = (r) => orderOf(r) + "|" + deckOf(r) + "|" + r.slide_number;

  // Newest row per slide (file_key|slide_id)
  function latestBySlide(rows) {
    const out = {};
    (rows || []).forEach((r) => { const k = slideKey(r); const c = out[k]; if (!c || t(r) > t(c) || (t(r) === t(c) && (r.version || 0) > (c.version || 0))) out[k] = r; });
    return out;
  }
  // q supersedes r: same order and position, q newer, and same designer or r from before the current stage
  // assigneeOf(orderDigits, position) → the assignee's user id in the current stage (optional)
  function supersedes(q, r, stageStart, assigneeOf) {
    if (q === r || !atPosition(q) || !atPosition(r)) return false;
    if (posOf(q) !== posOf(r) || !(t(q) > t(r))) return false;
    if (sameDesigner(q, r)) return true;
    const a = typeof assigneeOf === "function" ? assigneeOf(orderOf(q), q.slide_number) : null;
    if (a && q.designer_id === a && r.designer_id !== a) return true;
    const s = startFor(stageStart, r);
    return !!s && t(r) < s;
  }
  // latest = one row per slide. Returns the Set of rows that no longer hold their position.
  function superseded(latest, stageStart, assigneeOf) {
    const list = latest || [], out = new Set(), by = {};
    list.forEach((r) => { if (atPosition(r)) (by[posOf(r)] = by[posOf(r)] || []).push(r); });
    Object.values(by).forEach((a) => { if (a.length > 1) a.forEach((r) => { if (a.some((q) => supersedes(q, r, stageStart, assigneeOf))) out.add(r); }); });
    return out;
  }
  // Every row in groups: one group per slide that still holds a position (or is an alternative); a superseded slide's
  // versions join the newest slide still holding that position. Returns { groups: {key: rows newest first}, keyFor: {row id: key} }.
  function groups(rows, stageStart, assigneeOf) {
    const latest = latestBySlide(rows), sup = superseded(Object.values(latest), stageStart, assigneeOf), into = {};
    Object.entries(latest).forEach(([k, r]) => {
      if (!sup.has(r)) return;
      // The same designer's slide first (their own history), else the newest one at the position
      const live = Object.entries(latest).filter(([, q]) => !sup.has(q) && atPosition(q) && posOf(q) === posOf(r))
        .sort((x, y) => (sameDesigner(y[1], r) ? 1 : 0) - (sameDesigner(x[1], r) ? 1 : 0) || t(y[1]).localeCompare(t(x[1])))[0];
      if (live) into[k] = live[0];
    });
    const out = {}, keyFor = {};
    (rows || []).forEach((r) => { const k = into[slideKey(r)] || slideKey(r); (out[k] = out[k] || []).push(r); keyFor[r.id] = k; });
    Object.values(out).forEach((a) => a.sort((x, y) => t(y).localeCompare(t(x)) || (y.version || 0) - (x.version || 0)));
    return { groups: out, keyFor };
  }
  // Version label of a row inside its group: v1…vN by created_at (versions from several files read as one series)
  function label(group, row) { const asc = group.slice().sort((x, y) => t(x).localeCompare(t(y))); const i = asc.indexOf(row); return i < 0 ? (row.version || 1) : i + 1; }
  // Next version for a send that joins these rows: after the highest version and after the number of sends, so the
  // stored number matches the label the dashboard shows (e.g. v1-v3 in file A + v1 in file B → v5)
  function nextVersion(groupRows) {
    const ids = new Set(), rows = (groupRows || []).filter((r) => r && !ids.has(r.id) && ids.add(r.id));
    return Math.max(0, rows.length, ...rows.map((r) => r.version || 0)) + 1;
  }
  g.SlidePositions = { latestBySlide, superseded, supersedes, groups, label, nextVersion, sameDesigner, slideKey, orderOf, deckOf, posOf };
})(window);
