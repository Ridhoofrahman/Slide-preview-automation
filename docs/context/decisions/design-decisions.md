# Design decisions (made)

## Platform and workflow
- Builder DS and Geist for Slideshot UI.
- UI copy in English; Uda talks in Indonesian.
- The add-in stays light and never blocks sending.
- Code in Claude Code, design and decisions in this chat, hand-off by spec or prompt.
- Push as `ridhofrahman-lab` is fine.
- The Drive pilot uses Uda's @24slides.com account (Internal consent screen).

## Orders and distribution
- Order identity = order number. Revisions keep the same ID as their First Draft (Inner Platform).
- Distribution is per stage; only the latest stage counts.
- Treatment points: Fix-up 1, Redesign 4, Redraw 8, Feedback (FB) 0.25 / 0.5 / 1 / 4 per slide (3 Dec 2026).
- The stage follows the Inner Platform: the follow-up of a Sample Draft is the First Draft (3 Dec 2026).
- Feedback is per slide (a treatment), not a stage (3 Dec 2026).
- Assignments map to order positions. Positions held by sent slides are locked; a sent slide may move with its next version. A designer may replace their own sent slide with another slide; it becomes the next version of that position. A designer's sent slide that is no longer in the file frees its position. Other designers' positions stay locked.
- One position = one slide across files: the newest send replaces the same designer's older sends and sends from earlier stages; versions continue across files (v2.87). When the DM moves a position to another designer mid-stage, the new assignee's send takes over and the earlier designer's stays as history. Two designers at one position within the current stage are otherwise still "sent twice".
- A deck whose saved order was deleted (by a DM or by the 30-day retention) asks for the Order ID again, with a banner naming the old ID.

- **Link to Inner Platform** (Uda, 4 Dec 2026; pilot request by a designer): pasted by the DM in Assign order until there is an Inner Platform API; one per order; only shown on the order number in the Distribution table (↗, new tab). Figma 1681:17128.

## Access
- Sign in with Slack.
- Auto-signup limited to @24slides.com, plus allowlists.

## Notifications
- Slack direct messages, batched 3 / 5 / 1 min. No images, comment text or customer names.

## Compare with original
- Choose the original once per deck; it stays local.
- Check only when the bar is opened.
- Exact match, same position, side by side.
- No Ignore button.
- Categories + location in the titles.
- Hyperlinks count (missing / changed).
- Available before and after sending (all statuses), 2 Dec 2026.

## Compile
- **One flow for every stage:** the DM opens the file to compile in and Slideshot replaces only the stage's approved slides: the customer's original for a First Draft, the file sent to the customer last (or sent back) for a revision (v2.88: copy per stage; a non-blocking warning when a revision is compiled in a file Slideshot never compiled or uploaded for the order).
- No starter download.
- The Compile bar is DM-only and shows progress before every slide is approved.
- The confirm screen uses stage-neutral copy (`{stage}`, per-designer ranges).
- No **Embedded fonts** step in the Drive form (v2.81): the customer's file already carries its embedded fonts, also on Drive (Uda's test, 2 Dec 2026).
- Bar label **Compile slides**; button **Continue to upload** (Uda, 2 Dec 2026).
- Slide previews (Uda, 2 Dec 2026): every slide of the final file as JPG, in `<order>/<stage>/Preview Slides/`, named `<order>_Slide 01.jpg`, made automatically with Upload to Drive; re-uploading replaces them.
- Drive file names: up to 180 characters; a leading order number is removed.
- A slide counts for a stage when it was sent after the stage started: the earlier of when it was first assigned and the last Drive upload of an earlier stage (v2.86). A late upload of an earlier stage never changes which slides belong to the current stage.
- Uploading a Revision that the open file isn't compiled for shows a warning with Compile first / Upload anyway (v2.86).
- The compile is blocked when the open file has too few slides or a different slide size than the approved slides.
- DMs don't see the "Order ID has already been used" banner (they open the customer's file to compile). Compare original stays available to DMs (Uda, 2 Dec 2026, v2.79).
- No "work on a copy" banner.
- Compile options (3 Dec 2026, built in v2.90; Keep all slides listed first; "After compiling" above the button; button Replace n slides / Compile n slides; since 4 Dec 2026 one label **Compile slides** for both modes (Uda: two labels felt ambiguous; the radios and "After compiling" say what happens)):
  - two choices: **Keep all slides** (replace, nothing deleted) and **Only approved slides** (every other slide deleted);
  - defaults: Sample Draft → Only approved slides; First Draft and revisions → Keep all slides;
  - the choice is hidden when every slide of the file is assigned in the stage;
  - customer changes to sample slides go into the First Draft; approved sample slides not reassigned there are always added (row "From the Sample Draft · Slides 1, 3"), no checkbox;
  - Replace again on an Only approved slides file uses the stored positions.
- Standard flow (3 Dec 2026): every stage is compiled and uploaded through Slideshot before it goes to the customer.
- No stage picker: compile always uses the current stage (3 Dec 2026).
- Customer comments on compile (Uda, 4 Dec 2026; pilot #354513, Danny):
  - customer comments must be in the final file the client receives (the file uploaded to Drive);
  - the final file keeps only the comments of the file the DM compiles in (the customer's file / the file sent last); comments inside the designers' slide files are never carried over;
  - DMs don't leave notes as PowerPoint comments (review notes live in Slideshot), so comments in a compiled file are the customer's;
  - slides deleted by **Only approved slides** lose their comments (expected);
  - how (4 Dec 2026, after the Mac spike): comments travel inside the inserted slide (approach B), not added to the uploaded copy (C: rebuilding a 245 MB file at upload was too slow and heavy); built in v2.91 without a new design (one line under "After compiling", yellow steps for failures);
  - when PowerPoint refuses the slide with its comments (an error, not just another id), the plain designer slide goes in and the compile goes on; Done names the slides that lost their comments (Uda, 7 Dec 2026, v2.95; pilot #354830 on Windows).
- A stopped compile shows the reason as one red line under Try again, e.g. "Slide 4: PowerPoint couldn't add the slide (GeneralException)." The Drive upload error says the reason too (Uda, 7 Dec 2026, v2.95).
- Every compile or Drive upload error is saved in Supabase (`compile_errors`), so errors on devices we can't test on can be read; logging never blocks the compile (Uda, 7 Dec 2026, v2.95).
- All slides approved (Uda, 2 Dec 2026): the review header shows a full green ring, no Compile button; a closable green banner with What's next? steps (confetti removed 4 Dec 2026: it moved to the Drive upload in the add-in) sits at the bottom of the review panel.
- Compile panel simplified (4 Dec 2026, Figma 1668:3501, designed by Uda; built in v2.92): no step timeline; the stage name and the designers' slides head each screen; the wrong-file and unread-comments warnings show while checking with Continue anyway (not on the Confirm screen); "After compiling" at the bottom; the Confirm screen stays (locked) while compiling; no "+n alternative slides" line (5a says it); no Stage field on the Drive form (Slideshot picks the stage); "Deck is ready to share!"; confetti once the file and the JPGs are uploaded (Uda's request).
- Also save as PDF and Google Slides (4 Dec 2026, Figma 1677:16997 / 1677:17048, designed by Uda; built in v2.94): optional, off by default, remembered per computer. The PDF is exported by PowerPoint and sits next to the .pptx (same name = replaced, same link). Google Slides is a Drive copy of the uploaded .pptx, so nothing is uploaded twice; Google only converts files up to 100 MB, so the option is disabled with the file size for bigger files. Replacing makes a new Google Slides copy (the old one goes to the trash, so its link changes). Each output has its own link card; confetti once every chosen output is on Drive. The upload bar sits above the footer.

## Temporary DM
- A designer of the DM's own team, time-boxed (From / Until), auto-expiring, revocable by a real DM of that team.
- **Can assign and adjust orders** (1 Dec 2026: when the DM is out, the temporary DM assigns). Can't delete orders or slides, and can't name or revoke temporary DMs.
- Gets Slack messages about the team's sent and revised slides.
- Self-approval is allowed. The label for it is not built yet.
- Named **Temporary DM** in the product.
- Times are written with a colon: "Today, 17:00-21:00".

## Activity
- The design covers the panel only; the page behind it in Figma just shows where the panel sits.
- Event hover (updated 2 Dec 2026): white background, Shadow/xs, and a gradient border in the type colour from the top-left corner (changes requested: `#FFB800`); no underline.
- Comment bubble radius 12 in every state.
- The Activity nav icon uses Builder DS icon colours, like the other nav buttons.
- Everyone on the dashboard sees Activity: DMs, temporary DMs and designers.
- The panel closes by clicking the Activity button again or clicking outside it.
- One day per page with a date row in the header (chevrons, calendar, "Today, 2 Dec 2026"), instead of day headers (Figma 1440:66675).
- No read / unread state.
- Designers see events but can't click them (no review page for designers); DMs and temporary DMs open the slide.
- Only on Distribution and Assigned orders.
- Opens on today; 20 events at a time with Show more.
- Live updates while open; always starts closed.
- Built 2 Dec 2026 (dashboard).

## Visual
- Every floating popover and menu uses **Shadow/m** (1 Dec 2026). Tooltips and the toast keep their own shadow.

## Pilot
- Teams Cosmic and Horme, one week from 1 Dec 2026.
- Channel #p_slideshot-β1.
