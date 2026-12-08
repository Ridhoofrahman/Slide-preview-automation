# Review (DM dashboard)

## Review page
- **Strip** of every slide in order position, including "Not sent yet" placeholders.
  - One card per position (v2.87): sends of that position from every file (e.g. a revision done in another file) are one slide; the version picker lists them all as v1…vN by send time. Approved and progress counts use the same rule. If the DM moved the slide to another designer, the new assignee's send takes over (one card); otherwise two designers at one position within the current stage still show two cards.
- **Designer filter** when 2+ designers work on the order.
- **Zoom.**
- **Per slide:**
  - Approve slide / Request change;
  - comment pins and voice notes;
  - details: fonts (text under 10pt is flagged) and speaker notes;
  - older versions are read-only.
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
