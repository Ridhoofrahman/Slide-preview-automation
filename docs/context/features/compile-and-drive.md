# Compile and Google Drive

## Panel layout (v2.92, 4 Dec 2026; Figma 1668:3501, designed by Uda)
Simpler compile screens; mock-tested only (captures in `shots/compile-v292/`). Replaces the step timeline of v2.55/v2.77 in the stage flow (the old starter flow keeps it).
- **Checking:** one loading line that alternates "Checking the slides…" and "Checking customer comments…" (comments are read during the checks, no separate "Reading customer comments" screen). Errors are one red line each with the solid triangle icon (warnings: the yellow solid triangle); "Not ready yet" lists each missing slide under it with an arrow (Figma 1644:3501). The Drive upload error is shown the same way (Figma 1664:3501). Errors are without Check again (back arrow + the bar re-checks; "Couldn't load this order" keeps Check again).
- **Warnings that let the DM go on** show at the end of the checks, not on the Confirm screen (decided 4 Dec 2026): "This file doesn't look like the one you sent the customer last." (+ which file to open) and "Couldn't read the customer comments in this file.", each with **Continue anyway**. No reminder on the Confirm screen afterwards.
- **Confirm:** stage name as the title ("First Draft"), designer rows (+ "From the Sample Draft"), no "+1 alternative slide at the end" line (5a already says it), dashed divider, "Which slides should be in this file?" (Keep all: "Approved slides will replace the old ones. Other slides will be kept."), **Compile slides**. "After compiling this file will contain N slides:" sits at the bottom of the panel, with icon lines: "6 approved + 1 alternative + 6 unchanged" / "9 other slides are deleted", and "Customer comments on slides 2 and 12". No breakdown line when it would only repeat the total.
- **Compiling:** the Confirm screen stays, choice locked, button "Compiling" (disabled, loader); no per-slide progress text. **Stopped:** same screen, Try again (continue from slide N); the error text isn't shown (as designed; the console has it).
- **Done:** stage + rows, "Completed…" step (+ comments-lost warning), **Final content check** step (Sample Draft / First Draft, v2.99), **Continue to upload**. **Compiled before (C8):** stage + rows, "This file was compiled for … on …", **Final content check** step (v2.99), **Continue to upload** / **Replace**.
- **Drive:** "Prepare for Google Drive" (Google Drive mark), "Give the file a name", no Stage field (the stage is still chosen the same way, hidden), "Uploading" button + bar "Uploading file 3.0 MB"; done "Deck is ready to share!" with "<file> is on Google Drive. Anyone at 24Slides with the link can open it."; bar "Uploading previews N MB". **Confetti** (canvas-confetti, bottom-right corner) once the file and every JPG are uploaded; none under reduced motion.
- **Upload bar** (v2.93, Uda 4 Dec 2026): the bottom progress bar has the panel background (`#EEF2F8`, no separate box); its text and percentage are 12/16 in every upload state (file, previews).
- The Revision-not-compiled warning on the Drive form (Compile first / Upload anyway, v2.86) isn't in the new design but stays in the code as a safety net.

## Also save as (v2.94, 4 Dec 2026; Figma 1677:16997 / 1677:17048, designed by Uda)
- Drive form: "Also save as" with **PDF file** and **Google slides** checkboxes (off by default, remembered on this computer). Google slides is disabled with "Only for files up to 100MB. This file is 245MB" when the open file is bigger (size read once in the background).
- After the .pptx: Google Slides (Drive copies the uploaded .pptx and converts it: `<order>_<name>_<stage>`, same folder, shared with 24Slides; Replace makes a new copy and trashes the old one, new link), then the PDF (PowerPoint exports it; `<order>_<name>_<stage>.pdf` next to the .pptx, same name = replaced), then the JPGs. One progress bar, above the footer: "Making the Google Slides…", "Making the PDF…", "Uploading PDF 1.6 MB".
- Done screen: File link, Google Slides link, PDF link, JPG link cards; each with a spinner, Copy link, or the error and Try again. A file over 100 MB with Google slides chosen shows "Not made: Google Slides takes files up to 100MB…". Confetti when every chosen output is on Drive.
- Needs `drive-upload` redeployed. Mock: `/panel?stage=ready&dm=1&drive=big|pdffail|gsfail`. Not tested in real PowerPoint yet.

## Today (v2.77, built 2 Dec 2026; Figma 1385:59954)
One flow for every stage. **Tested in real PowerPoint** by Uda and the pilot testers (2 Dec 2026): works.
1. The DM opens the file to compile in (compile replaces slides in the open file): the **customer's original file** for a First Draft (or Sample Draft); for a revision, **the file sent to the customer last** (or the one they sent back). Home → Slideshot, "Which order is this?" the first time.
   - v2.88 (pilot order #354513): the old wording "the customer's latest file" was read as the original deck, so a Revision 1 compile would have kept 7 undesigned slides. The copy is now per stage (dashboard What's next? and compile hint, panel error messages), and compiling a revision in a file Slideshot never compiled or uploaded for this order (no `slideshot.compiled` / `slideshot.delivery` with a link) shows a yellow warning step: "This file doesn't look like the one you sent the customer last." It doesn't block: a file the customer sent back may have lost the mark.
2. **Compile bar** above the footer, DMs and active Temporary DMs only (designers never see it):
   - "Loading slides…", then "9/12 slides approved" (current-stage positions + their alternatives), then **Ready to compile** (green arrow), or **Compiled** once this file was compiled for the current stage;
   - refreshes every 30 s while the panel is open.
3. Click → compile view (the bar moves to the top with a chevron that goes back to the slides). Title "Compile {stage}".
4. **Checks** before the button appears:
   - every current-stage position has a slide sent in this stage (sent after the stage started: the earlier of when it was first assigned and the order's last Drive upload of an earlier stage; an order with no earlier stage = every slide counts; v2.86), approved, with its slide file at the approved version; no position sent twice. Problems are listed per slide with the designer's name + Check again;
   - the file has enough slides: highest assigned position ≤ the file's last slide number ("Number slides from" counted);
   - same slide size as the approved slides (the open file's export vs one slide file); otherwise blocked: PowerPoint would resize them.
5. **Confirm:** "Slides on this file will be replaced with the approved slides" + "The other N slides stay as they are." (hidden at 0); "Approved slides": one row per designer (Name_Team, ranges + alternative labels, e.g. "5, 12, 5a"); "+k alternative slides at the end"; button **Compile slides** (v2.91; was Replace n slides).
6. **Replace:** for each position N, insert the approved slide file after slide N (KeepSourceFormatting), check the slide count grew by one, delete the old slide N. Alternatives are added after the last slide. Progress "Replacing slide 3 of 6", "Adding alternative slide 1 of 1". A failure stops with "Try again (continue from slide N)".
7. **Done:** "Completed. The slides have been updated with the approved versions.", then the **Final content check** step (Sample Draft and First Draft only, v2.99: compares the compiled slides with the customer's original by itself; see `compare-with-original.md`) → **Continue to upload** (the Drive form, stage preselected). The file stores `slideshot.compiled` = {order, stage, at, alts}. Since v2.99 it also stores `checks` = [{n, id}] (each replaced position's new slide). Reopening shows "Compiled"; the compile view then says "This file was compiled for {stage} on …", runs the Final content check again (Sample Draft / First Draft), with Continue to upload / **Replace again** (which first removes the alternatives it added last time).
   - Uploading a **Revision** stage that this file isn't compiled for shows a warning instead of the buttons: "This file isn't compiled for {stage} yet. Compile it first, or upload anyway." with **Compile first** / **Upload anyway** (v2.86). First Draft and Sample Draft don't warn.
   - File name: up to 180 characters, no \ / : * ? " < > | (each rule has its own message). A leading order number is removed, since Slideshot adds it (v2.84).
8. **Dashboard:** no starter download. "Compile order" (card menu) shows a hint per stage: "Open the customer's original file in PowerPoint…" (First Draft) or "Open the file you sent the customer last (or the one they sent back) in PowerPoint…" (revisions), v2.88. The review header has no Compile button since 2 Dec 2026: the "All slides approved" banner's What's next? lists the steps.
9. Old starter files ("Compile Order #N" slide) still compile the old way, for files downloaded before v2.77.

Also in v2.77: on the customer's file, DMs don't see the "Order ID has already been used" banner (the slide ids differ by design). Compare original was hidden for DMs in v2.77 and is back in v2.79 (Uda, 2 Dec 2026): same rules as for designers (own or alternative slides, before sending).

The Drive path is `<order>/<stage>/<order>_<n>_<stage>.pptx`; saving the same stage again replaces the file.

**Embedded fonts (removed from the Drive form in v2.81):** compiling in the customer's file keeps the fonts that file embeds, also in the file uploaded to Drive. Uda checked it on 2 Dec 2026 with an Anova deck on a device without Anova: right in the open file and in the file downloaded from Drive, uploaded without the Embedded fonts step. The code (`readEmbeddedFonts`, `addFonts`) stays behind `EMBED_FONTS = false` until the old starter flow is removed. Fonts a designer uses that the customer's file doesn't embed are still not embedded.

**Slide previews (v2.78, tester request 2 Dec 2026, agreed with Uda):** right after the final file is uploaded, every slide of the file becomes a JPG (1920 px wide) in `<order>/<stage>/Preview Slides/`, named `<order>_Slide 01.jpg` (numbers as PowerPoint shows them). Automatic with Upload to Drive and Replace file; same names are replaced, JPGs of slides that are gone go to the trash; the folder is shared with everyone at 24Slides. The done screen (Figma 1434:62940) shows two cards: **File link** (Copy link, Replace file) and **JPG link** (the Preview Slides folder, Copy link), or the error with Try again; the final file stays uploaded either way. Tested with mock data only.

**Stage membership (v2.86, pilot order #354513):** a slide belongs to a stage when it was sent after that stage was assigned; a late Drive upload of an earlier stage doesn't change that. Cause found: Revision 1 was assigned 01:48 UTC and the revised slides were sent 02:15-03:47, but the First Draft was only uploaded to Drive at 04:45, so the old rule (after the last earlier upload) dropped every revised slide; Revision 1 was then uploaded at 04:46 without a compile and equalled the First Draft. Adjusting a stage's distribution keeps its rows' `created_at`, so the stage start doesn't move. The compile download cache is keyed by path + version.

**Pilot problem this replaces:** a revision compile contained only the revised slides, customer edits on other slides were lost, and the button stayed enabled for an incomplete deck.

**Open:**
- Slide previews are live (2 Dec 2026): after a real upload the JPG link card shows the Preview Slides folder. Still to check: a colleague can open the JPGs, Replace file replaces them.
- Real PowerPoint test: replace in a customer deck with other masters (theme names), section headers, Mac and Windows.
- Customer comments on compile (v2.91): real PowerPoint test (Mac and Windows), incl. a big deck; see **Customer comments** below.

## Customer comments (built in v2.91, 4 Dec 2026; spike the same day)
**Built (v2.91, mock-tested only):** before the Confirm screen the panel reads the comments of the slides it will replace (during the checks since v2.92; "Reading customer comments…" before), only the zip parts that hold them (`openFileRange`: `getFileAsync` slices + the range reader of `compare-original.js`; 245 MB deck: 4 of 62 slices in an offline test). "After compiling" adds "Customer comments on slides 2 and 12 stay on the new slides." `replaceSlide` puts them into the designer's slide file (`slide-comments.js`: new random creationId, sldId = highest + 1, a comment that falls back to the slide is marked where its shape was), inserts, and checks the new slide id; a miss is taken out and tried again, a second miss inserts without comments and the Done screen says "Customer comments on slide N couldn't be kept." A read failure shows a yellow step on Confirm ("Couldn't read the customer comments in this file.") and compiles without comments. Mocks: `/panel?stage=ready&dm=1&cmt=1|fail|lost|throw|throwall`.

**Fallback on an insert error (v2.95, Uda 7 Dec 2026; pilot #354830, Danny on Windows):** compile stopped at slide 4 (a slide with a customer comment) and Try again failed the same way. Likely cause: on Windows the insert of the comment-injected file *throws* instead of landing with another id, and that error wasn't caught, so the "insert without comments" fallback never ran. Now, when the insert with comments throws (either attempt) or the file can't be prepared, `replaceSlide` logs it, deletes any slide the failed insert left behind (ids not in the deck before), and inserts the plain designer slide (`kept: false`); the compile goes on and Done shows "Customer comments on slide N couldn't be kept." Mocks: `cmt=throw` (the insert with comments throws after half-adding the slide: compile finishes, slides 2 and 12 without comments), `cmt=throwall` (the plain insert throws too: compile stops with the reason line and a log row). Captures: `shots/compile-errors-v295/`. The Windows cause itself is still unknown: read `compile_errors`.

**First log row (7 Dec 2026, Danny, PowerPoint for Windows 16.0.20625.20142):** slide 4, modern comment, `insert_with_comments` → `InvalidArgument` at `Presentation.insertSlidesFromBase64`. The fallback worked (First Draft 1–16 compiled, slide 4 without its comment; Danny moved the design into the original slide by hand to keep the customer's comment). Danny's manual way (keep the original slide, paste the design into it) can't be done from the add-in: Office.js can't copy shapes, background or layout between slides; the XML route (designer slide + the old comments) is the same result.

**Fix + probe (v2.96, mock-tested; Windows to test):** guess: the comments named the slide id the slide gets after the insert (highest + 1), but inside the one-slide file the slide still had its own id, so the file's comments pointed at a slide it didn't have; Mac accepts that, Windows may not. `cmtPrepare` now also sets the file's own `sldId` to that id (`SlideComments.setSlideId`). If Windows still refuses, once per compile `cmtProbe` inserts and deletes two test files and logs each (`probe_rezip` = the designer file only re-zipped by JSZip; `probe_ids` = also stripped + new creationId + new sldId, no comments; `result` ok / refused), then the fallback runs as before. Mock: `cmt=throw` (probes ok), `cmt=throwall` (`probe_ids` refused, compile stops).

**Cause found (v2.97, 7 Dec 2026):** v2.96 log: `probe_rezip` ok, `probe_ids` ok, insert with comments still `InvalidArgument`. The customer's file (Forrest Readout, read locally, only the comment parts) has slide ids at PowerPoint's limit: 2147483643, 2147483645, 2147483646 (the largest allowed is 2147483647). Replacing slide 1 took 2147483647; from then on "highest + 1" was 2147483648, an id that can't exist, so the comments of slide 4 named an impossible slide and PowerPoint refused the file. `probe_ids` passed because `setSlideId` refuses ids past the limit. Not a Windows problem: any file with ids at the limit. Fix: `cmtExpect` stays within the limit: past it, the lowest free id (≥ 256); if PowerPoint gives another id, the second try asks for the one it just gave (free again after the delete). A slide kept that way logs `comments_low_id` ok, so the log shows which ids PowerPoint accepts. Mock: `/panel?stage=ready&dm=1&cmt=1&bigids=1|skip` (deck ids 2147483635-2147483646; `skip` = PowerPoint gives another free id, the second try matches). **Works in real PowerPoint for Windows** (Danny, #354830, 7 Dec 2026: compiled from the customer's original, slide 4 kept its customer comments).

**Stop reason (v2.95):** a stopped compile shows one red line under Try again (`#cpReason`, 12/16 `text/color/danger`, `errReason`): where + what + the Office error code, e.g. "Slide 4: PowerPoint couldn't add the slide (GeneralException)." Our own errors show their message ("This file has fewer slides than First Draft needs."). The Drive upload error `#dvFail` keeps its Figma layout and says what failed the same way (`dvReason`, Office code when there is one). Not in Figma.

**Error log (v2.95):** every compile or Drive upload error goes to table `compile_errors` (`sql/compile-errors.sql`): `user_id`, `kind` compile/drive, `order_key`, `stage`, `slide` ("4" / "1a"), `step` (insert, insert_with_comments, comments_prepare, comments_slide_id, cleanup, delete, download, append, trim, targets, alts, drive_read, drive_start, drive_upload, drive_finish, drive_pdf, drive_gs, drive_previews), `result` (stopped / continued = a fallback was tried), `attempt`, `mode`, `had_comments`, `comment_kind` (modern / legacy / both), `error_name`, `error_code`, `error_message`, `error_detail` (Office `debugInfo` JSON), `app_version`, `office_platform`, `office_version`. RLS: a user inserts own rows; DMs read; members only. `logError` is fire and forget: a failed insert (e.g. the table isn't there yet) is only a console warning. A read query is at the end of the SQL file.

**Spike:**
Pilot #354513 (Danny): compile deletes the old slide and its customer comments. Office.js has no comments API, so the fix works on the .pptx XML. Spike with the **Comments Lab** add-in (`slide-qa-marker/lab/comments/`, engine `comments-xml.js`), tested by Uda in PowerPoint for Mac 16.115. **Windows not tested yet.**
- An exported slide (`exportAsBase64`, the designer's slide file) **never carries comments**.
- Office.js slide ids are `sldId#creationId` of the file, so comments can be found by slide id.
- **Approach B works** (chosen): before replacing position N, read the old slide's comments from the open file (`getFileAsync` + JSZip); put them in the designer's one-slide file; insert. PowerPoint keeps them: replies, resolved, likes (reactions), authors, dates; after Save and reopen; no repair.
  - Each modern comment names its slide (`pc:sldMk sldId + cId`) and PowerPoint shows the comment on the slide it names. With the old ids it showed on the wrong slide. Fix (v0.2, works): give the designer slide a new random `p14:creationId` and write `sldId` = the deck's highest + 1; PowerPoint gave exactly that id every time. After inserting, compare the new Office.js id with the expected one; if different, delete and insert again.
  - A comment on text or a shape that isn't on the new slide becomes a slide comment (marker top left when it had no position; to build: put it where the old shape was).
- **Approach C** (add the comments to the uploaded copy) also works on a small deck, but rebuilds the whole zip at upload: 245 MB / 152 slides took 22.8 s to read + 21.5 s to zip, then PowerPoint couldn't open the 215 MB copy in the lab. Not chosen.
- Cost of B: reading the whole open file took 22 s for 245 MB, so v2.91 reads only the zip directory and the slices that hold comment parts.

## Compile options (built in v2.90, 3 Dec 2026; Figma 1503:68551; mockup https://claude.ai/artifact/Vn9QM44MC7rtqSAUYwajRV)
Decided with Uda on 3 Dec 2026. **Tested with mock data only**; needs a real PowerPoint test (deleting slides, Replace again on an Only approved file).
- **Confirm screen layout** (v2.90): title "Compile {stage}", "Approved slides" (one row per designer + "From the Sample Draft"), dashed divider, the choice, "After compiling:" right above the button. The step timeline stays for checking, replacing and done.
- **Two choices on the Confirm screen**, under "Which slides should be in this file?" (Keep all slides on top, fixed order):
  - **Keep all slides:** "Approved slides replace the old ones. Nothing is deleted." Button **Compile slides** (v2.91, one label for both modes; was Replace n slides).
  - **Only approved slides:** "Every other slide is deleted from this file." Button **Compile slides** (v2.91; was Compile n slides). Done: "Completed. This file now has only the approved slides."
- **Preselected by stage:** Sample Draft → Only approved slides; First Draft and revisions → Keep all slides.
- **The choice is hidden** when every slide of the file is assigned in the stage: both choices give the same result.
- **"After compiling" line** follows the choice, for example:
  - "12 slides: 4 approved, 2 from the Sample Draft, 6 unchanged";
  - "3 slides. The other 9 are deleted.";
  - "13 slides: 6 approved, 1 alternative, 6 unchanged".
- **Slide count line** ("Same slide count as the designers' files (40)"): not built; not in the Figma design.
- **Sample Draft → First Draft:**
  - Customer changes to sample slides are done in the First Draft (same order ID, as in the Inner Platform).
  - A reassigned sample slide uses its First Draft version.
  - Approved Sample Draft slides that aren't reassigned in the First Draft are **always added**. On the Confirm screen they show as their own row in the slide list: "From the Sample Draft · Slides 1, 3". There is no checkbox: the Confirm screen has only the two choices.
- **Example:** the customer has 5 slides; Sample Draft = slides 1–2. The next round is the First Draft with slides 1–2 as feedback (FB) and 3–5 as first draft. Compiling in the original file replaces 1–5; no "From the Sample Draft" row, since both sample slides were reassigned.
- **`slideshot.compiled`** also stores the mode and, for Only approved slides, the position of each slide in the file (e.g. slides 1, 2, 3 = positions 5, 12, 20).
  - **Replace again** then works on the same file.
  - When a needed position has no slide in the file, stop with one plain sentence plus "Open the customer's file and compile again." (v2.91, Uda 4 Dec 2026): a slide added to the stage since that compile → "Slide 3 was added after this file was compiled."; a slide deleted from the file → "Slide 2 is no longer in this file."; compiled for another stage → "This file only has the {stage} slides." (v2.90 said "The slides assigned for {stage} changed since this file was compiled." for both of the first two.)
- **Mocks:** `/panel?stage=sample|fdsample|full|onlyagain|onlychanged|onlygone|onlystage&dm=1`.

## Revision rounds: explicit stages (decided 7–8 Dec 2026; built in panel v2.98 on 8 Dec 2026, mock-tested only; see `decisions/design-decisions.md`)
Revisions are done in the same file: the First Draft file is updated round after round, so the DM compiles each revision in the file uploaded for the previous stage.
- **Which slides:** the current stage only. A slide belongs to the stage it was sent in (stored on the send, not inferred from times). Orders already running without explicit stages keep the v2.86 rule below until they finish.
- **Revisions always compile as Keep all slides** (no choice shown).
- **Order of work:**
  1. replace the stage's revised slides at their positions (the slide count doesn't change);
  2. add the stage's new slides after the last slide, in slot order (11, 12, …);
  3. add the alternatives sent in this stage at the very end (as before).
- **Alternatives:** once a stage is delivered, the alternatives added at the end become regular slides at their position in the file (e.g. 1a delivered as slide 11 is slide 11 in Revision 1). New slides of the next stage start after them. **Provisional** until Uda confirms with stakeholders (after 11 Dec 2026): keep this rule in one place so it's easy to change.
- **`slideshot.compiled`** stores each slide's final position (slots); Replace again uses them. **Try again** resumes from the last completed slide.
- **Slide-count check (revisions):** the open file's slide count must match what Slideshot recorded for the previous stage's delivery; otherwise a yellow warning with **Continue anyway**.
- **Confirm screen:** the designer rows plus a "New · 11, 12" row.
- **Designer side:** positions are per stage (a slide approved in an earlier stage and assigned again can be sent); new slides map automatically (slides beyond the base file's count → the designer's new slots, in order; ask "Is this slide 12?" only when the counts don't match).
- Not in this phase: deleting slides, picking alternatives, reordering.
- **Built (v2.98):**
  - `stagePlan` reads `order_stages`; when the current stage has a row (explicit order) it builds `SlideStages.model` and counts a send for the stage `stageOf` gives (latest = newest `created_at`, since versions restart); the saved slide file must be the approved send (`slide_files.shot_id`). Without a row the v2.86 time rule stays.
  - Positions of `kind: 'new'` rows are `p.news` (not replaced in place); the Confirm screen adds a row "New · 13, 14"; "After compiling" adds "n new".
  - `runStage`: replace (`reps`), then `appendSlide` per new slide in slot order, then alternatives; Replace again first deletes the new slides and alternatives the last compile added (`slideshot.compiled.news` / `alts`); Try again resumes ("Try again (continue from new slide 13)").
  - Revisions never show the Keep all / Only approved choice (`coChoiceShown`).
  - Slide-count warning in `stageConfirm` when `p.base` (`baseOf(stage)`: `base_count`, else the previous stage's `final_count`, else Slideshot's highest position) differs from the file's slide count minus slides the last compile added: "This file has 11 slides, but Revision 1 starts from a deck of 12 slides." + "New slides are added after this file's last slide, so their numbers may not match." with **Continue anyway**.
  - After the Drive upload `recordStageDeck` updates `order_stages` (`final_count` = slides in the file, `alt_positions` = {label: slide number} from `slideshot.compiled.altLabels`); fire and forget, an error is logged (`stage_deck`).
  - Designer side: `S.stageModel`, `S.explicit`, `S.base`; `inCur` keeps only current-stage sends for "Assigned to you", versions and `S.latest` / `S.team`; `mapPositions` step 2b maps slides after the base deck to my new slots (or every new slot), else `askNew` → banner `#newAsk` "Is this slide 11?" + **Confirm** under the preview (Figma 1751:29736) (`setPosition`); `markReady` turns `SLIDESHOT_STAGE_DONE` into "{stage} is already on Google Drive, so slide N can't be sent to it. Ask your DM to add the next stage."
  - Mocks: `/panel?rv=r1|ask|done&n=N` (designer), `/panel?stage=rnew|rnewcount&dm=1` (DM); flow script `dev/test/panel-flow.mjs`; captures `shots/revision-rounds/p1…p9`.

## Also needed for revisions (designer side)
- Slides from earlier stages must not hold positions assigned in the current stage. **Now part of Revision rounds (above).**
- A file with at least the highest assigned position's number of slides is the full deck, not a working file.

## Temporary DM
- An active Temporary DM sees the Compile bar and can compile in the add-in (the panel asks `is_dm()`).
- They can also upload to Drive once `drive-upload` is redeployed with the temporary DM check.

## Earlier decisions (still true)
- Slide files are stored in Supabase Storage (not Drive) in phase 1.
- Finals go to Google Drive. The Drive pilot uses Uda's @24slides.com account.
