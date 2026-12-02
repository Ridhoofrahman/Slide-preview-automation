# Compile and Google Drive

## Today (v2.77, built 2 Dec 2026; Figma 1385:59954)
One flow for every stage. Tested with mock data only; **not yet tested in real PowerPoint** (Mac and Windows).
1. The DM opens the **customer's latest file** (from the Inner Platform): the original for a First Draft, the customer's returned file for a revision. Home → Slideshot, "Which order is this?" the first time.
2. **Compile bar** above the footer, DMs and active Temporary DMs only (designers never see it):
   - "Loading slides…", then "9/12 slides approved" (current-stage positions + their alternatives), then **Ready to compile** (green arrow), or **Compiled** once this file was compiled for the current stage;
   - refreshes every 30 s while the panel is open.
3. Click → compile view (the bar moves to the top with a chevron that goes back to the slides). Title "Compile {stage}".
4. **Checks** before the button appears:
   - every current-stage position has a slide sent in this stage (after the order's last Drive upload of an earlier stage; no earlier upload = every slide counts), approved, with its slide file at the approved version; no position sent twice. Problems are listed per slide with the designer's name + Check again;
   - the file has enough slides: highest assigned position ≤ the file's last slide number ("Number slides from" counted);
   - same slide size as the approved slides (the open file's export vs one slide file); otherwise blocked: PowerPoint would resize them.
5. **Confirm:** "Slides on this file will be replaced with the approved slides" + "The other N slides stay as they are." (hidden at 0); "Approved slides": one row per designer (Name_Team, ranges + alternative labels, e.g. "5, 12, 5a"); "+k alternative slides at the end"; button **Replace n slides**.
6. **Replace:** for each position N, insert the approved slide file after slide N (KeepSourceFormatting), check the slide count grew by one, delete the old slide N. Alternatives are added after the last slide. Progress "Replacing slide 3 of 6", "Adding alternative slide 1 of 1". A failure stops with "Try again (continue from slide N)".
7. **Done:** "Completed. The slides have been updated with the approved versions." → **Continue to upload** (the Drive form, stage preselected). The file stores `slideshot.compiled` = {order, stage, at, alts}. Reopening shows "Compiled"; the compile view then says "This file was compiled for {stage} on …" with Continue to upload / **Replace again** (which first removes the alternatives it added last time).
8. **Dashboard:** no starter download. "Compile slides" (review header) and "Compile order" (card menu) show a hint: "Open the customer's latest file in PowerPoint, then click Compile slides in Slideshot."
9. Old starter files ("Compile Order #N" slide) still compile the old way, for files downloaded before v2.77.

Also in v2.77: on the customer's file, DMs don't see the "Order ID has already been used" banner (the slide ids differ by design). Compare original was hidden for DMs in v2.77 and is back in v2.79 (Uda, 2 Dec 2026): same rules as for designers (own or alternative slides, before sending).

The Drive path is `<order>/<stage>/<order>_<n>_<stage>.pptx`; saving the same stage again replaces the file.

**Embedded fonts (removed from the Drive form in v2.81):** compiling in the customer's file keeps the fonts that file embeds, also in the file uploaded to Drive. Uda checked it on 2 Dec 2026 with an Anova deck on a device without Anova: right in the open file and in the file downloaded from Drive, uploaded without the Embedded fonts step. The code (`readEmbeddedFonts`, `addFonts`) stays behind `EMBED_FONTS = false` until the old starter flow is removed. Fonts a designer uses that the customer's file doesn't embed are still not embedded.

**Slide previews (v2.78, tester request 2 Dec 2026, agreed with Uda):** right after the final file is uploaded, every slide of the file becomes a JPG (1920 px wide) in `<order>/<stage>/Preview Slides/`, named `<order>_Slide 01.jpg` (numbers as PowerPoint shows them). Automatic with Upload to Drive and Replace file; same names are replaced, JPGs of slides that are gone go to the trash; the folder is shared with everyone at 24Slides. The done screen (Figma 1434:62940) shows two cards: **File link** (Copy link, Replace file) and **JPG link** (the Preview Slides folder, Copy link), or the error with Try again; the final file stays uploaded either way. Tested with mock data only.

**Pilot problem this replaces:** a revision compile contained only the revised slides, customer edits on other slides were lost, and the button stayed enabled for an incomplete deck.

**Open:**
- `drive-upload` must be redeployed for the slide previews (v2.78); until then the done screen says "the Drive upload function needs an update".
- Real PowerPoint test: replace in a customer deck with other masters (theme names), section headers, Mac and Windows.

## Also needed for revisions (designer side)
- Slides from earlier stages must not hold positions assigned in the current stage.
- A file with at least the highest assigned position's number of slides is the full deck, not a working file.

## Temporary DM
- An active Temporary DM sees the Compile bar and can compile in the add-in (the panel asks `is_dm()`).
- They can also upload to Drive once `drive-upload` is redeployed with the temporary DM check.

## Earlier decisions (still true)
- Slide files are stored in Supabase Storage (not Drive) in phase 1.
- Finals go to Google Drive. The Drive pilot uses Uda's @24slides.com account.
