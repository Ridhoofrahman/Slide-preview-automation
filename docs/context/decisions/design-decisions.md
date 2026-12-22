# Design decisions (made)

## Principles
- **Background refreshes rely on filtered realtime** (Uda, 16 Dec 2026, after the database overload): live updates filtered to one order (add-in) or one team (dashboard); timers only as a fallback (every 2 min at most while live updates work). A live change reloads only what changed (the dashboard reads one order again, 3 s after the change).
- **No leading-wildcard searches** (`ilike '%…%'`): orders are matched exactly by `order_key`; every query that runs often has an index.
- Old and new add-in versions must work side by side (people reopen the panel at different times); database changes are safe to run while people use the app.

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
- Distribution shows upcoming orders on today's page, so DMs don't think a new order is missing (Indah, 22 Dec 2026).
- Slide positions follow the file as it changes: numbering and full deck vs working file are re-read; sent slides keep their positions (Uda, 16 Dec 2026, v3.12).
- Sent positions follow the designer: another designer's send never moves my slide, even with the same slide id (Uda, 9 Dec 2026, v3.01).
- Treatment points: Fix-up 1, Redesign 4, Redraw 8, Feedback (FB) 0.25 / 0.5 / 1 / 4 per slide (3 Dec 2026).
- The stage follows the Inner Platform: the follow-up of a Sample Draft is the First Draft (3 Dec 2026).
- Feedback is per slide (a treatment), not a stage (3 Dec 2026).
- FB per row (Uda, 15 Dec 2026; built v3.07): each designer row is Original (FU / RD / RW) or Feedback (0.25 / 0.5 / 1 / 4), switched per row by a chevron; rows that can switch always show the chevron and the grey background. First Draft after a Sample Draft starts Original; revisions start Feedback (new slides stay FU / RD / RW); Sample Draft and a First Draft without a Sample Draft have no switch. Switching clears the values of the type left, without asking. The same designer may have two rows; their points add up. No slide in two rows of a stage.
- Assignments map to order positions. Positions held by sent slides are locked; a sent slide may move with its next version. A designer may replace their own sent slide with another slide; it becomes the next version of that position. A designer's sent slide that is no longer in the file frees its position. Other designers' positions stay locked.
- One position = one slide across files: the newest send replaces the same designer's older sends and sends from earlier stages; versions continue across files (v2.87). When the DM moves a position to another designer mid-stage, the new assignee's send takes over and the earlier designer's stays as history. Two designers at one position within the current stage are otherwise still "sent twice". **With explicit stages (Revision rounds, below) positions are per stage**; this cross-stage rule stays for orders running under the v2.86 rule.
- A deck whose saved order was deleted (by a DM or by the 30-day retention) asks for the Order ID again, with a banner naming the old ID.
- A file's sends belong to its current order; the Order ID is changed only through the pencil and the order step; changing it never moves earlier sends (the DM deletes them) (Uda, 9 Dec 2026, v3.02).

- Order IDs are always written with "#" (#351265), also in titles ("Order #351265") (Uda, 7–8 Dec 2026).

## Revision rounds: explicit stages (Uda, 7–8 Dec 2026; Figma 1719:8845, Review page › section "Revision"; built 8 Dec 2026: dashboard + panel v2.98, mock-tested only)
Each stage (Sample Draft, First Draft, Revision 1, 2, …) is its own explicit stage on the order. This replaces the time-based stage membership of v2.86 for new orders. One logic for every stage: First Draft is not a special case.

**Background**
- Revisions are done in the same file: the First Draft file keeps being updated round after round. Customers comment per slide on 24Slides' preview platform and rarely send a file back.
- Customers never ask to delete slides, and they keep every alternative (a bonus). Neither needs a flow.

**Stages**
- A stage is **done once it's uploaded to Drive**. A done stage is read-only: no new versions, no slide deletion, no Approve / Cancel; the small "Approved by" banner in the side panel is hidden.
- Revisions keep the order ID (Inner Platform).

**Review page**
- Stage tag next to the order ID. The chevron and dropdown appear only when the order has an earlier stage; the dropdown lists only stages that exist and marks the one being viewed.
- One banner slot under the slide strip; at most one shows:
  1. viewing an earlier stage → purple "This order is in {current stage}." + "Go to {current stage}";
  2. viewing the current stage, already on Drive → green "{stage} is uploaded successfully." + "Add {next stage}" (opens the Add dialog);
  3. viewing the current stage, still running → no banner; "Approved by" shows in the side panel per slide.
- Current revision stage, slide strip: slides carried over from the previous stage are greyscale (saturation 0) at 50% opacity, not clickable, hover "Done in {previous stage}"; slides assigned in this stage and not sent yet are an empty "Not sent yet" slot; before any slide is sent the preview shows the empty-state animation.
- Earlier stage view: every slide as finished in that stage, read-only.

**Add and edit a revision** (the existing Assign form)
- "Add {next stage}" in the green banner opens it: title "Add Revision 1", button "Add revision"; Order number and Stage read-only. Available only after the previous stage is on Drive.
- Revision rows: Designer + "Slides to work" as Feedback 0.25 / 0.5 / 1 / 4 + note; "+ Designer" adds a row.
- "+ New slide" (was "+ New slide") opens a "New slide" box: Designer + FU / RD / RW + note, with a red × to remove it. New slide numbers start after the deck's last slide; error "New slides start at 11."
- Editing uses the existing "Adjust slide distribution" button: the dialog opens filled with the current setup. No separate edit button.
- "Remove Revision 1" shows only after the revision was added and before any slide is sent in it.
- Double entry with the Inner Platform is accepted for this phase.

**Positions**
- Positions are per stage: a send holds a position only within its own stage. A slide approved in an earlier stage and assigned again can be sent.
- Alternatives: once delivered, they become regular slides at their position in the file. **Provisional** (Uda confirms with stakeholders after 11 Dec 2026): keep the new-slide position easy to change.
- New slides are added after the deck's last slide.

**Add-in**
- New slides are mapped automatically: slides in the designer's file beyond the base file's slide count map, in order, to that designer's new slots. Ask only when the counts don't match ("Is this slide 12?").
- Compile: current stage only, always Keep all for revisions: (1) replace the stage's revised slides (slide count unchanged), (2) add the new slides after the last slide, in slot order. `slideshot.compiled` stores each slide's final position; Replace again uses it. Try again resumes from the last completed slide. For revisions the file's slide count must match Slideshot's record, else a warning with Continue anyway. Confirm screen: a "New · 11, 12" row.

**Migration**
- Orders already running without explicit stages keep the v2.86 rule until they finish.

**Settled with Uda on 8 Dec 2026 (Figma vs brief)**
- Banner while viewing an earlier stage: **purple** (brief), not green as in Figma.
- Done-stage banner copy: "{stage} is uploaded successfully." + "Add {next stage}" (the Revision 1 frame's "First Draft … Add revision 2" was a copy mistake).
- Dialog: Order number filled automatically, not editable (Stage read-only too).
- New slides: link **"+ New slide"**, box "New slide" with a red × to remove it and the info line "This deck has 10 slides. New slides should start at 11." (Figma 1732:13173, updated 8 Dec 2026).
- Order IDs always with "#"; the trash button on a done stage in Figma was a mock mistake; the extra revisions in the stage dropdown only show the look with more stages.
- **The review page redesign (1721:13086) is built together with this feature.**
- Version numbers restart per stage ("Version 1" in each stage; the version dropdown lists that stage's versions only).
- Deck size for an order without a recorded count: highest position + alternatives delivered; the DM can change it in the dialog.
- **First Draft after a Sample Draft** (Uda, 14 Dec 2026; bug: Sample Draft 1–3 compiled as Only approved slides, then Add First Draft with FU 4-10 said "Slide 4 isn't in the deck yet"): the First Draft starts from the **customer's deck**, never from the Sample Draft file. A Sample Draft compiled as Only approved slides records the open file's slide count before deleting (the original deck size); without that count (orders compiled before v3.06) the dialog uses highest position + delivered alternatives, editable, and a counted size never refuses slides to work on. First Draft positions 1–N of the original are replaced in place, never new slides; Sample slides not reassigned are still added ("From the Sample Draft").
- Sample Draft → First Draft also goes through "Add First Draft" (rows FU / RD / RW as today).
- Alternatives sent in a revision go at the very end, after the new slides (as before).
- Dialog copy from the brief: "Add Revision 1" / "Add revision".
- Replace file stays possible on the latest done stage until the next stage is added (the recorded slide count follows the new file); then that stage is locked. Drive already keeps one folder per stage.
- Review page: build only from the designs of 8 Dec 2026; the status tag with × is dropped (Cancel sits in the "Approved by" strip, shown while the stage runs).

**Not in this phase** (see Later ideas in `pending-decisions.md`): deleting slides, picking alternatives, reordering slides, slots from preview-platform comments, Inner Platform integration.

- **Link to Inner Platform** (Uda, 4 Dec 2026; pilot request by a designer): pasted by the DM in Assign order until there is an Inner Platform API; one per order; only shown on the order number in the Distribution table (↗, new tab). Figma 1681:17128.

## Multiple decks per order (Uda's spec, 18 Dec 2026; built dashboard 1.8 + panel v3.14, mock-tested only)
- An order can hold several decks; each has its own positions, starting at 1. Same order number, same stage for all decks.
- Single-deck orders look and behave exactly as before: no deck UI, no `deck_no` written (always 1).
- The DM splits the customer's files before assigning; no mapping from one source deck.
- A stage is done only when **every** deck has a delivery.
- Wrong-deck check compares slide counts and never blocks.
- Base slide count per stage **per deck** lives in `order_stages.base_count` (key now `order_key, stage, deck_no`), so the existing revision logic (`SlideStages.model`) runs once per deck unchanged. Chosen over a JSON map on one row: same code path for one or many decks, and the delivery trigger already writes per row.
- Slack says "Deck k of n" (never the deck name: names may carry customer content).
- Label: "Deck N" everywhere (Figma uses "Deck A/B/C" on the review page and Distribution; kept numbers to match the add-in and Slack. Uda to confirm).

- **Order card ⋯ menu** (22 Dec 2026, Figma 1884:30882): Copy final link (only when the latest stage is on Drive, a nested deck menu for 2+ decks), Assign order, Delete order. No Compile item. Label "Assign order" kept (Figma: "Assignment").

## Access
- Sign in with Slack.
- Auto-signup limited to @24slides.com, plus allowlists.

## Notifications
- Slack direct messages, batched 3 / 5 min; assignment changes go out at the next cron run (window 0, within a minute; Uda, 16 Dec 2026, was 1 min). No images, comment text or customer names.
- Never about your own action, except assignment changes: a DM who assigns slides to themselves gets "You assigned yourself slides … in #N. Open the deck in PowerPoint and type #N in Slideshot." (Uda, 16 Dec 2026; live in `notify_enqueue` since that day).

- **Notification settings** (Uda's spec, 22 Dec 2026; dashboard 1.9): per DM, for review messages only: When a slide is done (default = old behaviour), When a designer is done (+ reminder 2 h before the deadline), Hourly summary, Off. Stored per user (`notification_settings`); no row = When a slide is done, so the release changes nobody's messages. Per-order settings on hold.

## Content check
- Feature named Content check (as in the Inner Platform), 8 Dec 2026.
- Choose the original once per deck; it stays local.
- Check only when the bar is opened.
- Exact match, same position, side by side.
- No Ignore button.
- Categories + location in the titles.
- Hyperlinks count (missing / changed).
- Available before and after sending (all statuses), 2 Dec 2026.
- Final content check runs automatically after compile, Sample Draft and First Draft only, results in the panel only, never blocks upload (8 Dec 2026).
- On a compiled file, DMs and Temporary DMs get Content check on every compiled position (8 Dec 2026).
- Moved text isn't a difference; table marks grouped ("Marks in table", one difference, row · column labels); slide numbers ignored (pilot case Manhattan Yard Management, 8 Dec 2026; v3.00).

## Compile
- **One flow for every stage:** the DM opens the file to compile in and Slideshot replaces only the stage's approved slides: the customer's original for a First Draft, the file sent to the customer last (or sent back) for a revision (v2.88: copy per stage; a non-blocking warning when a revision is compiled in a file Slideshot never compiled or uploaded for the order).
- No starter download.
- Slide files over the 50 MB storage limit go to the order's Google Drive folder `Slides for compile`; the DM opens the link and pastes the slide in by hand; they don't block compiling. Automatic insertion comes later (Uda, 9 Dec 2026, v3.01).
- Revision compiles never delete slides; an Only approved mark only applies to Replace again in the same stage (Uda, 10 Dec 2026, v3.05; pilot #354971).
- Drive uploads go in 8 MB chunks and resume after a dropped connection (Uda, 9 Dec 2026, v3.04; pilot #354635).
- The Compile bar is DM-only and shows progress before every slide is approved.
- The confirm screen uses stage-neutral copy (`{stage}`, per-designer ranges).
- No **Embedded fonts** step in the Drive form (v2.81): the customer's file already carries its embedded fonts, also on Drive (Uda's test, 2 Dec 2026).
- Bar label **Compile slides**; button **Continue to upload** (Uda, 2 Dec 2026).
- Slide previews (Uda, 2 Dec 2026): every slide of the final file as JPG, in `<order>/<stage>/Preview Slides/`, named `<order>_Slide 01.jpg`, made automatically with Upload to Drive; re-uploading replaces them.
- Drive file names: up to 180 characters; a leading order number is removed.
- A slide counts for a stage when it was sent after the stage started: the earlier of when it was first assigned and the last Drive upload of an earlier stage (v2.86). A late upload of an earlier stage never changes which slides belong to the current stage. **Replaced for new orders by explicit stages** (Revision rounds, 7–8 Dec 2026); orders already running keep this rule until they finish.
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
- No stage picker: compile always uses the current stage (3 Dec 2026). Still true with explicit stages; revisions always compile as Keep all slides (8 Dec 2026).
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
- Slide details (fonts, speaker notes) moved from the review panel into a button + popover on the slide preview, every layout; button 24 × 24 (smaller than Figma's 32), 60% at rest, 100% on hover, focus or while open (Uda, 16 Dec 2026). A small tab on the slide's left edge was tried the same day and rejected: back to the button. No "Text under 10pt" warning or red font sizes in the popover.
- Deadline fields use the Builder DS Datepicker "Time picker" (calendar + 30-minute Time list) instead of the browser's picker (Uda, 17 Dec 2026). Its day colours are mapped to current tokens because the library variants still hold old raw colours.
- Review page stacks the panel under the slide below 1200 px, with the composer pinned to the window bottom, for side-by-side reviewing (16 Dec 2026).
- Every floating popover and menu uses **Shadow/m** (1 Dec 2026). Tooltips and the toast keep their own shadow.
- Purple info banners (rounded boxes on `background/accent/soft/information`) always have the 1px purple border `outline/soft/information` #BDA6EE, also where Figma draws none (Uda, 9 Dec 2026, panel v3.03). Not for the full-width review band (`.rv-sbanner.info`) or tags.
- **Every dropdown opens a Builder DS Menu**, never the system popup (Uda, 15 Dec 2026): `menu-select.js` in both apps. The field stays the select (look, label, value, validation unchanged); its menu has team/office groups as headers with dividers, hover and selected in brand Medium, disabled options grey, Shadow/m. Lists over 15 options (and the designer picker) get a search field on top. Opt out with `data-native`.
- New order-step notes follow the step's existing spacing (20px between blocks), not a tighter Figma frame (Uda, 9 Dec 2026).

## Pilot
- Teams Cosmic and Horme, one week from 1 Dec 2026.
- Channel #p_slideshot-β1.
