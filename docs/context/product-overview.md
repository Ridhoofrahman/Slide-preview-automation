# Product overview

**Slideshot** is an internal 24Slides tool:
- **PowerPoint add-in (panel):** designers send finished slides for review.
- **Web dashboard:** Design Managers (DMs) distribute work, review each slide and compile the final deck.

## Problem it solves
- QA starts late (DMs review in the afternoon, and slides pile up at the end of the shift).
- Feedback is scattered across chat.
- The last designer merges the deck by hand.

## Users
- **Designer:** works in PowerPoint, sends slides, uploads new versions.
- **DM:** assigns orders, reviews, compiles, shares the final link with the PM. DMs can also be assigned slides.
- **Temporary DM** (built 1 Dec 2026): a designer of the team the DM picks for a time window. They review, approve, compile and assign. See `features/temporary-dm.md`.
- **Admin:** manages Supabase, the allowlists and the DM list.
- **Teams** come from the `teams` table. A tag team order involves more than one team.

## End-to-end flow
1. The DM assigns an order (Assign an order).
2. The designer opens the deck, types the Order ID, and sends slides one by one (Mark ready).
3. The DM reviews in the dashboard: comments, Approve / Request change.
4. The designer uploads new versions where needed.
5. All approved: the DM opens the customer's latest file, compiles the stage's approved slides into it from the add-in, and saves to Google Drive.
6. The DM copies the link for the PM.

## Status (22 Dec 2026)
- Panel **v3.19** (dashboard 1.10):
  - **Upcoming orders on today's Distribution**: one row per designer with "2 upcoming orders · next deadline Wed, 23 Dec" and "View 23 Dec →" (dashboard 1.10, 22 Dec 2026, pilot question by Indah; mock-tested);
  - **Slack notification settings** per DM (When a slide is done / When a designer is done + deadline reminder / Hourly summary / Off) and a new order card ⋯ menu (Copy final link with a per-deck menu; Compile removed) (dashboard 1.9, mock- and PGlite-tested; needs `sql/notification-settings.sql` and a `notify-slack` redeploy; 22 Dec 2026);
  - **multiple decks per order**: the DM adds decks in Assign order, designers pick their file's deck once, DMs compile and upload deck by deck into one Drive folder per deck; a stage is done when every deck is on Drive; single-deck orders unchanged (v3.14–3.19 / 1.8–1.8.6, mock-tested; needs `sql/order-decks.sql` and redeploys of `drive-upload` and `notify-slack`; 18 Dec 2026);
  - board and review page load every slide of the last 30 days, page by page: orders older than the newest 1000 slides showed "nothing sent yet" (Supabase returns at most 1000 rows per request); the daily clean-up decides only from a complete read; the add-in reads an order's slides page by page too (dashboard 1.7, v3.13, mock-tested with 2,500 slides; 17 Dec 2026);
  - deadline fields (Assign order, Temporary DM) use the Builder DS date + time picker (dashboard 1.4, mock-tested; 17 Dec 2026);
  - review page: fonts and speaker notes in a button + popover on the slide preview (every layout), instead of under the slide (dashboard 1.3, mock-tested; 16 Dec 2026);
  - review page in a narrow window (1200 px or less, DMs reviewing beside the customer's deck): the panel moves under the slide as one card, the slide fills the width (always whole), the comment box is pinned to the window bottom; All slides approved copy "n slides have been approved and are ready for you to compile" (dashboard 1.2, mock-tested; 16 Dec 2026);
  - slide positions follow the file as it changes: "Number slides from" is read again (slide count change, panel back in view, after a send; at most every 30 s), full deck vs working file is computed from the file, and a short line says when unsent slides' numbers changed (v3.12, Uda's test #111111, mock-tested; 16 Dec 2026);
  - lighter on the database after the 16 Dec 2026 overload (all testers blocked ~1.5 h; compute upgraded from NANO to Micro the same day): live updates filtered to the order (add-in) or team (dashboard), timers only as a fallback (2 min), exact order matching with indexes, the dashboard reloads only the changed order 3 s after a change (v3.11, mock-tested; needs `sql/load-reduction.sql` on live before the push; 16 Dec 2026);
  - the full deck never counts as a working file (a wrongly saved flag is cleared), and a file numbered from N keeps PowerPoint's numbers on the designer's slots, also over the designer's send from another file; the preview never reads "Slide null" (v3.10, pilot #355266, mock-tested; 16 Dec 2026);
  - every dropdown in the add-in and the dashboard opens the same Builder DS menu as the designer picker instead of the system list; long lists (teams) get a search field (`menu-select.js`; v3.08, mock-tested; 15 Dec 2026);
  - Assign an order: each designer row is treatment (FU / RD / RW) or feedback (0.25 / 0.5 / 1 / 4), switched per row; the same designer may have two rows (dashboard only; version bumped with it; v3.07, mock-tested; 15 Dec 2026);
  - a First Draft after a Sample Draft starts from the customer's deck: the add-in records the deck size when a Sample Draft is compiled and uploaded, and Add First Draft no longer refuses slides after the Sample Draft file's last slide (v3.06, mock-tested; 14 Dec 2026);
  - a revision compile always keeps every slide: a file compiled for an earlier stage with Only approved slides no longer passes that mode on, and its alternatives are no longer taken out (v3.05, pilot #354971, mock-tested; 14 Dec 2026);
  - Drive uploads (final file, PDF, previews, too-big slide files) go in 8 MB chunks, resume after a dropped connection, and show "Uploading 120 of 431 MB · 6 min left", plus a note over 200 MB (v3.04, pilot #354635, mock-tested; 9 Dec 2026);
  - every purple info banner has the purple border (`outline/soft/information`), also the new Order ID note and the working-file note (v3.03, 9 Dec 2026);
  - the header Order ID is read-only text; a pencil on hover / keyboard focus opens the order step again with Cancel and a note when slides were already sent to the old order; the panel only shows sends from the file's current order (pilot #354971; v3.02, 9 Dec 2026, mock-tested);
  - a slide with the same slide id as a teammate's sent slide stays on its own position (pilot #354635); slide files over 50 MB are recorded and copied to the order's Drive folder, skipped by compile and named on Confirm and Done with an Open slide file link for the DM to paste in, with a "Too big to compile" band and Open on Drive on the dashboard (v3.01, mock-tested; SQL and `drive-upload` live 9 Dec 2026);
  - Content check, fewer false positives: moved text (a heading split into its own shape) isn't reported, table marks that became icons are one **Marks in table** row with row · column labels, slide numbers are ignored (v3.00, 8 Dec 2026, pilot deck Manhattan Yard Management; engine run in Node on the real files, panel mock-tested);
  - "Compare original" is renamed **Content check**; a **Final content check** runs by itself after compiling a Sample Draft or First Draft (and when a compiled file is reopened) and lists the slides that differ from the customer's original; on a compiled file DMs get Content check on every compiled slide (v2.99, 8 Dec 2026, mock-tested);
  - Revision rounds: every stage has its own slides and versions; new slides map to their numbers (or the panel asks); revision compile adds new slides after the last slide and alternatives last, warns on another slide count, records the final file's slide count after the Drive upload (v2.98, 8 Dec 2026, mock-tested; dashboard stages and Add revision built the same day);
  - customer comments on compile work in decks whose slide ids are at PowerPoint's limit (the real cause of #354830; v2.97, confirmed by Danny in PowerPoint for Windows on 7 Dec 2026);
  - customer comments on compile: the slide file's own id now matches the id its comments name (guess for PowerPoint for Windows refusing it with InvalidArgument), plus a logged one-time probe when Windows still refuses (v2.96, pilot order #354830, mock-tested);
  - compile goes on when PowerPoint refuses a slide with customer comments (that slide goes in without them, the Done screen names it); a stopped compile says why under Try again; every compile or Drive upload error is logged in `compile_errors` (v2.95, pilot order #354830, mock-tested);
  - Drive form: Also save as PDF file / Google slides, each with its own link card (v2.94, mock-tested; `drive-upload` redeployed 9 Dec 2026);
  - upload progress bar at the bottom of the panel without its own light box, text and percentage 12px (v2.93);
  - simpler compile panel (Figma 1668:3501): warnings while checking with Continue anyway, stage + slides on every screen, "After compiling" at the bottom, no Stage field on the Drive form, confetti when everything is on Drive (v2.92, mock-tested);
  - customer comments on replaced slides move to the new slide on compile (v2.91, mock-tested; the approach was tested in PowerPoint for Mac with the Comments Lab, Windows not yet);
  - compile options: Keep all slides / Only approved slides on the Confirm screen (Sample Draft preselects Only approved), approved Sample Draft slides added to the First Draft, Replace again on an Only approved file (v2.90, mock-tested);
  - lighter dock: Compare original, Compile slides, file status and footer on `background/neutral/default` (white) with a `background/neutral/hover` hover; the open Compare original sits on `elevation/sunken` with white tables; feather and Check again hover on `background/accent/soft/brand` with an `icon/brand` icon (v2.89);
  - compile tells which file to open per stage (original for a First Draft, the file sent last for a revision) and warns when a revision is compiled in a file Slideshot never compiled or uploaded (v2.88, pilot order #354513);
  - one position = one slide across files: a revision sent from another file replaces the older sends on the dashboard, in counts and in compile; version numbers continue across files (v2.87, pilot order #354513);
  - compile counts a slide for a stage when it was sent after the stage was assigned (a late First Draft upload no longer hides the revision slides); a warning before uploading a revision the file isn't compiled for (v2.86, pilot order #354513);
  - a sent slide of mine that is no longer in the file frees its position; the slide now there takes it as the next version (v2.85, pilot order #354336);
  - Drive file name: up to 180 characters with its own message; a leading order number is removed (v2.84, pilot order #354336);
  - Compare original stays available after sending (Waiting for review, Change needed, Approved) (v2.83);
  - a designer can replace their own sent slide with a different slide; it is sent as the next version of that position (v2.82, pilot bug on order #354336);
  - Embedded fonts step removed from the Drive form (v2.81);
  - a deck whose saved order was deleted asks for the Order ID again, with a banner (v2.80);
  - Compare original available to DMs again (v2.79);
  - slide previews as JPG on Drive (v2.78, 2 Dec): live, the JPG link card shows the Preview Slides folder;
  - compile in the customer's file (v2.77, 2 Dec): tested in real PowerPoint by Uda and the pilot testers, works;
  - deleted-order banner (v2.80): checked in real PowerPoint;
  - hyperlink check v2.75, live since 1 Dec;
  - Temporary DM, 1–2 Dec; SQL and the `drive-upload` redeploy still to be confirmed on live.
- Designers can open the dashboard (Distribution, read-only).
- Everyone on the dashboard has an **Activity** panel (side nav): today's sent slides, approvals, change requests, comments and voice notes, one day per page (2 Dec 2026).
- **Beta pilot:**
  - teams Cosmic and Horme (including their DMs);
  - kickoff demo on 1 Dec 2026, then one week of use;
  - Slack channel **#p_slideshot-β1**; contact Ridho_UXUI;
  - all users on Windows;
  - IT deploys the add-in via the Microsoft 365 admin center (Integrated Apps).
- **Pilot deck:** https://claude.ai/artifact/DjQt4P3M8a8VXU2L6zC3P7
