# Compile and Google Drive

## Today (v2.51 / v2.53)
1. All slides approved → **Compile slides** in the dashboard downloads a starter, "Order N - compile.pptx".
2. The DM opens it → the panel inserts every approved slide file (from Supabase Storage) by position.
3. Save to Google Drive: file name, Stage, embedded fonts.
4. "All done!", Copy link.

The Drive path is `<order>/<stage>/<order>_<n>_<stage>.pptx`; saving the same stage again replaces the file. Compile already takes slides from **all stages** (latest version per slide).

**Problem found in the pilot:**
- for a revision, the compile contains only the revised slides;
- customer edits on other slides would be lost;
- the button stays enabled, so a DM can send an incomplete deck.

## Decided new flow: one compile for every stage
1. The DM opens the **customer's latest file** downloaded from the Inner Platform: the original for a First Draft, the customer's returned file for a revision.
2. Home → Slideshot.
3. **Compile bar** above the footer:
   - DM and active Temporary DM only; designers never see it;
   - shows progress ("9 of 12 slides approved") until it's ready.
4. **Confirm:**
   - "Compile {stage} into this file";
   - one row per designer with slide ranges;
   - "The other N slides stay as they are" (hidden when zero);
   - "+k alternative slides at the end";
   - a slide-count check against the designers' files;
   - **Replace n slides**.
5. Slideshot **replaces only the current stage's assigned positions** with their latest approved version. Every other slide is untouched.
6. Save to Google Drive → link for the PM. The file is marked "compiled for {stage}"; reopening it asks before replacing again.
7. **No starter download.** The dashboard button becomes a hint: "Open the customer's latest file in PowerPoint, then click Compile in Slideshot."

**Which slides get replaced:** current-stage distribution + latest approved `slide_shots` per position + their slide files. Position N = the Nth slide of the open file.

## Also needed for revisions (designer side)
- Slides from earlier stages must not hold positions assigned in the current stage.
- A file with at least the highest assigned position's number of slides is the full deck, not a working file.

## Temporary DM
- An active Temporary DM can compile in the add-in (the panel asks `is_dm()`).
- They can also upload to Drive once `drive-upload` is redeployed with the temporary DM check.

## Earlier decisions (still true)
- Slide files are stored in Supabase Storage (not Drive) in phase 1.
- Finals go to Google Drive. The Drive pilot uses Uda's @24slides.com account.
