# Designer panel (PowerPoint add-in)

## Order step
- "Which order is this?": the designer types the Order ID (the `#` is added automatically).
- The order must be distributed first.
- The choice is saved inside the .pptx (document settings).
- **Same Order ID, different deck:** the banner "Order ID has already been used" has **Go back** (v2.72), which clears the saved order and asks again.
- Deleted order: if the saved order no longer exists, the panel clears it and asks again, with the banner 'This file is linked to Order ID #{id}, which no longer exists. Enter a new Order ID for this deck.' (v2.80). A failed check keeps the order.

## Header and tags
- Header: Order ID, and Slide N (or "Slide 9 → Slide 4" when moved), plus a status tag.
- **Assignment tags:**
  - Assigned to you;
  - Assigned to Name_Team (read-only for others);
  - **Not to work** (no buttons).
- **Status tags:** Not sent yet, Waiting for review, Change needed, Approved.

## Sending and versions
- **Mark slide N ready for review** sends the image and the slide .pptx ("Sending file… n%" → "File sent!").
- **Note for the DM:** pen icon, added before sending.
- **New versions:** "Upload the latest version" → "Send vN". Older versions stay visible to the DM.
- **Version numbers continue across files** (v2.87): a send continues the position's series, after its highest version and its number of sends, so a revision done in another file doesn't restart at v1 (First Draft v1-v3 in file A + v1 in file B → the next send is v5). The panel shows the same labels as the dashboard.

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

## Footer, numbering and feedback
- **Dock colours** (v2.89): the bars at the bottom (file status, Compile slides, Compare original) and the footer are white (`background/neutral/default`); clickable bars hover `background/neutral/hover`.
- **Footer** (click opens a menu): name/team, Open dashboard (every member since v2.73; also on the order step since v2.74), version, Sign out.
- **Slide numbering** follows "Number slides from" (since v2.66).
- **Feedback:** the DM's pins and comments show in the panel. Slack notifies the designer.
