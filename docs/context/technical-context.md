# Technical context

## Code
- **Repo:** `github.com/Ridhoofrahman/Slide-preview-automation`, folder `slide-qa-marker/`, served by GitHub Pages (~1 min after a push).
- **Local clone:** `~/Slide-preview-automation`. Push as `ridhofrahman-lab` (collaborator).
- **Docs inside the repo:** `CLAUDE.md` (the detailed project guide), `docs/specs/*.md`, `docs/gen/` (EN/ID docs page).
- **Main files:**

| File | Role |
|---|---|
| `panel.html` | The add-in, one file; `APP_VERSION` bumps on every change (now 3.13) |
| `review-app.html` | The dashboard; `DASH_VERSION` in the code, not shown (1.10 since 22 Dec 2026: upcoming orders row on today's Distribution) |
| `compare-original.js` | Compare engine, lazy-loaded |
| `slide-details.js` | Fonts and speaker notes |
| `positions.js` | Which sent slide holds an order position (`SlidePositions`), shared by panel and dashboard (v2.87) |
| `taskpane.html`, `review.html` | Loaders with cache-busting; don't edit |
| `manifest.xml` | v1.0.4.0 |
| `install/install-mac.sh`, `install/install-windows.ps1` | One-line installers |

- **Dev tools:** `npm run dev` (test server with mock PowerPoint and Supabase: `/panel?n=1&st=notsent&dm=1`, `/review`), `npm run check`, `npm run shot`. No real Office.js in the mocks.

## Supabase
**Tables:**
- `slide_shots`: one row per sent version, with position `slide_number`, `total_slides`, status `ready|approved|changes`, team, `order_key` (the order's digits, filled by trigger; `sql/load-reduction.sql`);
- `shot_comments` (+ `order_key` and `team` copied from the slide by trigger, for realtime filters), `project_status` (no longer set);
- `slide_assignments`: distribution rows per **stage**; only the latest stage counts;
- `profiles` (team), `teams`, `team_members`;
- `design_managers`, `designer_allowlist`, `dm_allowlist`;
- `temp_dms`: Temporary DM windows (`sql/temp-dms.sql`);
- `slide_files`: one .pptx per sent slide, for compile;
- `deliveries`: final files on Google Drive, per order and stage;
- `order_decks` (`sql/order-decks.sql`, **must be run on live**): `order_key, deck_no (1..50), name, created_by, created_at`, unique (order_key, deck_no); members read, DMs write. No rows = one default deck.
- `deck_no int not null default 1` on `slide_assignments`, `slide_shots`, `slide_files`, `deliveries`, `compile_errors`, `order_stages`; keys now `order_stages (order_key, stage, deck_no)`, `deliveries (order_key, stage, deck_no)`, `slide_files (file_key, slide_id)` unchanged; `order_stages.compiled_at` (set by the add-in after a compile). `positions.js` keys positions by order | deck | slide number. Both apps read `deck_no` only when `order_decks` is readable and write it only on 2+ decks;
- `compile_errors`: every compile or Drive upload error the add-in meets (v2.95, `sql/compile-errors.sql`; each user inserts own rows, DMs read);
- `login_handoffs`;
- `notification_queue`: Slack messages waiting to be sent. Since `sql/notification-settings.sql` (dashboard 1.9): event `deadline_reminder`, nullable `recipient_id` (reminder rows, fanned out by the function), held rows have `send_after = 'infinity'`.
- `notification_settings` (`sql/notification-settings.sql`): one row per user, `review_mode` slide | designer | hourly | off; own row read/write (RLS), members only; no row = slide. A trigger regroups waiting rows when it changes. RPCs for the function: `notify_order_state`, `notify_reminder_recipients`, `notify_hold`; `notify_enqueue` / `notify_claim` rewritten; trigger `notify_deadline_queue` on `slide_assignments`. Run after notifications, temp-dm-notify, load-reduction, revision-stages and order-decks SQL; safe to run twice.

**Storage:**
- bucket `slides` holds the slide images and voice notes;
- bucket `slide-files` holds one .pptx per sent slide (uploaded at Mark ready; used by compile).

**Rules (RLS):**
- Writes that matter are DM-only (`is_dm()`).
- `is_dm()` = a real DM (`is_real_dm()`) **or** an active Temporary DM (`is_temp_dm()`).
- `is_member()` limits access to people on the allowlists.

**Edge functions:**
- `login-handoff`: Slack sign-in through the system browser;
- `notify-slack`: the Slack notifier; called **every minute** by the cron job `slideshot-notify-slack` (`pg_cron` + `net.http_post`); logic in `runOnce` (`messages.ts`, I/O injected; tested by `node dev/test/notify-settings.mjs` against PGlite, devDependency `@electric-sql/pglite`); with nothing due it returns right after `notify_claim` (one cheap query; the 30-day clean-up of sent rows runs hourly since 16 Dec 2026);
- `drive-upload`: final files to Google Drive; DMs and active Temporary DMs.

They are pasted by hand in the Supabase dashboard, with JWT verification off.

**Compute:** Micro since 16 Dec 2026 (was NANO; that day the database was overloaded and every tester was blocked for ~1.5 h).

## Load rules (16 Dec 2026, panel v3.11, dashboard 1.1)
- **Realtime first, filtered.** `postgres_changes` only on tables that change the screen, each with a filter:
  - add-in: one channel per open file, `slide_shots`, `slide_assignments`, `shot_comments` filtered `order_key=eq.<order>`;
  - dashboard: `slide_shots` and `shot_comments` filtered `team=eq.<my team>`, plus `order_key=in.(…)` for the orders on screen that involve another team (tag team, rows without a team; up to 100, else unfiltered); `temp_dms` filtered by team; `project_status` not subscribed;
  - deletes carry only the id and can't be filtered: one unfiltered DELETE binding per table, used only when the id is on screen;
  - before `sql/load-reduction.sql` has run (no `order_key`), or if the filtered channel is refused, both apps use the old unfiltered channel.
- **Polling only as a fallback.** Add-in: with the channel joined, a safety refresh every 2 min at most (and on `visibilitychange`); not joined: every 20 s and on slide changes, as before. Compile bar (DMs): reloads 3 s after a live change to the order, only while the panel is visible and the compile screens are closed; safety reload every 2 min at most.
- **Dashboard reloads one order.** Live changes are collected for 3 s (at most 10 s) and only the changed orders are read again (`loadOrders`); many orders, unknown changes or no `order_key` → full `loadAll`. The board reads `slide_shots` without `details` (fonts, notes); the review page fetches details for the version shown. Clean-up of old orders and the slide-file sweep run at most once a day per browser.
- **Exact order matching.** Orders are matched by `order_key` (digits, `public.slideshot_order_key()` = the apps' `orderId()`), `slide_assignments` by `in (N, 'order #N')`; no `ilike '%…%'` (leading-wildcard searches scan the whole table).
- **Indexes** (`sql/load-reduction.sql`, `CREATE INDEX CONCURRENTLY`): `slide_shots (order_key, created_at)`, `(designer_id, file_key)`, `(project)`, `(file_key, slide_id, version)`, `(created_at)`; `shot_comments (shot_id, created_at)`; `slide_files (order_key)`, `(file_key, slide_id)`, `(shot_id)`; `slide_assignments (order_key)`; `deliveries (order_key, uploaded_at)`.
- **Supabase returns at most 1000 rows per request: reads that can pass that page with range()** (17 Dec 2026, board lost orders older than the newest 1000 shots). `readPaged(make, what)` in both apps: 1000 rows per page, ordered on a unique column last (pages neither repeat nor skip), stops at a short page or after 20 pages with a console warning (`capped`). Dashboard: slides, comments (150 slide ids per request, each chunk paged), distribution, deliveries, order stages, too-big files, links, status, profiles, DMs, temporary DMs, clean-up and delete reads. Add-in: `shotsOfOrder`, my sends, comments, slide files (compile and review). The clean-up runs only when the slide read was complete (`S.shotsComplete`). `.limit()` above 1000 does nothing. Mocks cap at 1000 rows too.
- **Next step if realtime stays heavy:** Realtime Broadcast from database triggers (see `decisions/pending-decisions.md`).

## Auth and access
- **Sign in with Slack** (`slack_oidc`); email and password as a fallback.
- **Before-user-created hook** allows only `@24slides.com`.
- **Who gets in:**
  - the allowlists decide who is a member and their team;
  - `dm_allowlist` / `design_managers` decide who is a DM;
  - adding a row by hand in the Table Editor works (a trigger syncs the profile team).

## Install
- **Pilot:** IT deploys through the Microsoft 365 admin center.
- **Mac sideload:** the manifest goes in `~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/wef`.
- **Windows installer:** writes the registry key `HKCU\…\16.0\WEF\Developer`. It wrote correctly on a tester PC, but the add-in **didn't show up**; unresolved. The shared-folder catalog is the documented fallback. Not suitable for a rollout; use M365 for that.

## Data
- Slide images and slide files are stored in a Supabase project under a personal account.
- **IT/legal approval for customer data is still open.**
- Orders are deleted 30 days after their last activity.
