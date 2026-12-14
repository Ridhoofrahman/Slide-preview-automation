# Distribution (DM)

## Dashboard
Side nav with **Distribution** and **Assigned orders**.

## Assign an order
| Field | What goes in |
|---|---|
| Order number | Same ID as in the Inner Platform; revisions reuse it |
| Link to Inner Platform | Optional, one per order (table `order_links`, `sql/order-links.sql`); https on 24slides.com or a subdomain, else "Use a link from the Inner Platform (https://…24slides.com/…)." and no save. Adjusting shows it; change or clear it there |
| Deadline | Date and time |
| Stage | Sample Draft / First Draft / Revision 1–10 |
| Designer + slides per treatment | **FU** Fix-up (1 pt), **RD** Redesign (4 pt), **RW** Redraw (8 pt), **FB** Feedback (0.25 / 0.5 / 1 / 4 pt), e.g. `1-10` |
| Note | For the designer; "Add designer" adds a row |
| Internal order | Toggle |

- **FB** Feedback (decided 3 Dec 2026):
  - points per slide: 0.25 / 0.5 / 1 / 4;
  - one range can be split into several FB rows with different values;
  - totals can be decimals (e.g. 12.75 pt);
  - feedback is a kind of work per slide, not a stage.
- Assigning a designer from another team makes the order a **tag team** order automatically.
- Each stage gets its own distribution rows. **Only the latest stage counts** for assignments and progress.

## Add and edit a revision (decided 7–8 Dec 2026; dashboard built 8 Dec 2026, mock-tested; Figma 1719:8845)
Uses the existing Assign form (`openAssign(key, title, preset, {mode, stage})`, modes new / add / adjust; `AS` holds mode, stage and deck size).
- **Built details:** in add and adjust the Stage field is read-only without ×, the Internal switch is hidden and the section reads ASSIGNMENT (Figma; its ⋮ button has no defined action, not built). The deck size comes from `model.nextBase()` (add) or `baseOf` / `baseKnown` (adjust). After a Sample Draft it is the customer's deck size the add-in recorded at the Sample Draft upload (the Sample Draft's `order_stages.base_count`), never the Sample Draft file's `final_count` (v3.06, 14 Dec 2026: a 3-slide Only approved sample made Add First Draft refuse FU 4-10); after any other stage the uploaded file's `final_count`. When the size is only Slideshot's guess, the number in the info line is a small field the DM can change (not in Figma). Saving writes `kind: 'new'` rows for the New slide boxes and an `order_stages` row (`base_count`; a new order records its stage without one). A work slide above a recorded deck size is refused ("Slide 12 isn't in the deck yet. Add it with Add additional slide."); a counted size (guess, not edited by the DM) grows to the highest slide to work on instead, and that is what `base_count` saves (v3.06; mock `/review?sd=1|old`, captures `shots/fd-after-sample-v306/`). The Adjust button is hidden on a stage that is on Drive or an earlier one. Remove asks for confirmation, deletes the stage's rows and its `order_stages` row, and the order is back on the earlier stage. Deleting an order also deletes its `order_stages` rows.
- **Open:** "Add {next stage}" in the green banner on the review page ("{stage} is uploaded successfully."). Only after the previous stage is on Drive.
- **Header:** title "Add Revision 1", primary button "Add revision". Order number is filled automatically and not editable; Stage is read-only.
- **Revision rows:** Designer + "Slides to work" as Feedback 0.25 / 0.5 / 1 / 4 + note. "Add designer" adds a row.
- **New slides:** "Add additional slide" opens a "New slide" box (Figma 1732:13173): Designer + FU / RD / RW + note, info line "This deck has 10 slides. New slides should start at 11." and a red × that removes the box. Numbers start after the deck's last slide; an earlier number shows "New slides start at 11." Deck size = the previous stage's recorded count; for older orders, highest position + delivered alternatives, editable by the DM.
- **Sample Draft → First Draft** goes through "Add First Draft" too, with FU / RD / RW rows.
- **Edit:** the existing "Adjust slide distribution" button on the review page opens the same dialog filled with the current setup. No separate edit button.
- **Remove Revision 1:** shown only after the revision was added and before any slide is sent in it.
- Double entry with the Inner Platform is accepted for this phase.

- **Internal order** is set once, when the order is first assigned (Uda, 8 Dec 2026). Every later stage keeps it: the switch shows only for an order number with no distribution yet (also when a DM types an existing order in Assign an order), and saving copies the order's setting to the new rows (`orderInternal`).

## Distribution view
- One day per page, one card per designer.
- Assigned points per designer.
- Deadlines: **Overdue** in red, under 2 h in yellow, Completed in green.
- `+` on a card assigns an order to that designer.
- **Inner Platform link** (4 Dec 2026, pilot request): an order with a saved link shows "Order #N" underlined, no icon (Figma 1684:17917, 7 Dec 2026); it opens the Inner Platform in a new tab for designers and DMs. For DMs the rest of the row still opens the review page. No link: plain text. Not on the order cards, the review title or the add-in.
- **Today** button after the date; the **megaphone** button next to it shows the team's Temporary DMs (see `temporary-dm.md`).
- **Designers** see this page read-only: Assign an order and `+` are disabled.
- **Temporary DMs** can assign and adjust; deleting stays with real DMs.

## Assigned orders board
- One card per order: stacked thumbnails, stage chip, tag team, deadline, progress bar.
- The ⋯ menu: copy the final link, compile, assign, delete (delete for real DMs only).
