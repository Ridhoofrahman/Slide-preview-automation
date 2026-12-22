// Slack message text for one group of queued events, and one sender run (runOnce). No I/O of its own: the run gets its
// reads and writes through Deps (index.ts: Supabase; dev/test/notify-settings.mjs: a real Postgres in PGlite).
// Privacy: order number, slide numbers, counts, people's names and a link only. Never slide images,
// comment text, customer, file or deck names.

export type QueueRow = {
  id: number; event: string; recipient_id: string | null; actor_id: string | null; actor_name: string | null;
  order_key: string; payload: Record<string, any>; group_key: string;
};
export type Person = { user_id: string; name: string | null; team: string | null; slack_user_id: string | null; email: string | null };
export type Assignment = { assignee_id: string; assignee_name: string; assignee_team: string | null; slides: number[] };
export type Context = {
  people: Map<string, Person>;
  shotStatus: Map<string, string>;     // shot id → current status (missing = deleted)
  openComments: Map<string, number>;   // shot id → unresolved comments
  assignments: Assignment[];           // current distribution of the group's order
  dashboardUrl: string;
};
export type Message = { text: string; url?: string };

const uniq = (nums: number[]) => [...new Set(nums.filter((n) => Number.isFinite(n)))].sort((a, b) => a - b);

// Same format as the panel's rangesText(): runs of 2+ become "9–10"
export function ranges(nums: number[]): string[] {
  const s = uniq(nums), out: string[] = [];
  for (let i = 0; i < s.length;) {
    let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(i === j ? String(s[i]) : s[i] + "–" + s[j]); i = j + 1;
  }
  return out;
}
export const joinAnd = (parts: string[]) => parts.length < 2 ? (parts[0] || "") : parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
export const listText = (nums: number[]) => joinAnd(ranges(nums));
export const slidesText = (nums: number[]) => (uniq(nums).length === 1 ? "slide " : "slides ") + listText(nums);
const plural = (n: number, w: string) => n + " " + w + (n === 1 ? "" : "s");
// "slides 2 and 4", "an alternative of slide 1", "slides 2 and 4 and alternatives of slides 1 and 3"
const isAlt = (r: QueueRow) => Number(r.payload.alternative_of) > 0;
function slidesAndAlts(rows: QueueRow[]): string {
  const main = uniq(rows.filter((r) => !isAlt(r)).map((r) => Number(r.payload.slide_number)));
  const alts = rows.filter(isAlt).map((r) => Number(r.payload.alternative_of));
  const parts: string[] = [];
  if (main.length) parts.push(slidesText(main));
  if (alts.length) parts.push(alts.length === 1 ? "an alternative of slide " + alts[0] : "alternatives of " + slidesText(alts));
  return parts.join(" and ");
}

function who(ctx: Context, id: string | null, fallback: string | null, withTeam: boolean): string {
  const p = id ? ctx.people.get(id) : undefined;
  const name = (p?.name || fallback || "").trim() || "Someone";
  return withTeam && p?.team ? name + "_" + p.team : name;
}
const actors = (rows: QueueRow[], ctx: Context) =>
  joinAnd([...new Set(rows.map((r) => who(ctx, r.actor_id, r.actor_name || r.payload.reviewer, false)))]);

export function buildMessage(rows: QueueRow[], ctx: Context): Message | null {
  if (!rows.length) return null;
  const rs = [...rows].sort((a, b) => a.id - b.id), first = rs[0], last = rs[rs.length - 1];
  // Multiple decks (18 Dec 2026, sql/order-decks.sql): "#45236, Deck 2 of 3" when the order has 2+ decks; never the deck's name
  const dk = Number(first.payload.deck_no) || 0, dn = Number(first.payload.deck_count) || 0, multi = dn >= 2 && dk >= 1;
  const plainOrder = "#" + first.order_key, order = plainOrder + (multi ? `, Deck ${dk} of ${dn}` : "");
  const link = (nums: number[]) => ctx.dashboardUrl + "?order=" + encodeURIComponent(first.order_key) + (multi ? "&deck=" + dk : "") + (nums.length ? "&slide=" + uniq(nums)[0] : "");

  switch (first.event) {
    case "slide_sent":
    case "slide_revised": {
      const nums = uniq(rs.map((r) => Number(r.payload.slide_number)));
      if (!nums.length) return null;
      const p = last.payload;
      const designer = (p.designer || "A designer") + (p.team ? "_" + p.team : "");
      const main = uniq(rs.filter((r) => !isAlt(r)).map((r) => Number(r.payload.slide_number)));
      const alts = rs.filter(isAlt);
      if (first.event === "slide_sent") {
        if (!main.length) return { text: `${designer} sent ${slidesAndAlts(alts)} for review in ${order}.`, url: link(nums) + "&alt=1" };
        const extra = alts.length ? `, plus ${slidesAndAlts(alts)}` : "";
        return { text: `${designer} sent ${plural(main.length, "slide")} for review in ${order} (${slidesText(main)}${extra}).`, url: link(main) };
      }
      const afterFeedback = rs.every((r) => r.payload.prev_status === "changes");
      return { text: `${designer} sent new versions of ${slidesAndAlts(rs)} in ${order}${afterFeedback ? " after your feedback" : ""}.`, url: link(nums) };
    }
    case "changes_requested":
    case "approved": {
      const want = first.event === "approved" ? "approved" : "changes";
      const still = rs.filter((r) => ctx.shotStatus.get(String(r.payload.shot_id)) === want);   // decision undone meanwhile → drop
      const nums = uniq(still.map((r) => Number(r.payload.slide_number)));
      if (!nums.length) return null;
      const by = actors(still, ctx);
      if (want === "approved") return { text: `${by} approved ${slidesAndAlts(still)} in ${order}.` };
      const comments = [...new Set(still.map((r) => String(r.payload.shot_id)))].reduce((n, id) => n + (ctx.openComments.get(id) || 0), 0);
      const it = still.length === 1 ? "it" : "them";
      return { text: `${by} requested changes on ${slidesAndAlts(still)} in ${order}${comments ? " (" + plural(comments, "comment") + ")" : ""}. Open the deck, fix ${it} and upload the latest version.` };
    }
    case "assignment_changed": {
      const before = uniq((first.payload.before || []).map(Number)), after = uniq((last.payload.after || []).map(Number));
      if (before.join() === after.join()) return null;                               // deleted and saved again unchanged
      // Order deleted (its whole distribution is gone): say nothing. The assign dialog always keeps at least one row.
      if (!after.length) return ctx.assignments.length ? { text: `You no longer have slides in ${order}.` } : null;
      if (!before.length) {
        if (last.actor_id && last.actor_id === first.recipient_id)                   // a DM who assigned themselves
          return { text: `You assigned yourself ${slidesText(after)} in ${order}. Open the deck in PowerPoint and type ${plainOrder} in Slideshot.` };
        const by = who(ctx, last.actor_id, last.actor_name, false);
        return { text: `${by} assigned you ${slidesText(after)} in ${order}. Open the deck in PowerPoint and type ${plainOrder} in Slideshot.` };
      }
      let text = `Your slides in ${order} changed: you now have ${listText(after)}.`;
      const gone = before.filter((n) => !after.includes(n));
      const byHolder = new Map<string, number[]>();
      for (const n of gone) {
        const a = ctx.assignments.find((x) => x.assignee_id !== first.recipient_id && (x.slides || []).includes(n));
        const k = a ? a.assignee_name : "";   // first name only, as agreed
        byHolder.set(k, [...(byHolder.get(k) || []), n]);
      }
      for (const [holder, nums] of byHolder) {
        const s = slidesText(nums), cap = s[0].toUpperCase() + s.slice(1), verb = nums.length === 1 ? "is" : "are";
        text += holder ? ` ${cap} moved to ${holder}.` : ` ${cap} ${verb} no longer assigned.`;
      }
      return { text };
    }
  }
  return null;
}

// ---- Notification settings (sql/notification-settings.sql, 22 Dec 2026) ----
// Group kinds by key: "<recipient>|<order>|done|…" When a designer is done, "<recipient>|hourly" Hourly summary,
// event deadline_reminder (recipient set at send time), anything else as before (When a slide is done and the other events).
export type Kind = "plain" | "done" | "hourly" | "reminder";
export function kindOf(g: QueueRow[]): Kind {
  const parts = g[0].group_key.split("|");
  if (g[0].event === "deadline_reminder") return "reminder";
  if (parts[1] === "hourly") return "hourly";
  if (parts[2] === "done") return "done";
  return "plain";
}
// One row of notify_order_state: what is left per deck and designer in the order's current stage
export type StateRow = { stage: string | null; deck_no: number; designer_id: string | null; designer_name: string | null; team: string | null;
  assigned: number; unsent: number; changes: number; waiting: number; deadline: string | null };
export type ShotInfo = { id: string; order_key: string | null; stage: string | null; deck_no: number | null };
export type Delivery = { order_key: string; stage: string; deck_no?: number | null };

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const designerKey = (r: QueueRow) => String(r.payload.designer_key ?? r.payload.designer ?? "");
const designerOf = (r: QueueRow) => (r.payload.designer || "A designer") + (r.payload.team ? "_" + r.payload.team : "");
const orderText = (r: QueueRow) => {
  const dk = Number(r.payload.deck_no) || 0, dn = Number(r.payload.deck_count) || 0;
  return "#" + r.order_key + (dn >= 2 && dk >= 1 ? `, Deck ${dk} of ${dn}` : "");
};
// "slides 1–9, new versions of slides 3 and 5 and an alternative of slide 1" (a slide sent new and again counts as new)
export function sendsText(rows: QueueRow[]): string {
  const main = rows.filter((r) => !isAlt(r)), alts = rows.filter(isAlt);
  const fresh = uniq(main.filter((r) => Number(r.payload.version) <= 1).map((r) => Number(r.payload.slide_number)));
  const again = uniq(main.filter((r) => Number(r.payload.version) > 1).map((r) => Number(r.payload.slide_number))).filter((n) => !fresh.includes(n));
  const parts: string[] = [];
  if (fresh.length) parts.push(slidesText(fresh));
  if (again.length) parts.push("new versions of " + slidesText(again));
  const altNums = alts.map((r) => Number(r.payload.alternative_of));
  if (altNums.length) parts.push(altNums.length === 1 ? "an alternative of slide " + altNums[0] : "alternatives of " + slidesText(altNums));
  return joinAnd(parts);
}
// When a designer is done: how many slides the designer still owes in that order, stage and deck (unsent + changes).
// null = unknown (no state): send anyway.
export function leftFor(rows: QueueRow[], state: StateRow[] | null): number | null {
  if (!state) return null;
  const key = designerKey(rows[0]), deck = Number(rows[0].payload.deck_no) || 1;
  return state.filter((s) => (s.deck_no || 1) === deck && (isUuid(key) ? s.designer_id === key : s.designer_name === key))
    .reduce((n, s) => n + (s.unsent || 0) + (s.changes || 0), 0);
}
export function buildDoneMessage(rows: QueueRow[], ctx: Context): Message | null {
  const rs = [...rows].sort((a, b) => a.id - b.id), last = rs[rs.length - 1];
  const nums = uniq(rs.map((r) => Number(r.payload.slide_number)));
  if (!nums.length) return null;
  const dk = Number(last.payload.deck_no) || 0, multi = (Number(last.payload.deck_count) || 0) >= 2 && dk >= 1;
  const main = uniq(rs.filter((r) => !isAlt(r)).map((r) => Number(r.payload.slide_number)));
  const url = ctx.dashboardUrl + "?order=" + encodeURIComponent(last.order_key) + (multi ? "&deck=" + dk : "") + "&slide=" + (main[0] || nums[0]) + (main.length ? "" : "&alt=1");
  return { text: `${designerOf(last)} has sent all their slides in ${orderText(last)}: ${sendsText(rs)}.`, url };
}
// Hourly summary: rows whose slide is deleted, or whose stage (and deck) is already on Drive, are left out
export function hourlyRows(rows: QueueRow[], shots: Map<string, ShotInfo>, delivered: Delivery[]): QueueRow[] {
  return rows.filter((r) => {
    const s = shots.get(String(r.payload.shot_id));
    if (!s) return false;
    return !(s.stage && delivered.some((d) => d.order_key === r.order_key && d.stage === s.stage && (Number(d.deck_no) || 1) === (Number(s.deck_no) || 1)));
  });
}
export function buildHourlyMessage(rows: QueueRow[], ctx: Context): Message | null {
  if (!rows.length) return null;
  const rs = [...rows].sort((a, b) => a.id - b.id), byOrder = new Map<string, QueueRow[]>();
  for (const r of rs) { const k = orderText(r); byOrder.set(k, [...(byOrder.get(k) || []), r]); }
  const lines: string[] = [];
  for (const [order, list] of byOrder) {
    const byDesigner = new Map<string, QueueRow[]>();
    for (const r of list) { const k = designerOf(r); byDesigner.set(k, [...(byDesigner.get(k) || []), r]); }
    lines.push(`• ${order}: ` + [...byDesigner].map(([who, l]) => `${who} sent ${sendsText(l)}`).join("; ") + ".");
  }
  const count = new Set(rs.map((r) => String(r.payload.shot_id))).size;
  return { text: `Hourly summary: ${plural(count, "slide")} to review.\n` + lines.join("\n"), url: ctx.dashboardUrl };
}
// Missing slides reminder, per recipient team. null = nothing missing for that team.
export function reminderValid(row: QueueRow, state: StateRow[] | null): boolean {
  if (!state || !state.length) return false;
  const st = state[0];
  if ((st.stage || null) !== (row.payload.stage || null)) return false;                     // the order moved to another stage
  const a = st.deadline ? new Date(st.deadline).getTime() : NaN, b = row.payload.deadline ? new Date(row.payload.deadline).getTime() : NaN;
  return a === b;                                                                            // deadline changed: its own reminder
}
export const missingTeams = (state: StateRow[]) =>
  [...new Set(state.filter((s) => s.team && s.designer_id && (s.unsent || 0) + (s.changes || 0) > 0).map((s) => s.team as string))];
export function buildReminder(row: QueueRow, state: StateRow[], team: string, ctx: Context, now = Date.now()): Message | null {
  const mine = state.filter((s) => s.team === team);
  const owe = new Map<string, number>();
  for (const s of mine) {
    const n = (s.unsent || 0) + (s.changes || 0);
    if (!s.designer_id || n <= 0) continue;
    const who = (s.designer_name || "A designer") + "_" + team;
    owe.set(who, (owe.get(who) || 0) + n);
  }
  if (!owe.size) return null;
  const waiting = mine.reduce((n, s) => n + (s.waiting || 0), 0);
  const mins = Math.max(0, Math.round((new Date(row.payload.deadline).getTime() - now) / 60000));
  const due = mins >= 90 ? "in " + plural(Math.round(mins / 60), "hour") : mins > 0 ? "in " + plural(mins, "minute") : "now";
  const stage = row.payload.stage ? ` (${row.payload.stage})` : "";
  const list = joinAnd([...owe].sort((a, b) => a[0].localeCompare(b[0])).map(([who, n]) => who + " " + plural(n, "slide")));
  const wait = waiting ? ` ${plural(waiting, "slide")} ${waiting === 1 ? "waits" : "wait"} for your review.` : "";
  return { text: `#${row.order_key}${stage} is due ${due} and slides are still missing. Still to send: ${list}.${wait}`,
           url: ctx.dashboardUrl + "?order=" + encodeURIComponent(row.order_key) };
}

// ---- One sender run ----
export type Deps = {
  claim(): Promise<QueueRow[]>;
  people(ids: string[]): Promise<Person[]>;
  shotStatus(ids: string[]): Promise<{ id: string; status: string }[]>;
  openComments(ids: string[]): Promise<{ shot_id: string }[]>;
  assignments(order: string): Promise<Assignment[]>;
  orderState(order: string): Promise<StateRow[] | null>;          // null: couldn't read (function missing)
  shotInfo(ids: string[]): Promise<ShotInfo[]>;
  deliveries(orders: string[]): Promise<Delivery[]>;
  reminderRecipients(teams: string[]): Promise<{ user_id: string; team: string }[]>;
  send(to: Person | undefined, msg: Message, groupKey: string): Promise<string>;   // the text stored as sent; throws on failure
  done(ids: number[], message: string | null): Promise<void>;
  hold(ids: number[]): Promise<void>;
  failed(ids: number[], error: string): Promise<void>;
  dashboardUrl: string;
  now?: () => number;
};
export async function runOnce(d: Deps) {
  const rows = await d.claim();
  if (!rows.length) return { groups: 0 };
  const groups = new Map<string, QueueRow[]>();
  for (const r of rows) groups.set(r.group_key, [...(groups.get(r.group_key) || []), r]);
  const kinds = new Map<string, Kind>([...groups].map(([k, g]) => [k, kindOf(g)]));
  const of = (k: Kind) => [...groups].filter(([key]) => kinds.get(key) === k).map(([, g]) => g);

  // What is left per order (done + reminder groups)
  const states = new Map<string, StateRow[] | null>();
  for (const ok of new Set([...of("done"), ...of("reminder")].map((g) => g[0].order_key)))
    states.set(ok, await d.orderState(ok).catch(() => null));
  // Reminder recipients: DMs and active Temporary DMs of the teams with missing slides, on When a designer is done
  const remTo = new Map<string, { user_id: string; team: string }[]>();
  for (const g of of("reminder")) {
    const st = states.get(g[0].order_key) || null;
    if (!reminderValid(g[0], st)) continue;
    const teams = missingTeams(st!);
    remTo.set(g[0].group_key, teams.length ? await d.reminderRecipients(teams).catch(() => []) : []);
  }

  const ids = new Set<string>();
  for (const r of rows) { if (r.recipient_id) ids.add(r.recipient_id); if (r.actor_id) ids.add(r.actor_id); }
  for (const list of remTo.values()) for (const x of list) ids.add(x.user_id);
  const people = new Map<string, Person>(((ids.size ? await d.people([...ids]) : []) || []).map((p) => [p.user_id, p]));

  const decisionIds = [...new Set(rows.filter((r) => r.event === "approved" || r.event === "changes_requested").map((r) => String(r.payload.shot_id)))];
  const shotStatus = new Map<string, string>(), openComments = new Map<string, number>();
  if (decisionIds.length) {
    for (const s of await d.shotStatus(decisionIds)) shotStatus.set(s.id, s.status);
    for (const c of await d.openComments(decisionIds)) openComments.set(c.shot_id, (openComments.get(c.shot_id) || 0) + 1);
  }
  const assignmentsByOrder = new Map<string, Assignment[]>();
  for (const ok of new Set(rows.filter((r) => r.event === "assignment_changed").map((r) => r.order_key))) assignmentsByOrder.set(ok, await d.assignments(ok));
  // Hourly: the slides still there, and which stages are on Drive
  const hourlyIds = [...new Set(of("hourly").flat().map((r) => String(r.payload.shot_id)))];
  const shots = new Map<string, ShotInfo>(), delivered: Delivery[] = [];
  if (hourlyIds.length) {
    for (const s of await d.shotInfo(hourlyIds)) shots.set(String(s.id), s);
    delivered.push(...await d.deliveries([...new Set(of("hourly").flat().map((r) => r.order_key))]));
  }

  let sent = 0, skipped = 0, failed = 0, held = 0;
  for (const [key, g] of groups) {
    const groupIds = g.map((r) => r.id), kind = kinds.get(key)!;
    const ctx: Context = { people, shotStatus, openComments, assignments: assignmentsByOrder.get(g[0].order_key) || [], dashboardUrl: d.dashboardUrl };
    try {
      if (kind === "reminder") {
        const st = states.get(g[0].order_key) || null, out: string[] = [];
        let errors = 0;
        for (const to of remTo.get(key) || []) {
          const msg = buildReminder(g[0], st!, to.team, ctx, d.now ? d.now() : Date.now());
          if (!msg) continue;
          try { out.push(await d.send(people.get(to.user_id), msg, key)); } catch (e) { errors++; console.warn("reminder to", to.user_id, "failed:", (e as Error)?.message || e); }
        }
        await d.done(groupIds, out.length ? out.join("\n") : null);       // once per deadline, even when one recipient failed
        if (out.length) sent++; else if (errors) failed++; else skipped++;
        continue;
      }
      let msg: Message | null;
      if (kind === "done") {
        const left = leftFor(g, states.get(g[0].order_key) || null);
        if (left !== null && left > 0) { await d.hold(groupIds); held++; continue; }
        msg = buildDoneMessage(g, ctx);
      } else if (kind === "hourly") msg = buildHourlyMessage(hourlyRows(g, shots, delivered), ctx);
      else msg = buildMessage(g, ctx);
      if (!msg) { await d.done(groupIds, null); skipped++; continue; }
      await d.done(groupIds, await d.send(people.get(g[0].recipient_id || ""), msg, key));
      sent++;
    } catch (e) {
      failed++;
      await d.failed(groupIds, String((e as Error)?.message || e));
    }
  }
  return { groups: groups.size, sent, skipped, failed, held };
}
