// Slideshot: upload a compiled order's final .pptx to the company Shared Drive (phase 3 of compile).
// The Google credentials never leave this function: it signs in as the Slideshot service account, prepares the
// folders and hands the caller a one-time resumable upload URL for exactly one file. The caller (a DM, signed in to
// Slideshot) sends the bytes straight to Google, then asks this function to share the file and return its link.
//
// Folder layout: <parent>/<order>/<stage>/<order>_<name>_<stage>.pptx (+ optional .pdf and Google Slides copy, v2.94)   e.g. 351164/First Draft/351164_Kingfish IS_First Draft.pptx
// Uploading again to the same stage replaces the file's content (same file, same link).
// Link: "Anyone at 24Slides with the link" (domain reader, not discoverable), as a Drive preview link (…/file/d/<id>/view).
//
// POST (Authorization: Bearer <the DM's Slideshot access token>) { action, ... }
//   check                                   is everything set up? returns the Shared Drive's name
//   start  {order, stage, name, size, kind?} returns {uploadUrl, fileName, path, replacing, kind}
//                                           kind "pdf" (v2.94): <order>_<name>_<stage>.pdf next to the .pptx (same name = replaced)
//   finish {fileId, order, stage, name, kind?} shares the file, records the .pptx in public.deliveries (not the PDF), returns {link, name}
//   slides {fileId, order, stage, name}     v2.94: a Google Slides copy of the uploaded .pptx (fileId), "<order>_<name>_<stage>" in the
//                                           same folder, shared with the domain; an older copy with that name goes to the trash first
//                                           (so the link changes on replace). Google converts files up to 100 MB. Returns {link, name}
//   previews {order, stage, files: [{name, size}]}
//                                           JPG of every slide in <order>/<stage>/Preview Slides/ (tester request, 2 Dec 2026):
//                                           returns {folderLink, uploads: [{name, uploadUrl}]}; a file with the same name is
//                                           replaced (same link), older JPGs not in the list are moved to the trash, and the
//                                           folder is shared with the domain (its files inherit that).
//   Multiple decks (dashboard 1.8 / panel v3.14, 18 Dec 2026): start, finish, slides and previews take an optional
//   deck {no, folder} (only when the order has 2+ decks). Files then go to <order>/<stage>/<deck folder>/ (folder = the deck's
//   name, else "Deck N"), finish records deliveries.deck_no (unique order_key + stage + deck_no, sql/order-decks.sql) and
//   shares the stage folder with the domain, returning its link as stageFolderLink (the "Order folder" card).
//   bigslide_start {order, slide, size}     v3.01 (pilot #354635): a designer's one-slide file over the 50 MB Supabase limit goes to
//                                           <order>/Slides for compile/<order>_Slide <slide>.pptx (same name = replaced). Returns {uploadUrl, fileName}.
//   bigslide_finish {fileId, order}         shares it with the domain, returns {link}. Both: a DM, an active temporary DM, or a
//                                           designer with slides assigned in that order (public.slide_assignments).
//
// Secrets (Supabase → Edge Functions → Secrets):
//   GOOGLE_SA_KEY     the whole service-account JSON key (paste it as is)
//   DRIVE_ID          the Shared Drive's ID
//   DRIVE_PARENT_ID   optional: the folder that holds the order folders (default: the Shared Drive's root)
//   DRIVE_DOMAIN      optional: default 24slides.com
// Deploy with JWT verification OFF (the project uses a publishable key); the caller is checked here instead.
import { createClient } from "jsr:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const DRIVE_ID = Deno.env.get("DRIVE_ID") || "";
const PARENT_ID = Deno.env.get("DRIVE_PARENT_ID") || DRIVE_ID;
const DOMAIN = Deno.env.get("DRIVE_DOMAIN") || "24slides.com";
const ORIGINS = ["https://ridhoofrahman.github.io"];
const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const FOLDER = "application/vnd.google-apps.folder";
const JPEG = "image/jpeg";
const PDF = "application/pdf";
const GSLIDES = "application/vnd.google-apps.presentation";
const PREVIEWS = "Preview Slides";
const BIG = "Slides for compile";
const API = "https://www.googleapis.com/drive/v3";
const ALL = "supportsAllDrives=true";

function corsHeaders(req: Request): Record<string, string> {
  const o = req.headers.get("origin") || "";
  const allow = ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

// ---- Google access token for the service account (JWT bearer grant), cached until shortly before it expires
let cached: { token: string; until: number } | null = null;
const b64url = (b: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b as ArrayBuffer);
  let s = ""; bytes.forEach((x) => { s += String.fromCharCode(x); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
async function googleToken(): Promise<string> {
  if (cached && Date.now() < cached.until) return cached.token;
  const raw = Deno.env.get("GOOGLE_SA_KEY");
  if (!raw) throw new Error("GOOGLE_SA_KEY is not set");
  const key = JSON.parse(raw);
  const pem = String(key.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ iss: key.client_email, scope: "https://www.googleapis.com/auth/drive", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const sig = b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k, new TextEncoder().encode(head + "." + body)));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + body + "." + sig }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error("Google sign-in failed: " + (j.error_description || j.error || r.status));
  cached = { token: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  return cached.token;
}
async function drive(path: string, init: RequestInit = {}) {
  const t = await googleToken();
  const r = await fetch(path.startsWith("http") ? path : API + path, { ...init, headers: { Authorization: "Bearer " + t, ...(init.headers || {}) } });
  if (!r.ok) throw new Error("Drive " + r.status + ": " + (await r.text()).slice(0, 300));
  return r;
}
const q = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
async function findOne(name: string, parent: string, mime?: string) {
  const query = `name = '${q(name)}' and '${parent}' in parents and trashed = false` + (mime ? ` and mimeType = '${mime}'` : "");
  const r = await drive(`/files?${ALL}&includeItemsFromAllDrives=true&corpora=drive&driveId=${DRIVE_ID}&fields=files(id,name)&q=${encodeURIComponent(query)}`);
  return ((await r.json()).files || [])[0] || null;
}
// Multiple decks: {no, folder} from the request, or null for a single-deck order (today's paths)
function deckOf(b: Record<string, unknown>): { no: number; folder: string } | null {
  const d = (b.deck || null) as Record<string, unknown> | null;
  if (!d) return null;
  const no = Number(d.no), name = String(d.folder || "").trim();
  if (!(no >= 1 && no <= 50) || !name || name.length > 120 || /[\\/:*?"<>|]/.test(name)) return null;
  return { no, folder: name };
}
// The stage folder of an order, and inside it the deck's folder when there is one
async function stageDir(order: string, stage: string, deck: { no: number; folder: string } | null) {
  const stageId = await folder(stage, await folder(order, PARENT_ID));
  return { stageId, dir: deck ? await folder(deck.folder, stageId) : stageId };
}
async function folder(name: string, parent: string): Promise<string> {
  const f = await findOne(name, parent, FOLDER);
  if (f) return f.id;
  const r = await drive(`/files?${ALL}&fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }) });
  return (await r.json()).id;
}

Deno.serve(async (req) => {
  const cors = corsHeaders(req);
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);

  // Signed-in Design Managers (and, for the bigslide actions only, a designer assigned in that order)
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u, error: ue } = await admin.auth.getUser(jwt);
  if (ue || !u?.user) return reply({ error: "Sign in to Slideshot first." }, 401);
  const dm = await admin.from("design_managers").select("user_id").eq("user_id", u.user.id).maybeSingle();
  // A temporary DM (sql/temp-dms.sql) may upload during their window; if the table doesn't exist yet, the query just finds nothing
  let ok = !!dm.data;
  if (!ok) {
    const now = new Date().toISOString();
    const t = await admin.from("temp_dms").select("id").eq("user_id", u.user.id).is("revoked_at", null).lte("starts_at", now).gt("ends_at", now).limit(1);
    ok = !!(t.data && t.data.length);
  }
  if (!DRIVE_ID) return reply({ error: "DRIVE_ID is not set" }, 500);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return reply({ error: "bad request" }, 400); }
  // v3.01: a designer may upload their own too-big slide file for an order they are assigned in
  if (!ok && (b.action === "bigslide_start" || b.action === "bigslide_finish") && /^\d{3,9}$/.test(String(b.order || ""))) {
    const a = await admin.from("slide_assignments").select("order_key").eq("assignee_id", u.user.id).limit(500);
    ok = !!(a.data || []).some((r: { order_key: string }) => String(r.order_key || "").replace(/\D/g, "") === String(b.order));
  }
  if (!ok) return reply({ error: "Only a DM can upload final files." }, 403);
  try {
    switch (b.action) {
      case "check": {
        const r = await drive(`/drives/${DRIVE_ID}?fields=id,name`);
        const d = await r.json();
        let parent = "the Shared Drive root";
        if (PARENT_ID !== DRIVE_ID) { const p = await (await drive(`/files/${PARENT_ID}?${ALL}&fields=id,name,driveId`)).json(); if (p.driveId !== DRIVE_ID) throw new Error("DRIVE_PARENT_ID is not in that Shared Drive"); parent = p.name; }
        return reply({ ok: true, drive: d.name, parent });
      }
      case "start": {
        const order = String(b.order || ""), stage = String(b.stage || ""), name = String(b.name || "").trim(), size = Number(b.size || 0);
        if (!/^\d{3,9}$/.test(order)) return reply({ error: "Order number should be digits only." }, 400);
        if (!/^(Sample Draft|First Draft|Revision \d{1,2})$/.test(stage)) return reply({ error: "Stage should be Sample Draft, First Draft or Revision N." }, 400);
        if (!name || /[\\/:*?"<>|]/.test(name)) return reply({ error: "File name can't be empty or contain \\ / : * ? \" < > |" }, 400);
        if (name.length > 180) return reply({ error: "File name: use 180 characters or fewer." }, 400);
        if (!(size > 0)) return reply({ error: "Missing file size." }, 400);
        const pdf = b.kind === "pdf", TYPE = pdf ? PDF : PPTX;
        const fileName = `${order}_${name}_${stage}.${pdf ? "pdf" : "pptx"}`;
        const deck = deckOf(b), { dir: stageId } = await stageDir(order, stage, deck);
        const existing = await findOne(fileName, stageId);
        // Resumable session; the browser's Origin is passed on so Google allows the upload from the add-in (CORS)
        const origin = req.headers.get("origin") || ORIGINS[0];
        const init = existing
          ? drive(`https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=resumable&${ALL}&fields=id,name`, { method: "PATCH", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": TYPE, "X-Upload-Content-Length": String(size), Origin: origin }, body: "{}" })
          : drive(`https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&${ALL}&fields=id,name`, { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": TYPE, "X-Upload-Content-Length": String(size), Origin: origin }, body: JSON.stringify({ name: fileName, parents: [stageId], mimeType: TYPE }) });
        const r = await init;
        const uploadUrl = r.headers.get("location");
        if (!uploadUrl) throw new Error("Drive didn't return an upload URL");
        return reply({ uploadUrl, fileName, path: `${order}/${stage}/${deck ? deck.folder + "/" : ""}${fileName}`, replacing: !!existing, kind: pdf ? "pdf" : "pptx" });
      }
      case "finish": {
        const id = String(b.fileId || "");
        if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return reply({ error: "bad file id" }, 400);
        const f = await (await drive(`/files/${id}?${ALL}&fields=id,name,driveId,size`)).json();
        if (f.driveId !== DRIVE_ID) return reply({ error: "That file isn't in the Slideshot Shared Drive." }, 403);
        await drive(`/files/${id}/permissions?${ALL}`, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "domain", domain: DOMAIN, role: "reader", allowFileDiscovery: false }) });
        const link = `https://drive.google.com/file/d/${id}/view`;
        // Record it (one row per order + stage; uploading the same stage again updates the row). The test page sends no order.
        const order = String(b.order || ""), stage = String(b.stage || ""), name = String(b.name || "").trim(), deck = deckOf(b);
        let stageFolderLink: string | undefined;
        if (b.kind !== "pdf" && /^\d{3,9}$/.test(order) && /^(Sample Draft|First Draft|Revision \d{1,2})$/.test(stage) && name) {
          const meta = (u.user.user_metadata || {}) as Record<string, unknown>;
          const row: Record<string, unknown> = { order_key: order, stage, name, file_name: f.name, file_id: id, link,
            size_bytes: Number(f.size) || null, uploaded_by: u.user.id, uploaded_by_name: String(meta.name || u.user.email || ""), uploaded_at: new Date().toISOString() };
          if (deck) row.deck_no = deck.no;
          let { error } = await admin.from("deliveries").upsert(row, { onConflict: deck ? "order_key,stage,deck_no" : "order_key,stage" });
          // Single-deck order after sql/order-decks.sql: the unique key is (order_key, stage, deck_no), deck_no defaults to 1
          if (error && !deck) ({ error } = await admin.from("deliveries").upsert(Object.assign(row, { deck_no: 1 }), { onConflict: "order_key,stage,deck_no" }));
          if (error) console.error("drive-upload: deliveries not recorded:", error);
          if (deck) {
            // The stage folder holds one folder per deck: shared with the domain, so the "Order folder" link opens for the PM
            const of = await findOne(order, PARENT_ID, FOLDER), sf = of ? await findOne(stage, of.id, FOLDER) : null;
            if (sf) {
              await drive(`/files/${sf.id}/permissions?${ALL}`, { method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "domain", domain: DOMAIN, role: "reader", allowFileDiscovery: false }) }).catch((e) => console.error("drive-upload: share stage folder", e));
              stageFolderLink = `https://drive.google.com/drive/folders/${sf.id}`;
            }
          }
        }
        return reply({ link, name: f.name, stageFolderLink });
      }
      case "slides": {
        const id = String(b.fileId || ""), order = String(b.order || ""), stage = String(b.stage || ""), name = String(b.name || "").trim();
        if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return reply({ error: "bad file id" }, 400);
        if (!/^\d{3,9}$/.test(order)) return reply({ error: "Order number should be digits only." }, 400);
        if (!/^(Sample Draft|First Draft|Revision \d{1,2})$/.test(stage)) return reply({ error: "Stage should be Sample Draft, First Draft or Revision N." }, 400);
        if (!name || /[\\/:*?"<>|]/.test(name) || name.length > 180) return reply({ error: "Bad file name." }, 400);
        const src = await (await drive(`/files/${id}?${ALL}&fields=id,driveId,size,mimeType,parents`)).json();
        if (src.driveId !== DRIVE_ID || src.mimeType !== PPTX) return reply({ error: "That file isn't a .pptx in the Slideshot Shared Drive." }, 403);
        if (Number(src.size) > 100 * 1048576) return reply({ error: "Google Slides takes files up to 100 MB" }, 400);
        const dir = (src.parents || [])[0];
        const title = `${order}_${name}_${stage}`;
        const old = await findOne(title, dir, GSLIDES);
        if (old) await drive(`/files/${old.id}?${ALL}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }) });
        const c = await (await drive(`/files/${id}/copy?${ALL}&fields=id,name`, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: title, parents: [dir], mimeType: GSLIDES }) })).json();
        await drive(`/files/${c.id}/permissions?${ALL}`, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "domain", domain: DOMAIN, role: "reader", allowFileDiscovery: false }) });
        return reply({ link: `https://docs.google.com/presentation/d/${c.id}/edit`, name: c.name, replaced: !!old });
      }
      case "previews": {
        const order = String(b.order || ""), stage = String(b.stage || "");
        if (!/^\d{3,9}$/.test(order)) return reply({ error: "Order number should be digits only." }, 400);
        if (!/^(Sample Draft|First Draft|Revision \d{1,2})$/.test(stage)) return reply({ error: "Stage should be Sample Draft, First Draft or Revision N." }, 400);
        const files = Array.isArray(b.files) ? (b.files as Record<string, unknown>[]) : [];
        const nameRe = new RegExp("^" + order + "_Slide \\d{1,4}\\.jpg$");
        if (!files.length || files.length > 400) return reply({ error: "Send 1 to 400 slide previews." }, 400);
        for (const f of files) if (!nameRe.test(String(f.name || "")) || !(Number(f.size) > 0) || Number(f.size) > 30 * 1048576) return reply({ error: "Bad preview file: " + String(f.name || "") }, 400);
        const dir = await folder(PREVIEWS, (await stageDir(order, stage, deckOf(b))).dir);
        await drive(`/files/${dir}/permissions?${ALL}`, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "domain", domain: DOMAIN, role: "reader", allowFileDiscovery: false }) });
        // What's already there (one page is enough for a deck)
        const query = `'${dir}' in parents and trashed = false`;
        const have: { id: string; name: string; mimeType: string }[] = ((await (await drive(`/files?${ALL}&includeItemsFromAllDrives=true&corpora=drive&driveId=${DRIVE_ID}&pageSize=1000&fields=files(id,name,mimeType)&q=${encodeURIComponent(query)}`)).json()).files) || [];
        const byName: Record<string, string> = {}; have.forEach((f) => { byName[f.name] = f.id; });
        const want = new Set(files.map((f) => String(f.name)));
        const origin = req.headers.get("origin") || ORIGINS[0];
        const one = async (f: Record<string, unknown>) => {
          const name = String(f.name), size = String(Number(f.size)), id = byName[name];
          const h = { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": JPEG, "X-Upload-Content-Length": size, Origin: origin };
          const r = id
            ? await drive(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=resumable&${ALL}&fields=id,name`, { method: "PATCH", headers: h, body: "{}" })
            : await drive(`https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&${ALL}&fields=id,name`, { method: "POST", headers: h, body: JSON.stringify({ name, parents: [dir], mimeType: JPEG }) });
          const uploadUrl = r.headers.get("location");
          if (!uploadUrl) throw new Error("Drive didn't return an upload URL for " + name);
          return { name, uploadUrl };
        };
        // A few at a time: one Drive call per file
        const uploads: { name: string; uploadUrl: string }[] = [];
        for (let i = 0; i < files.length; i += 8) uploads.push(...(await Promise.all(files.slice(i, i + 8).map(one))));
        // Slides that are gone (the deck got shorter): their old JPGs go to the trash
        const old = have.filter((f) => f.mimeType === JPEG && nameRe.test(f.name) && !want.has(f.name));
        await Promise.all(old.map((f) => drive(`/files/${f.id}?${ALL}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }) }).catch((e) => console.error("drive-upload: trash", f.name, e))));
        return reply({ folderLink: `https://drive.google.com/drive/folders/${dir}`, uploads, removed: old.length });
      }
      case "bigslide_start": {
        const order = String(b.order || ""), slide = String(b.slide || ""), size = Number(b.size || 0);
        if (!/^\d{3,9}$/.test(order)) return reply({ error: "Order number should be digits only." }, 400);
        if (!/^\d{1,4}[a-z]?$/.test(slide)) return reply({ error: "Bad slide number." }, 400);
        if (!(size > 0) || size > 2 * 1024 * 1048576) return reply({ error: "The slide file should be 1 byte to 2 GB." }, 400);
        const fileName = `${order}_Slide ${slide}.pptx`;
        const dir = await folder(BIG, await folder(order, PARENT_ID));
        const existing = await findOne(fileName, dir);
        const origin = req.headers.get("origin") || ORIGINS[0];
        const h = { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": PPTX, "X-Upload-Content-Length": String(size), Origin: origin };
        const r = existing
          ? await drive(`https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=resumable&${ALL}&fields=id,name`, { method: "PATCH", headers: h, body: "{}" })
          : await drive(`https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&${ALL}&fields=id,name`, { method: "POST", headers: h, body: JSON.stringify({ name: fileName, parents: [dir], mimeType: PPTX }) });
        const uploadUrl = r.headers.get("location");
        if (!uploadUrl) throw new Error("Drive didn't return an upload URL");
        return reply({ uploadUrl, fileName, replacing: !!existing });
      }
      case "bigslide_finish": {
        const id = String(b.fileId || "");
        if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) return reply({ error: "bad file id" }, 400);
        const f = await (await drive(`/files/${id}?${ALL}&fields=id,name,driveId,parents`)).json();
        const dir = await findOne(BIG, await folder(String(b.order), PARENT_ID), FOLDER);
        if (f.driveId !== DRIVE_ID || !dir || !(f.parents || []).includes(dir.id)) return reply({ error: "That file isn't in this order's Slides for compile folder." }, 403);
        await drive(`/files/${id}/permissions?${ALL}`, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "domain", domain: DOMAIN, role: "reader", allowFileDiscovery: false }) });
        return reply({ link: `https://drive.google.com/file/d/${id}/view`, name: f.name });
      }
      default: return reply({ error: "unknown action" }, 400);
    }
  } catch (e) {
    console.error("drive-upload:", e);
    return reply({ error: String((e as Error).message || e) }, 502);
  }
});
