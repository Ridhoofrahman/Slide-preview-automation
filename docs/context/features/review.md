# Review (DM dashboard)

## Review page
- **Strip** of every slide in order position, including "Not sent yet" placeholders.
  - One card per position (v2.87): sends of that position from every file (e.g. a revision done in another file) are one slide; the version picker lists them all as v1…vN by send time. Approved and progress counts use the same rule. If the DM moved the slide to another designer, the new assignee's send takes over (one card); otherwise two designers at one position within the current stage still show two cards.
- **Designer filter** when 2+ designers work on the order.
- **Too big to compile (56 MB)** (v3.01): a yellow band under the sender band when the shown version's slide file was over the 50 MB storage limit; compile skips it and the DM pastes it in by hand. With the Drive copy the band has **Open on Drive**; the tooltip says "Open it on Drive and paste it in.", else "Ask the designer for the file." Not in Figma. Mock: `/review?big=1&order=45236&slide=2` (`big=link`: with the Drive link).
- The slide area doesn't rubber-band at the top or bottom (`overscroll-behavior: none`, 8 Dec 2026): the sticky strip stays still.
- **Zoom.**
- **Per slide:**
  - Approve slide / Request change;
  - comment pins and voice notes;
  - details: fonts (text under 10pt is flagged) and speaker notes;
  - older versions are read-only.
- **Panel title and decision bands** (8 Dec 2026, Figma 1721:13086): "Slide N" is 16/24 Medium `#454C63`; the title box is 71px, so with the sender band's top line it matches the 72px header and the strip lines up with the Sent by / Sent at band. Decisions show as 40px full-width bands right under the sender band: green "Approved by" (`#C2ECD5` / `#0C7F49`), red "Change requested by" (`background/accent/strong/danger` `#FFDADA` / `#D62020`), both with the reviewer's avatar and Cancel; an older version shows a purple "Version N is available" band (`background/accent/strong/information` `#DED2F7` / `#6035C4`) with Check. The red and purple bands follow the Approved by pattern (Uda, 8 Dec 2026); they are not drawn in Figma. The decision box is hidden when it has no note and no buttons.
- **All slides approved** (2 Dec 2026, Figma 1488:67293, 1488:67471): the header keeps the progress ring as a full green circle (no Compile slides button). A green banner at the bottom of the panel says "All n slides are approved and ready to compile."; **What's next?** shows four steps: open the customer's latest file in PowerPoint, open Slideshot from the Home tab, click Ready to compile on the Compile slides bar, follow the steps to upload the final file to Drive; × closes it for that order. When the order stops being fully approved (an approval cancelled, a new slide) and then gets there again, the banner comes back. No confetti since 4 Dec 2026 (Uda): the add-in celebrates when the final file and its JPGs are on Drive. The final file link is copied from the order card's menu.

## Stages (Revision rounds; decided 7–8 Dec 2026, built 8 Dec 2026, mock-tested only; Figma 1719:8845)
- Stage tag next to "Order #N"; chevron + dropdown only when an earlier stage exists (only stages that exist; the viewed one marked).
- One banner slot under the strip: earlier stage viewed → purple "This order is in {current stage}." + "Go to {current stage}"; current stage on Drive → green "{stage} is uploaded successfully." + "Add {next stage}"; current stage running → none.
- Current revision: slides carried over from the previous stage are greyscale at 50%, not clickable, hover "Done in {previous stage}"; assigned and unsent = "Not sent yet" slot; nothing sent yet = empty-state animation.
- Versions restart per stage ("Version 1" in each stage).
- Built together with the review page redesign (Figma 1721:13086).
- A done stage (uploaded to Drive) is read-only: no Approve / Cancel, no deletion, no "Approved by" banner.

## Rules
- **Tag team:** each DM decides only on their own team's slides.
- **Progress** counts approved slides out of the sent ones.
- "Send to customer" was replaced by the **final file link** in Google Drive.
