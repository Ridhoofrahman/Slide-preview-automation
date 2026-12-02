# Pending: open decisions, backlog, known issues

## Waiting on Uda
- Deleted-order banner (v2.80): test in real PowerPoint.
- **Temporary DM go-live:**
  - confirm `sql/temp-dms.sql`, then `sql/temp-dm-notify.sql`, ran on live;
  - confirm `drive-upload` was redeployed;
  - test with a real designer account.
- **Compile in the customer's file (v2.77):** test in real PowerPoint, Mac and Windows (a First Draft and a revision; a customer deck with its own master).
- **Slide previews (v2.78):** redeploy `drive-upload` (new action `previews`), then test an upload: JPGs in `Preview Slides`, colleagues can open them, Replace file replaces them.
- **Revision designer-side fixes:** send the prompt to Claude Code.
- **Hyperlink check (v2.75, live since 1 Dec):** test in real PowerPoint, Mac and Windows.
- **Bulk "Mark ready for review":** from slides selected in the thumbnails only, or also "send all my remaining slides"?

## To build (agreed)
- **Stage-aware positions:** earlier-stage slides don't lock current-stage positions.
- **Working-file detection:**
  - a file with at least as many slides as the highest assigned position is the full deck;
  - make the purple note an explicit yes / no;
  - clear a wrongly saved flag on load;
  - add a way to re-enter the Order ID. **Partly done:** the "Order ID has already been used" banner has **Go back** (v2.72).
- **Temporary DM extras (not built):** self-approval label, Slack message when the window starts / summary when it ends. See `features/temporary-dm.md`.
- **Bulk Mark ready:** skipped slides are listed; partial failures can be retried.

## Known issues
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
