# Technical context

## Code
- **Repo:** `github.com/Ridhoofrahman/Slide-preview-automation`, folder `slide-qa-marker/`, served by GitHub Pages (~1 min after a push).
- **Local clone:** `~/Slide-preview-automation`. Push as `ridhofrahman-lab` (collaborator).
- **Docs inside the repo:** `CLAUDE.md` (the detailed project guide), `docs/specs/*.md`, `docs/gen/` (EN/ID docs page).
- **Main files:**

| File | Role |
|---|---|
| `panel.html` | The add-in, one file; `APP_VERSION` bumps on every change (now 3.03) |
| `review-app.html` | The dashboard |
| `compare-original.js` | Compare engine, lazy-loaded |
| `slide-details.js` | Fonts and speaker notes |
| `positions.js` | Which sent slide holds an order position (`SlidePositions`), shared by panel and dashboard (v2.87) |
| `taskpane.html`, `review.html` | Loaders with cache-busting; don't edit |
| `manifest.xml` | v1.0.4.0 |
| `install/install-mac.sh`, `install/install-windows.ps1` | One-line installers |

- **Dev tools:** `npm run dev` (test server with mock PowerPoint and Supabase: `/panel?n=1&st=notsent&dm=1`, `/review`), `npm run check`, `npm run shot`. No real Office.js in the mocks.

## Supabase
**Tables:**
- `slide_shots`: one row per sent version, with position `slide_number`, `total_slides`, status `ready|approved|changes`, team;
- `shot_comments`, `project_status`;
- `slide_assignments`: distribution rows per **stage**; only the latest stage counts;
- `profiles` (team), `teams`, `team_members`;
- `design_managers`, `designer_allowlist`, `dm_allowlist`;
- `temp_dms`: Temporary DM windows (`sql/temp-dms.sql`);
- `slide_files`: one .pptx per sent slide, for compile;
- `deliveries`: final files on Google Drive, per order and stage;
- `compile_errors`: every compile or Drive upload error the add-in meets (v2.95, `sql/compile-errors.sql`; each user inserts own rows, DMs read);
- `login_handoffs`;
- `notification_queue`: Slack messages waiting to be sent.

**Storage:**
- bucket `slides` holds the slide images and voice notes;
- bucket `slide-files` holds one .pptx per sent slide (uploaded at Mark ready; used by compile).

**Rules (RLS):**
- Writes that matter are DM-only (`is_dm()`).
- `is_dm()` = a real DM (`is_real_dm()`) **or** an active Temporary DM (`is_temp_dm()`).
- `is_member()` limits access to people on the allowlists.

**Edge functions:**
- `login-handoff`: Slack sign-in through the system browser;
- `notify-slack`: the Slack notifier;
- `drive-upload`: final files to Google Drive; DMs and active Temporary DMs.

They are pasted by hand in the Supabase dashboard, with JWT verification off.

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
