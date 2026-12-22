# Pending: open decisions, backlog, known issues

## Waiting on Uda
- **Notification settings (dashboard 1.9, 22 Dec 2026):** `sql/notification-settings.sql` ran on live, `notify-slack` redeployed and the dashboard pushed (22 Dec 2026). No DM has a saved setting yet, so messages are unchanged until someone picks one. Tested with mocks and a local Postgres (PGlite) only: after go-live, try each setting with a real order.
- **Notification settings per order: on hold** (Uda, 22 Dec 2026; Figma 1884:30882: "Notifications" item with a nested menu in the order card ⋯ menu). Not built.
- **Load reduction (v3.11 / dashboard 1.1):** code pushed 16 Dec 2026 (with dashboard 1.3); `sql/load-reduction.sql` ran on live the same day, after the push (Part 3 as plain `CREATE INDEX` in one run, no invalid index; columns confirmed over REST). Query Performance report reset 16 Dec 2026 after the SQL (Advisors › Query Performance); still to do: check it after a few busy days; Index Advisor enabled. Confirm the 186 ms query (expected: the dashboard's `slide_shots` read of every column incl. `details`, now without `details`). After the push: one designer panel and one dashboard open, send / approve a slide and check both update live (realtime filters were only tested against the mock).
- **Realtime Broadcast (decide only if `postgres_changes` stays the top cost after v3.11):** the WAL polling runs as long as anyone subscribes, whatever the filters. Broadcast from database triggers (`realtime.broadcast_changes` into one topic per order / team) ends that polling. Trade-off: a trigger per table and private channels with RLS on `realtime.messages` (new SQL), each client switches over (old panels keep `postgres_changes` until reopened), and messages are not re-sent after a disconnect (the 2-minute catch-up stays).
- **Business rule: original-deck slides in a revision after an Only approved First Draft** (pilot #354971, 10 Dec 2026): after an Only approved First Draft, slides from the customer's original deck added in a revision: (A) add them after the last slide in slot order (today), or (B) place them by their original order, using the original positions saved in `slideshot.compiled.slots`. B needs design and work.
- **#354971 (v3.05):** Danny retries Revision 1 on #354971.
- **Chunked Drive upload (v3.04):** test a 400 MB+ upload on Windows first, then Mac (pulling the network cable mid-way should resume, not restart).
- **Too-big slide files (v3.01):** SQL ran and `drive-upload` redeployed (9 Dec 2026). Test with a real slide over 50 MB: the file lands in `<order>/Slides for compile/`, the DM opens it from the compile screen and the dashboard.
- **Big slide files:** compile inserting the Drive copy by itself (later; today the DM pastes it in).
- **Internal order switch in later stages (reminder, 8 Dec 2026):** today the switch shows only when an order is first assigned; later stages keep the setting and can't change it. Not needed so far. Revisit if a DM needs to fix a wrong setting (e.g. allow it in Adjust while the order is still in its first stage).
- **Revision rounds:** confirm with stakeholders (back after 11 Dec) that delivered alternatives become regular slides and new slides go after them.
- **Compile options (v2.90):** test in real PowerPoint: Only approved slides deletes the other slides; Replace again on that file; First Draft after a Sample Draft adds the unreassigned sample slides. Tested with mock data only.
- **Compile base file (v2.88):** check the stage-specific copy and the warning when Danny compiles Revision 1 in the right file (the warning may show if that file was compiled with the old starter flow).
- **Revision compile (v2.86) and one slide per position (v2.87):** retest with Danny (order #354513: the strip shows one card per revised slide; compile Revision 1 in the First Draft file, then upload Revision 1 again).
- **Drive file name messages (v2.84):** test in real PowerPoint (`drive-upload` with the 180-character limit redeployed by Uda, 2 Dec 2026).
- **Temporary DM go-live:**
  - confirm `sql/temp-dms.sql`, then `sql/temp-dm-notify.sql`, ran on live;
  - test with a real designer account.
- **Slide previews (v2.78):** live (the JPG link card shows the Preview Slides folder, 2 Dec). Still to check: a colleague can open the JPGs, Replace file replaces them.
- **Revision designer-side fixes:** send the prompt to Claude Code.
- **Hyperlink check (v2.75, live since 1 Dec):** test in real PowerPoint, Mac and Windows.
- **Figma design** for the compile options (Confirm screen) (3 Dec 2026).
- **FB treatment: designed 15 Dec 2026, built in v3.07, mock-tested.** Per row Original or Feedback (see `features/distribution.md`, FB per row). To do: try it on the live dashboard with a real order (First Draft after a Sample Draft, and a revision).
- **Bulk "Mark ready for review":** from slides selected in the thumbnails only, or also "send all my remaining slides"?

- **Compile panel v2.92 (mock-tested):** check it in real PowerPoint. Choice made while building, to confirm: Check again was removed from the check errors (as in Figma); after fixing, the DM goes back and clicks the bar.
- **Also save as (v2.94, mock-tested):** `drive-upload` redeployed 9 Dec 2026 (with v3.01). Test in real PowerPoint, Mac and Windows: the PDF export (`getFileAsync` PDF), a Google Slides copy, a file over 100 MB. To decide: should Replace file keep the Google Slides link (overwrite the copy instead of a new one)?

## To build (agreed)
- **Revision rounds: explicit stages** (Uda, 7–8 Dec 2026; Figma 1719:8845; see `design-decisions.md`). **Built 8 Dec 2026 (dashboard + panel v2.98), mock-tested only; live since commit 91d00cf (with v2.99), not yet tested in real PowerPoint.** Build order was: data and logic, review page, dialog, add-in. Includes the former "stage-aware positions" item (earlier-stage slides don't lock current-stage positions).
  - **Migration:** orders already running without explicit stages keep the v2.86 rule until they finish.
  - **To test in real PowerPoint (Mac and Windows):** a slide approved in First Draft and assigned again in Revision 1 can be sent; new slides beyond the base file map to the designer's new slots, and the "Is this slide 12?" question when the counts don't match; revision compile replaces the revised slides and adds the new ones after the last slide in slot order; the slide-count warning (Continue anyway); Replace again and Try again after a stop use the stored positions; customer comments still move on replaced slides; alternatives delivered in First Draft keep their position in Revision 1.
- **Working-file detection:**
  - ~~a file with at least as many slides as the highest assigned position is the full deck~~ **Done** (v3.10, pilot #355266);
  - make the purple note an explicit yes / no;
  - ~~clear a wrongly saved flag on load~~ **Done** (v3.10: on a full deck);
  - ~~add a way to re-enter the Order ID~~ **Done:** Go back on the "Order ID has already been used" banner (v2.72) and the pencil next to the Order ID (v3.02).
- **Temporary DM extras (not built):** self-approval label, Slack message when the window starts / summary when it ends. See `features/temporary-dm.md`.
- **Bulk Mark ready:** skipped slides are listed; partial failures can be retried.

- **Multiple decks per order** (built 18 Dec 2026, dashboard 1.8 + panel v3.14, mock-tested only):
  - **Before the push:** run `sql/order-decks.sql` on live (after `revision-stages.sql`, `notifications.sql`, `temp-dm-notify.sql`); redeploy `drive-upload` and `notify-slack` (paste `supabase/notify-slack-dashboard.ts`).
  - **To test in real PowerPoint (Mac and Windows):** assign an order with 3 decks; the same position in two decks; a designer in one deck (question skipped) and in two decks (question asked, choice survives closing the file); Mark ready per deck; compile and upload deck by deck (Drive folders `<order>/<stage>/<deck>/`); the wrong-deck warning; stage done only after the last deck; Add revision with a new slide in deck 2; a single-deck order unchanged.
  - **Open for Uda:** "Deck A/B/C" (Figma) vs "Deck N" (built); two decks with the same name would share a Drive folder (proposal: require unique names); the deck question has no Content check bar (Figma shows one).

## Known issues
- **Test #111111 (Uda):** numbering changed / slides deleted after entering the Order ID weren't picked up. Fixed in v3.12; tested in real PowerPoint by Uda, 16 Dec 2026: works.
- **16 Dec 2026: database overload (NANO compute), all testers blocked ~1.5 h** (white page / endless loading, ~11:00–12:30 WIB; Auth and table queries timed out while Edge Functions answered). Compute upgraded to Micro; load reduced in v3.11 (filtered realtime, polling only as a fallback, exact order matching, indexes, dashboard reloads one order).
- **#355266 (Adhistira):** full deck mapped unassigned slides onto the designer's slots; WIP numbered from 32 shifted by one. Fixed in v3.10. The designer's PowerPoint was too old to capture slides (Office update).
- **#354971 (Danny):** First Draft compiled as Only approved slides (9 slides); Revision 1 slides from the original deck (10–11, 16, 21, 23) entered as additional slides, added after slide 9. DM added the unworked slides by hand.
- **#354971 (Danny):** Revision 1 compile inherited Only approved slides from the First Draft and would have deleted the other slides. Caught before compiling; fixed in v3.05.
- **#354635 (Danny, Windows):** a 431 MB upload looked stuck at 0%; DM saved by hand. Chunked upload in v3.04.
- **#354971 (Anwar):** wrong Order ID; the old order's sends kept showing after switching. Fixed in v3.02; resolved by hand (Danny deleted the wrong sends).
- **#354635 (Ria):** a slide copied from a teammate's file took the teammate's position 20. Workaround: duplicate the slide. Fixed in v3.01.
- **#354635 (Bagus):** slide with a video was 56 MB, over the 50 MB limit. v3.01: the file goes to the order's Drive folder; the DM opens the link and pastes it in.
- **Pilot #354830 (Danny, Windows):** compile stopped at slide 4 with a customer comment. Cause: the customer's deck had slide ids at PowerPoint's limit (2147483646), so the comments named an impossible id. **Fixed in v2.97, confirmed by Danny on Windows (7 Dec 2026): slide 4 kept its comments.** Kept: the v2.95 fallback (insert without comments if PowerPoint still refuses), the stop reason line and the `compile_errors` log.
- **Pilot (#354513, Danny):** customer comments on replaced slides were lost on compile. Built in v2.91 (mock-tested; approach tested in PowerPoint for Mac). **Still to test:** a real compile on Mac and on **Windows** (no Windows device on 4 Dec; ask a pilot DM on Windows), and a big deck. See `features/compile-and-drive.md`, Customer comments.
- **Pilot (#354513):** revision sent from another file showed every revised slide twice. Fixed in v2.87. Confirmed by Danny on 3 Dec 2026 after reloading the dashboard (one card per position). His compile screen also showed Revision 1 with Ria's slides 2, 4, 6, 8, 10 (v2.86 works); he had opened the customer's original deck, not the First Draft, so the other 7 slides would have stayed undesigned.
- **Pilot (#354513):** Revision 1 upload equalled the First Draft. Cause: First Draft uploaded after the revision slides were sent, so none counted for Revision 1; Revision 1 was uploaded without a compile. Fixed in v2.86.
- **Note (found with #354513):** the compile always uses the order's current stage, so once a revision is assigned an earlier stage (e.g. a late First Draft) can't be compiled on its own. A pilot transition risk only; not fixed, because the standard flow compiles and uploads every stage through Slideshot before it goes to the customer (3 Dec 2026).
- **Pilot (#354336):** designer pasted a reworked deck over the original; slides lost their positions. Fixed in v2.85; tested by Uda in real PowerPoint on 2 Dec 2026 (order #456654: slides from another file pasted over 3 sent slides, sent as v2, dashboard shows one position with v1/v2 after a reload). Workaround used: a new order.
- **Parked:** "Assigned to you" missing on slide 8 (a designer assigned 8–10). Likely cause: a different file copy plus accepting the purple working-file note. Other designers are fine.
- **Windows sideload via the registry installer** doesn't show the add-in. Rollout goes through M365 (IT) anyway.
- **30-day retention** deletes the slide files of idle orders. Drive finals stay; a possible fallback source for compile.

## Open with others
- IT/legal approval for customer data in Supabase (a personal project).
- The docs page (`docs/slideshot-docs.html`) is current: add-in v2.76, updated 1 Dec 2026.

## Later ideas
- Dashboard for designers: workload, team, who's doing what.
- Inner Platform integration: send to customer, roles and teams via API, points.
- Temporary DM created from the Inner Platform shift schedule, or picked from other teams.
- Per-designer progress on order cards.
- Slack notifications v2.
- Deck compile for split orders: now covered by the new compile flow.
- **Not in Revision rounds (8 Dec 2026):**
  - deleting slides in a revision: never seen in practice;
  - picking alternatives: customers keep all of them;
  - reordering slides: no case yet;
  - slots created from the preview platform's comments: needs the platform's data;
  - Inner Platform integration (stages and assignments from the API): double entry is accepted for now.
- Move sends to the right order when a designer changes the Order ID (option A, ~2–3× the work: RPC, slide files, feedback, clashes). Only if wrong Order IDs keep happening.
- Partial compile: only the slides approved so far, with a warning naming the slides left out. Not needed yet (3 Dec 2026).
