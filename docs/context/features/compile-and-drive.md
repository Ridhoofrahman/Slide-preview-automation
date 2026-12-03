# Compile and Google Drive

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
5. **Confirm:** "Slides on this file will be replaced with the approved slides" + "The other N slides stay as they are." (hidden at 0); "Approved slides": one row per designer (Name_Team, ranges + alternative labels, e.g. "5, 12, 5a"); "+k alternative slides at the end"; button **Replace n slides**.
6. **Replace:** for each position N, insert the approved slide file after slide N (KeepSourceFormatting), check the slide count grew by one, delete the old slide N. Alternatives are added after the last slide. Progress "Replacing slide 3 of 6", "Adding alternative slide 1 of 1". A failure stops with "Try again (continue from slide N)".
7. **Done:** "Completed. The slides have been updated with the approved versions." → **Continue to upload** (the Drive form, stage preselected). The file stores `slideshot.compiled` = {order, stage, at, alts}. Reopening shows "Compiled"; the compile view then says "This file was compiled for {stage} on …" with Continue to upload / **Replace again** (which first removes the alternatives it added last time).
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

## Compile options (built in v2.90, 3 Dec 2026; Figma 1503:68551; mockup https://claude.ai/artifact/Vn9QM44MC7rtqSAUYwajRV)
Decided with Uda on 3 Dec 2026. **Tested with mock data only**; needs a real PowerPoint test (deleting slides, Replace again on an Only approved file).
- **Confirm screen layout** (v2.90): title "Compile {stage}", "Approved slides" (one row per designer + "From the Sample Draft"), dashed divider, the choice, "After compiling:" right above the button. The step timeline stays for checking, replacing and done.
- **Two choices on the Confirm screen**, under "Which slides should be in this file?" (Keep all slides on top, fixed order):
  - **Keep all slides:** "Approved slides replace the old ones. Nothing is deleted." Button **Replace n slides**.
  - **Only approved slides:** "Every other slide is deleted from this file." Button **Compile n slides** (approved slides + alternatives). Done: "Completed. This file now has only the approved slides."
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
  - Only when the stage's distribution changed since that compile, show "Open the customer's file again to compile." (v2.90: "The slides assigned for {stage} changed since this file was compiled. Open the customer's file again to compile."; compiled for another stage: "This file only has the {stage} slides. Open the customer's file again to compile.")
- **Mocks:** `/panel?stage=sample|fdsample|full|onlyagain|onlychanged&dm=1`.

## Also needed for revisions (designer side)
- Slides from earlier stages must not hold positions assigned in the current stage.
- A file with at least the highest assigned position's number of slides is the full deck, not a working file.

## Temporary DM
- An active Temporary DM sees the Compile bar and can compile in the add-in (the panel asks `is_dm()`).
- They can also upload to Drive once `drive-upload` is redeployed with the temporary DM check.

## Earlier decisions (still true)
- Slide files are stored in Supabase Storage (not Drive) in phase 1.
- Finals go to Google Drive. The Drive pilot uses Uda's @24slides.com account.
