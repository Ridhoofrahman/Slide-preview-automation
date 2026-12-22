// Slideshot: sends the queued Slack notifications (spec: docs/specs/slack-notifications.md).
// Called every minute by pg_cron (sql/notifications-cron.sql) with the header x-cron-secret.
// Each run: claim the due groups (notify_claim, skip locked), build one message per group, send it as a DM
// from the Slideshot bot (chat.postMessage, channel = the recipient's Slack user id), mark the rows sent.
// The run itself is runOnce in messages.ts (also run by dev/test/notify-settings.mjs against a real Postgres); this file
// gives it its reads and writes. Notification settings (sql/notification-settings.sql, 22 Dec 2026): groups of a DM on
// When a designer is done are held (notify_hold) until the designer has nothing left; Hourly summary groups and the
// missing slides reminder are built here too.
// Failures retry after 1, 5 and 15 minutes; after 5 attempts the rows keep last_error.
//
// Secrets: SLACK_BOT_TOKEN (xoxb-…), NOTIFY_CRON_SECRET. DRY_RUN is on unless DRY_RUN=false: messages are
// logged and stored in notification_queue.message, nothing goes to Slack.
// Deploy with JWT verification OFF (pg_cron calls it with the cron secret, not a user token).
import { createClient } from "jsr:@supabase/supabase-js@2";
import { runOnce, type Deps, type Person, type QueueRow } from "./messages.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const TOKEN = Deno.env.get("SLACK_BOT_TOKEN") || "";
const SECRET = Deno.env.get("NOTIFY_CRON_SECRET") || "";
const DRY_RUN = (Deno.env.get("DRY_RUN") ?? "true").toLowerCase() !== "false";
const DASHBOARD = "https://ridhoofrahman.github.io/Slide-preview-automation/slide-qa-marker/review.html";

function sameSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function slack(method: string, body: Record<string, unknown>): Promise<any> {
  const r = await fetch("https://slack.com/api/" + method, {
    method: "POST",
    headers: { "Authorization": "Bearer " + TOKEN, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => ({ ok: false, error: "http " + r.status }));
  if (!j.ok) throw new Error(method + ": " + (j.error || "failed"));
  return j;
}

// Slack id from the profile cache or the Slack sign-in; else look it up by email and cache it
async function slackId(p: Person | undefined): Promise<string | null> {
  if (!p) return null;
  if (p.slack_user_id) return p.slack_user_id;
  if (DRY_RUN || !TOKEN || !p.email) return null;
  try {
    const j = await slack("users.lookupByEmail", { email: p.email });
    const id = j.user?.id as string | undefined;
    if (id) { await admin.from("profiles").update({ slack_user_id: id }).eq("user_id", p.user_id); p.slack_user_id = id; }
    return id || null;
  } catch { return null; }
}

Deno.serve(async (req) => {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);
  if (!SECRET) return reply({ error: "NOTIFY_CRON_SECRET is not set" }, 500);
  if (!sameSecret(req.headers.get("x-cron-secret") || "", SECRET)) return reply({ error: "forbidden" }, 403);
  if (!DRY_RUN && !TOKEN) return reply({ error: "SLACK_BOT_TOKEN is not set" }, 500);

  let claimError = "";
  const data = <T>(r: { data: unknown; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return (r.data || []) as T; };
  const deps: Deps = {
    claim: async () => { const r = await admin.rpc("notify_claim", { p_groups: 100 }); if (r.error) { claimError = r.error.message; return []; } return (r.data || []) as QueueRow[]; },
    people: async (ids) => data<Person[]>(await admin.rpc("notify_people", { p_ids: ids })),
    shotStatus: async (ids) => data(await admin.from("slide_shots").select("id,status").in("id", ids)),
    openComments: async (ids) => data(await admin.from("shot_comments").select("shot_id").in("shot_id", ids).eq("resolved", false)),
    // Exact order spellings (load rules: no ilike '%…%'): digits since the Assign dialog, "order #N" on the oldest rows
    assignments: async (ok) => (data<any[]>(await admin.from("slide_assignments").select("order_key,order_name,assignee_id,assignee_name,assignee_team,slides").in("order_key", [ok, "order #" + ok])))
      .filter((a) => String(a.order_name || a.order_key).replace(/\D/g, "") === ok),
    orderState: async (ok) => { const r = await admin.rpc("notify_order_state", { p_order: ok }); return r.error ? null : (r.data || []) as any; },
    shotInfo: async (ids) => data(await admin.from("slide_shots").select("id,order_key,stage,deck_no").in("id", ids)),
    deliveries: async (orders) => data(await admin.from("deliveries").select("order_key,stage,deck_no").in("order_key", orders)),
    reminderRecipients: async (teams) => data(await admin.rpc("notify_reminder_recipients", { p_teams: teams })),
    send: async (to, msg, key) => {
      if (DRY_RUN) {
        console.log("[dry-run]", key.split("|").slice(1, 3).join(" "), "→", to?.user_id, ":", msg.text, msg.url ? "[Open in Slideshot] " + msg.url : "");
        return "[dry-run] " + msg.text;
      }
      const channel = await slackId(to);
      if (!channel) throw new Error("no Slack user for this account");
      const esc = msg.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");   // names are plain text, not Slack markup
      const blocks: unknown[] = [{ type: "section", text: { type: "mrkdwn", text: esc } }];
      if (msg.url) blocks.push({ type: "actions", elements: [{ type: "button", text: { type: "plain_text", text: "Open in Slideshot" }, url: msg.url }] });
      await slack("chat.postMessage", { channel, text: esc, blocks, unfurl_links: false, unfurl_media: false });
      return msg.text;
    },
    done: async (ids, message) => { await admin.rpc("notify_done", { p_ids: ids, p_message: message }); },
    hold: async (ids) => { await admin.rpc("notify_hold", { p_ids: ids }); },
    failed: async (ids, error) => { await admin.rpc("notify_failed", { p_ids: ids, p_error: error }); },
    dashboardUrl: DASHBOARD,
  };
  const out = await runOnce(deps);
  if (claimError) return reply({ error: "claim failed: " + claimError }, 500);
  return reply({ ...out, dryRun: DRY_RUN });
});
