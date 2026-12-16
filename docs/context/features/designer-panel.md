# Designer panel (PowerPoint add-in)

## Order step
- "Which order is this?": the designer types the Order ID (the `#` is added automatically).
- The order must be distributed first.
- The choice is saved inside the .pptx (document settings).
- **Same Order ID, different deck:** the banner "Order ID has already been used" has **Go back** (v2.72), which clears the saved order and asks again.
- Deleted order: if the saved order no longer exists, the panel clears it and asks again, with the banner 'This file is linked to Order ID #{id}, which no longer exists. Enter a new Order ID for this deck.' (v2.80). A failed check keeps the order.
- **Change Order ID** (v3.02, pilot #354971; Figma 1780:30660, 1782:30728):
  - the Order ID in the header is plain text: it can be selected and copied, not typed into;
  - a pencil button ("Change Order ID") sits right after the "Order ID" label. It shows only while the pointer is over the header box (Order ID, slide number, status) or while it has keyboard focus (reachable with Tab). Nothing else in the header moves;
  - the pencil opens "Which order is this?" with an empty Order ID field and a **Cancel** button under Continue (Cancel returns to the slide, nothing changes). The first-time step has no Cancel;
  - if this file already sent slides to the current order, a note under the field says "Slides you sent to #{old} stay there. Ask your DM to delete them." (purple banner with border, v3.03). Nothing is moved or deleted;
  - the usual checks still run (format, order not found, working-file note). Continue with a new order replaces this file's order and the positions tied to it, then reloads the panel; the same order changes nothing.
- **The panel only reads my sends from the file's current order** (v3.02): sends made while the file had another Order ID don't show (status, feedback, positions, versions, slide files). Switching back shows them again. The first screen waits until sends and distribution are loaded, so a slide no longer shows its place in the file first and then jumps.

## Header and tags
- Header: Order ID, and Slide N (or "Slide 9 → Slide 4" when moved), plus a status tag.
- **Assignment tags:**
  - Assigned to you;
  - Assigned to Name_Team (read-only for others);
  - **Not to work** (no buttons).
- **Status tags:** Not sent yet, Waiting for review, Change needed, Approved.

## Sending and versions
- **Mark slide N ready for review** sends the image and the slide .pptx ("Sending file… n%" → "File sent!").
- **Slide file over 50 MB** (the storage limit, e.g. a slide with a video; v3.01): the slide itself is sent for review as usual; the size is recorded (`slide_files` status `too_big`) and the file goes to the order's Google Drive folder `Slides for compile` instead: "Sending file to Google Drive… n%", then "File sent to Google Drive" (fades). A Drive error retries like any file (Retry). If the Drive copy can't be made (SQL not run, or `drive-upload` not redeployed yet): "File too big to send (56 MB)" with "Share this slide's file with your DM (e.g. on Slack)." The bar still shows that after the panel reopens, with Retry. Needs `sql/slide-files-too-big.sql` and the redeployed `drive-upload`. Mock: `/panel?n=2&file=big` (`&bigdrive=old|fail`), `/panel?st=seed&n=8&big=8` (`&bigdrive=link`: on Drive, nothing shown).
- **Note for the DM:** pen icon, added before sending.
- **New versions:** "Upload the latest version" → "Send vN". Older versions stay visible to the DM.
- **Version numbers continue across files** (v2.87): a send continues the position's series, after its highest version and its number of sends, so a revision done in another file doesn't restart at v1 (First Draft v1-v3 in file A + v1 in file B → the next send is v5). The panel shows the same labels as the dashboard.

## Which position a slide takes (v3.01, pilot #354635)
- A sent position places a slide of this file only when that send is **mine** (same designer, any file: a revision done in another file keeps its positions, v2.87), or comes from this very file (same file and slide id).
- Another designer's send never moves my slide, even when my slide has the same PowerPoint slide id (a file or slide copied from a teammate's file keeps its ids). Their position stays taken ("Slide 20 · sent" in Change slide position).
- Safety net: a slide never lands on a position assigned to someone else unless the designer picked it or their own send is there; it stays on its own position (else Not to work).
- Pilot #354635 (Ria): her slide 2 had the id of Bagus's sent slide 20, so the panel showed "Slide 2 → Slide 20", "Assigned to Bagus…", his preview and no buttons. Workaround used: duplicate the slide (new id). Mock: `/panel?teamid=1&n=2`.

## Change slide position
- Lets a slide be sent as another order position.
- Positions held by another sent slide are disabled.
- A sent slide can move with its next version.
- A designer can replace their own sent slide with a different slide (e.g. pasted from another file): pick its position, labelled 'replaces your sent slide'; it is sent as the next version (v2.82). If a designer's sent slide is no longer in the file, its position is free and the slide now in that place takes it as the next version (v2.85). Positions sent by other designers stay locked.
  - Only sent slides from this same file free their position; slides the designer sent from another working file keep theirs.

## Alternatives and working files
- **Alternative slides:** send a slide as an alternative of slide N (labelled 1a, 1b); they go at the end of the deck.
- **Working file:** a new file with only the designer's slides gets mapped onto the positions assigned to them.
  - **Known flaw:** detection uses slide IDs, and a second Continue on the purple note means "yes". See pending decisions.
  - **Full deck vs working file** (v3.10 pilot #355266; computed since v3.12, Uda's test #111111, decided 16 Dec 2026): never stored (`slideqa.workfile` is ignored). A file whose last number (after "Number slides from") reaches the designer's highest assigned slide to work on is the full deck: every slide keeps its own number and slides that aren't the designer's read "Not to work" / "Assigned to …". Fewer = a working file: unsent slides fill the designer's slots in order, from the file's first number when that is one of the slots. New slides of a revision don't count toward the highest slot (with only new slides: the stage's deck size). Recomputed on every slide-count change (`isFullDeck`, `workingFile`).
  - **Numbered working file** (v3.10): a file numbered from N ("Number slides from" > 1) keeps PowerPoint's numbers on the designer's slots, 1:1 (slide 32 = position 32, …), also when the designer's own send from another file holds that position: the slide is sent as its next version (`mapPositions` step 2c, `ownSendElsewhere`).

## Footer, numbering and feedback
- **Dock colours** (v2.89): the bars at the bottom (file status, Compile slides, Compare original) and the footer are white (`background/neutral/default`); clickable bars hover `background/neutral/hover`.
- **Footer** (click opens a menu): name/team, Open dashboard (every member since v2.73; also on the order step since v2.74), version, Sign out.
- **Slide numbering** follows "Number slides from" (since v2.66): display number = PowerPoint's first slide number + place in the file − 1, counted once. With slides 1–31 deleted and numbering from 32, the file shows and sends slides 32–42 (v3.10).
- **Numbering is re-read** (v3.12, tested in real PowerPoint by Uda on 16 Dec 2026): "Number slides from" is read again (one-slide export, in the background) when the slide count changes, when the panel comes back into view (focus / visibility) and after each send (that send's export is reused); at most once per 30 s, a later request waits for the 30 s. Sent slides keep their positions; only unsent slides are remapped. Saved manual moves (`slideqa.map`) onto a position that is no longer one of the designer's slots are dropped.
- **Info line** (v3.12): when unsent slides' positions change because of the numbering or the slide count, a purple line (panel info style, `#numInfo`) says "Slide numbers updated: this file now starts at slide 34." or "…this file now has 2 slides.", with × to dismiss. Not shown for the first read after opening the file.
- **Preview label** without a slide picture (old PowerPoint that can't capture slides) reads "Slide 32", never "Slide null" (v3.10).
- **Feedback:** the DM's pins and comments show in the panel. Slack notifies the designer.
