// Slack notification settings (sql/notification-settings.sql, 22 Dec 2026), tested on a real Postgres (PGlite, in-process):
// a stub of the Supabase schema, then the SQL files as they run on live (notifications, temp-dm-notify, order-decks, then the
// new file twice), then sends / decisions / settings, each followed by one sender run (runOnce from notify-slack/messages.ts,
// the same code the Edge Function runs) with the clock moved forward. Run: node dev/test/notify-settings.mjs
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { runOnce } from "../../supabase/functions/notify-slack/messages.ts";

const root = new URL("../../", import.meta.url).pathname;
const sqlFile = (f) => readFileSync(root + "sql/" + f, "utf8");
const db = new PGlite();
process.on("unhandledRejection", (e) => { console.log("ERROR:", e && e.message, e && e.query ? "\n  in: " + e.query.slice(0, 300) : ""); process.exit(1); });
let fails = 0, passes = 0;
const ok = (cond, what, extra) => { if (cond) passes++; else { fails++; console.log("  FAIL", what, extra !== undefined ? JSON.stringify(extra) : ""); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what, { got: a, want: b });

await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth;
create table auth.users (id uuid primary key, email text);
create table auth.identities (user_id uuid, provider text, identity_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table public.profiles (user_id uuid primary key, name text, team text);
create table public.design_managers (user_id uuid primary key);
create function public.is_member() returns boolean language sql stable as $$ select true $$;
create function public.is_dm() returns boolean language sql stable as $$ select true $$;
create table public.slide_shots (id uuid primary key default gen_random_uuid(), file_key text, project text, slide_id text, slide_number int,
  total_slides int, version int not null default 1, designer text, designer_id uuid, team text, status text not null default 'ready',
  reviewed_by text, image_path text, created_at timestamptz not null default now(), stage text, order_key text);
create table public.shot_comments (id uuid primary key default gen_random_uuid(), shot_id uuid, resolved boolean default false);
create table public.slide_assignments (id uuid primary key default gen_random_uuid(), order_key text, order_name text, assignee_id uuid,
  assignee_name text, assignee_team text, slides int[], deadline timestamptz, stage text, kind text default 'work', created_by text,
  created_team text, created_at timestamptz not null default now());
create table public.temp_dms (id uuid primary key default gen_random_uuid(), user_id uuid, name text, team text, starts_at timestamptz,
  ends_at timestamptz, revoked_at timestamptz);
create table public.deliveries (order_key text, stage text, link text, uploaded_at timestamptz default now(), unique (order_key, stage));
create table public.slide_files (file_key text, slide_id text, unique (file_key, slide_id));
create table public.compile_errors (id bigserial primary key);
create table public.order_stages (order_key text, stage text, base_count int, delivered_at timestamptz, primary key (order_key, stage));
create publication supabase_realtime;
create or replace function public.stage_num(s text) returns int language sql immutable as $$
  select case when s = 'Sample Draft' then 0 when s = 'First Draft' then 1
              when s ~ '^Revision [0-9]+$' then substring(s from '[0-9]+')::int + 1 else null end $$;
`);
for (const f of ["notifications.sql", "temp-dm-notify.sql", "order-decks.sql", "notification-settings.sql", "notification-settings.sql"]) {
  try { await db.exec(sqlFile(f)); } catch (e) { console.log("SQL", f, "failed:", e.message); process.exit(1); }
}
await db.exec("drop publication supabase_realtime");   // the stub publication would block deletes
console.log("SQL files ran (notification-settings.sql twice)");

// People: two DMs and a designer pool in team Avvenger, one DM in team Titan
const U = {}; let n = 0;
async function person(name, team, dm) {
  const id = `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`; U[name] = id;
  await db.query("insert into auth.users (id, email) values ($1, $2)", [id, name.toLowerCase() + "@24slides.com"]);
  await db.query("insert into public.profiles (user_id, name, team) values ($1, $2, $3)", [id, name, team]);
  if (dm) await db.query("insert into public.design_managers (user_id) values ($1)", [id]);
}
await person("Ridho", "Avvenger", true); await person("Nadia", "Avvenger", true); await person("Tito", "Titan", true);
for (const d of ["Bela", "Rio", "Sari", "Budi"]) await person(d, "Avvenger");
await person("Gita", "Titan");

const as = (uid) => db.query("select set_config('test.uid', $1, false)", [uid || ""]);
async function assign(order, who, slides, o = {}) {
  await as(U.Ridho);
  await db.query(`insert into public.slide_assignments (order_key, order_name, assignee_id, assignee_name, assignee_team, slides, deadline, stage, deck_no, created_at)
                  values ($1, $2, $3, $4, $5, $6, $7, $8, $9, coalesce($10, now()))`,
    [order, "Order #" + order, U[who], who, o.team || "Avvenger", slides, o.deadline || null, o.stage || "First Draft", o.deck || 1, o.created || null]);
}
const ver = {};
async function send(order, who, nums, o = {}) {
  await as(U[who]);
  for (const s of nums) {
    const key = order + "|" + (o.deck || 1) + "|" + (o.alt ? "alt" + o.alt + s : s);
    ver[key] = (ver[key] || 0) + 1;
    await db.query(`insert into public.slide_shots (file_key, project, slide_id, slide_number, alternative_of, total_slides, version, designer, designer_id, team, stage, order_key, deck_no)
                    values ($1, $2, $3, $4, $5, 10, $6, $7, $8, $9, $10, $11, $12)`,
      ["fk-" + order + "-" + who + "-" + (o.deck || 1), "Order #" + order, "sid-" + key, o.alt ? o.alt : s, o.alt ? o.alt : null, ver[key],
       who, U[who], o.team || "Avvenger", o.stage || "First Draft", order, o.deck || 1]);
  }
}
async function decide(order, nums, status, o = {}) {
  await as(U.Ridho);
  for (const s of nums) await db.query(`update public.slide_shots set status = $1 where order_key = $2 and slide_number = $3 and deck_no = $4 and alternative_of is null
     and created_at = (select max(created_at) from public.slide_shots x where x.order_key = $2 and x.slide_number = $3 and x.deck_no = $4 and x.alternative_of is null)`, [status, order, s, o.deck || 1]);
}
const setting = async (who, mode) => { await as(U[who]); await db.query(`insert into public.notification_settings (user_id, review_mode) values ($1, $2)
  on conflict (user_id) do update set review_mode = excluded.review_mode`, [U[who], mode]); };
// Move the clock: every waiting (not held) row becomes due
const later = (mins = 4) => db.query(`update public.notification_queue set send_after = send_after - make_interval(mins => $1), created_at = created_at - make_interval(mins => $1)
                                       where sent_at is null and send_after < 'infinity'`, [mins]);
const rows = async (sql, p) => (await db.query(sql, p)).rows;

let outbox = [];
const deps = {
  claim: async () => (await rows("select * from public.notify_claim(100)")).map((r) => ({ ...r, id: Number(r.id) })),
  people: async (ids) => rows("select * from public.notify_people($1::uuid[])", [ids]),
  shotStatus: async (ids) => rows("select id::text as id, status from public.slide_shots where id::text = any($1)", [ids]),
  openComments: async (ids) => rows("select shot_id::text as shot_id from public.shot_comments where shot_id::text = any($1) and not resolved", [ids]),
  assignments: async (ok_) => rows("select order_key, order_name, assignee_id::text, assignee_name, assignee_team, slides from public.slide_assignments where order_key = any($1)", [[ok_, "order #" + ok_]]),
  orderState: async (ok_) => (await rows("select * from public.notify_order_state($1)", [ok_])).map((r) => ({ ...r, designer_id: r.designer_id && String(r.designer_id) })),
  shotInfo: async (ids) => rows("select id::text as id, order_key, stage, deck_no from public.slide_shots where id::text = any($1)", [ids]),
  deliveries: async (orders) => rows("select order_key, stage, deck_no from public.deliveries where order_key = any($1)", [orders]),
  reminderRecipients: async (teams) => (await rows("select user_id::text as user_id, team from public.notify_reminder_recipients($1)", [teams])),
  send: async (to, msg) => { outbox.push({ to: to && to.name, text: msg.text, url: msg.url }); return msg.text; },
  done: async (ids, m) => { await db.query("select public.notify_done($1::bigint[], $2)", [ids, m]); },
  hold: async (ids) => { await db.query("select public.notify_hold($1::bigint[])", [ids]); },
  failed: async (ids, e) => { await db.query("select public.notify_failed($1::bigint[], $2)", [ids, e]); },
  dashboardUrl: "https://x/review.html",
};
async function run() { outbox = []; await as(null); await runOnce(deps); return outbox; }
const to = (box, who) => box.filter((m) => m.to === who).map((m) => m.text);
const reset = async () => { await db.exec("delete from public.notification_queue; delete from public.slide_shots; delete from public.slide_assignments; delete from public.notification_settings; delete from public.temp_dms; delete from public.deliveries; delete from public.order_decks;"); for (const k in ver) delete ver[k]; };

// 1. No saved choice: exactly today's messages and group keys
console.log("1. No saved choice");
await assign("500001", "Bela", [1, 2, 3]);
await send("500001", "Bela", [1, 2]);
let q = await rows("select group_key, send_after - created_at as win from public.notification_queue where event = 'slide_sent' and recipient_id = $1", [U.Ridho]);
eq(q.map((r) => r.group_key), [`${U.Ridho}|500001|slide_sent|${U.Bela}`, `${U.Ridho}|500001|slide_sent|${U.Bela}`], "group key unchanged");
let box = await run(); eq(to(box, "Ridho"), [], "nothing before the 3 min window");
await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger sent 2 slides for review in #500001 (slides 1–2)."], "same message as before");
eq(to(box, "Tito"), [], "other team's DM hears nothing (tag team rule)");
eq(to(box, "Bela"), [], "no self-notification");
await send("500001", "Bela", [3]); await send("500001", "Bela", [1], { alt: 1 });
await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger sent 1 slide for review in #500001 (slide 3, plus an alternative of slide 1)."], "same alternative wording");
await decide("500001", [2], "changes"); await later(6); box = await run();
eq(to(box, "Bela"), ["Ridho requested changes on slide 2 in #500001. Open the deck, fix it and upload the latest version."], "change request to the designer unchanged");
await send("500001", "Bela", [2]); await later(6); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger sent new versions of slide 2 in #500001 after your feedback."], "same revision wording");

// 2. When a designer is done: 9 of 10, then the 10th
console.log("2. When a designer is done");
await reset(); await setting("Ridho", "designer");
await assign("500002", "Bela", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
await send("500002", "Bela", [1, 2, 3, 4, 5, 6, 7, 8, 9]);
await later(); box = await run();
eq(to(box, "Ridho"), [], "9 of 10: held");
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1 and send_after = 'infinity'", [U.Ridho]);
eq(q[0].n, 9, "9 rows held");
eq(to(box, "Nadia"), ["Bela_Avvenger sent 9 slides for review in #500002 (slides 1–9)."], "Nadia (no saved choice) as before");
await send("500002", "Bela", [10]);
box = await run(); eq(to(box, "Ridho"), [], "held rows don't make the group due before the window");
await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500002: slides 1–10."], "one message when done");
eq(to(box, "Nadia"), ["Bela_Avvenger sent 1 slide for review in #500002 (slide 10)."], "Nadia keeps When a slide is done");
// Re-sent after feedback: changes on 3 and 5, Bela re-sends 3 (held), then 5 (message with both)
await decide("500002", [3, 5], "changes"); await later(6); await run();
await send("500002", "Bela", [3]); await later(); box = await run();
eq(to(box, "Ridho"), [], "1 of 2 changes re-sent: held");
await send("500002", "Bela", [5]); await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500002: new versions of slides 3 and 5."], "re-sent after feedback");
// Late alternative: Bela is done, sends an alternative of slide 1
await send("500002", "Bela", [1], { alt: 1 }); await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500002: an alternative of slide 1."], "late alternative");

// 3. Two designers in one order
console.log("3. Two designers");
await reset(); await setting("Ridho", "designer");
await assign("500003", "Bela", [1, 2, 3]); await assign("500003", "Rio", [4, 5, 6]);
await send("500003", "Bela", [1, 2, 3]); await send("500003", "Rio", [4, 5]);
await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500003: slides 1–3."], "Bela done, Rio held");
await send("500003", "Rio", [6]); await later(); box = await run();
eq(to(box, "Ridho"), ["Rio_Avvenger has sent all their slides in #500003: slides 4–6."], "Rio done later");

// 4. Same designer in two decks
console.log("4. Two decks");
await reset(); await setting("Ridho", "designer");
await db.exec("insert into public.order_decks (order_key, deck_no, name) values ('500004', 1, 'Annual report'), ('500004', 2, 'Appendix')");
await assign("500004", "Bela", [1, 2, 3], { deck: 1 }); await assign("500004", "Bela", [1, 2], { deck: 2 });
await send("500004", "Bela", [1, 2, 3], { deck: 1 }); await send("500004", "Bela", [1], { deck: 2 });
await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500004, Deck 1 of 2: slides 1–3."], "deck 1 done, deck 2 held");
ok(!box.some((m) => /Annual|Appendix/.test(m.text)), "no deck names");
await send("500004", "Bela", [2], { deck: 2 }); await later(); box = await run();
eq(to(box, "Ridho"), ["Bela_Avvenger has sent all their slides in #500004, Deck 2 of 2: slides 1–2."], "deck 2 done");

// 5. Hourly summary
console.log("5. Hourly summary");
await reset(); await setting("Ridho", "hourly");
await assign("500005", "Bela", [1, 2, 3]); await assign("500006", "Rio", [1, 2]); await assign("500007", "Sari", [1]);
await send("500005", "Bela", [1, 2]); await send("500006", "Rio", [1]); await send("500007", "Sari", [1]);
await db.exec("insert into public.deliveries (order_key, stage) values ('500007', 'First Draft')");   // #500007's stage is on Drive
q = await rows("select distinct group_key, extract(minute from send_after)::int as m, extract(second from send_after)::int as s from public.notification_queue where recipient_id = $1", [U.Ridho]);
eq(q.map((r) => [r.group_key, r.m, r.s]), [[U.Ridho + "|hourly", 0, 0]], "one group, due on the hour");
box = await run(); eq(to(box, "Ridho"), [], "not before the hour");
await later(61); box = await run();
eq(to(box, "Ridho"), ["Hourly summary: 3 slides to review.\n• #500005: Bela_Avvenger sent slides 1–2.\n• #500006: Rio_Avvenger sent slide 1."], "grouped by order, Drive stage left out");
await later(61); box = await run(); eq(box, [], "nothing new: no message");

// 6. Off
console.log("6. Off");
await reset(); await setting("Ridho", "off");
await assign("500008", "Bela", [1]); await send("500008", "Bela", [1]);
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1", [U.Ridho]);
eq(q[0].n, 0, "nothing queued");
await decide("500008", [1], "changes");
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1 and event = 'changes_requested'", [U.Bela]);
eq(q[0].n, 1, "designer still gets change requests");

// 7. Missing slides reminder
console.log("7. Reminder");
await reset(); await setting("Ridho", "designer");     // Nadia: no row (slide), gets no reminder
const dl = await rows("select now() + interval '3 hours' as d"); const D = dl[0].d;
await assign("500009", "Bela", [1, 2, 3, 4], { deadline: D }); await assign("500009", "Rio", [5, 6], { deadline: D }); await assign("500009", "Gita", [7], { deadline: D, team: "Titan" });
q = await rows("select group_key, send_after from public.notification_queue where event = 'deadline_reminder'");
eq(q.length, 1, "one reminder row per order and stage");
ok(Math.abs(new Date(q[0].send_after) - (new Date(D) - 2 * 3600e3)) < 1000, "due 2 hours before the deadline");
await send("500009", "Bela", [1, 2]); await send("500009", "Rio", [5, 6]); await decide("500009", [2], "changes");
await later(6); await run();                                                   // Bela's slides held, Rio done
await db.query("update public.notification_queue set send_after = now() - interval '1 second' where event = 'deadline_reminder'");
box = await run();
eq(to(box, "Ridho").map((t) => t.replace(/due in [^ ]+ [^ ]+/, "due in N")), ["#500009 (First Draft) is due in N and slides are still missing. Still to send: Bela_Avvenger 3 slides. 3 slides wait for your review."], "reminder: who, how many, waiting");
ok(/due in 3 hours/.test(to(box, "Ridho")[0] || ""), "due time from the deadline", to(box, "Ridho"));
eq(to(box, "Nadia"), [], "DM on When a slide is done: no reminder");
eq(to(box, "Tito"), [], "Titan DM on default: no reminder");
// Once per deadline: adjusting (delete + insert, same deadline) queues nothing new
await db.exec("delete from public.slide_assignments where order_key = '500009'");
await assign("500009", "Bela", [1, 2, 3, 4], { deadline: D }); await assign("500009", "Rio", [5, 6], { deadline: D });
q = await rows("select count(*)::int as n from public.notification_queue where event = 'deadline_reminder'"); eq(q[0].n, 1, "once per deadline");
// A changed deadline queues it again; the waiting row of an old deadline goes away
const D2 = (await rows("select now() + interval '5 hours' as d"))[0].d;
await db.query("update public.slide_assignments set deadline = $1 where order_key = '500009'", [D2]);
q = await rows("select count(*)::int as n from public.notification_queue where event = 'deadline_reminder' and sent_at is null"); eq(q[0].n, 1, "changed deadline: one new waiting reminder");
await db.query("update public.slide_assignments set deadline = $1 where order_key = '500009'", [(await rows("select now() + interval '6 hours' as d"))[0].d]);
q = await rows("select count(*)::int as n from public.notification_queue where event = 'deadline_reminder' and sent_at is null"); eq(q[0].n, 1, "changed again: still one waiting");
// Stale row (deadline changed while it waited): dropped at send time
await db.query("insert into public.notification_queue (event, order_key, payload, group_key, send_after) values ('deadline_reminder', '500009', jsonb_build_object('stage', 'First Draft', 'deadline', $1::timestamptz), 'deadline|500009|First Draft|1', now())", [D]);
box = await run(); eq(to(box, "Ridho"), [], "old deadline's reminder dropped");
// Assigned less than 2 hours before the deadline: no reminder
await assign("500010", "Bela", [1], { deadline: (await rows("select now() + interval '90 minutes' as d"))[0].d });
q = await rows("select count(*)::int as n from public.notification_queue where event = 'deadline_reminder' and order_key = '500010'"); eq(q[0].n, 0, "assigned < 2 h before: skipped");
// Everything sent: no reminder
await assign("500011", "Rio", [1], { deadline: D }); await send("500011", "Rio", [1]);
await db.query("update public.notification_queue set send_after = now() - interval '1 second' where event = 'deadline_reminder' and order_key = '500011'");
box = await run(); eq(to(box, "Ridho").filter((t) => t.includes("500011")), [], "nothing missing: no reminder");

// 8. Temporary DM with their own setting (only during the window)
console.log("8. Temporary DM");
await reset(); await setting("Sari", "hourly");
await db.query("insert into public.temp_dms (user_id, name, team, starts_at, ends_at) values ($1, 'Sari', 'Avvenger', now() - interval '1 hour', now() + interval '3 hours')", [U.Sari]);
await assign("500012", "Bela", [1, 2]); await send("500012", "Bela", [1]);
q = await rows("select recipient_id::text as r, group_key from public.notification_queue where event = 'slide_sent' order by recipient_id");
ok(q.some((r) => r.r === U.Sari && r.group_key === U.Sari + "|hourly"), "temporary DM: hourly group", q);
ok(q.some((r) => r.r === U.Ridho && r.group_key.endsWith("|slide_sent|" + U.Bela)), "real DM: default group");
await db.query("update public.temp_dms set ends_at = now() - interval '1 minute' where user_id = $1", [U.Sari]);
await send("500012", "Bela", [2]);
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1", [U.Sari]); eq(q[0].n, 1, "outside the window: nothing new for the temporary DM");
await db.query("update public.temp_dms set ends_at = now() + interval '3 hours' where user_id = $1", [U.Sari]); await setting("Sari", "designer");
await assign("500014", "Bela", [1, 2], { deadline: (await rows("select now() + interval '3 hours' as d"))[0].d });
const due = () => db.query("update public.notification_queue set send_after = now() - interval '1 second', sent_at = null, claimed_at = null where event = 'deadline_reminder' and order_key = '500014'");
await due(); box = await run();
eq(box.filter((m) => m.text.includes("#500014 (")).map((m) => m.to), ["Sari"], "temporary DM on designer setting gets the reminder; the DM (default) doesn't");
await db.query("update public.temp_dms set ends_at = now() - interval '1 minute' where user_id = $1", [U.Sari]);
await due(); box = await run();
eq(box.filter((m) => m.text.includes("#500014 (")).length, 0, "after the window: no reminder");

// 9. Switching settings with messages waiting
console.log("9. Switching");
await reset();
await assign("500013", "Bela", [1, 2, 3]); await send("500013", "Bela", [1, 2]);
await setting("Ridho", "hourly");
q = await rows("select distinct group_key from public.notification_queue where recipient_id = $1", [U.Ridho]); eq(q.map((r) => r.group_key), [U.Ridho + "|hourly"], "slide → hourly regroups");
await setting("Ridho", "designer");
q = await rows("select distinct group_key from public.notification_queue where recipient_id = $1", [U.Ridho]); eq(q.map((r) => r.group_key), [`${U.Ridho}|500013|done|${U.Bela}`], "hourly → designer regroups");
await later(); box = await run(); eq(to(box, "Ridho"), [], "designer mode: 2 of 3 held");
await setting("Ridho", "slide");
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1 and sent_at is null and send_after = 'infinity'", [U.Ridho]); eq(q[0].n, 0, "designer → slide releases held rows");
box = await run(); eq(to(box, "Ridho"), ["Bela_Avvenger sent 2 slides for review in #500013 (slides 1–2)."], "released rows go out as before");
await send("500013", "Bela", [3]); await setting("Ridho", "off");
q = await rows("select count(*)::int as n from public.notification_queue where recipient_id = $1 and sent_at is null", [U.Ridho]); eq(q[0].n, 0, "→ off deletes waiting rows");

// 10. Nothing due: the cron's one query returns nothing
await later(120); await run();
q = await rows("select count(*)::int as n from public.notify_claim(100)"); eq(q[0].n, 0, "nothing due: notify_claim returns no rows");

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
