# Distribution (DM)

## Dashboard
Side nav with **Distribution** and **Assigned orders**.

## Assign an order
| Field | What goes in |
|---|---|
| Order number | Same ID as in the Inner Platform; revisions reuse it |
| Link to Inner Platform | Optional, one per order (table `order_links`, `sql/order-links.sql`); https on 24slides.com or a subdomain, else "Use a link from the Inner Platform (https://…24slides.com/…)." and no save. Adjusting shows it; change or clear it there |
| Deadline | Date and time, picked in the Builder DS Datepicker "Time picker" (calendar from Monday + Time column 00:00–23:30 every 30 min; dashboard 1.4, 17 Dec 2026) |
| Stage | Sample Draft / First Draft / Revision 1–10 |
| Designer + slides per treatment | **FU** Fix-up (1 pt), **RD** Redesign (4 pt), **RW** Redraw (8 pt), **FB** Feedback (0.25 / 0.5 / 1 / 4 pt), e.g. `1-10` |
| Note | For the designer; "+ Designer" adds a row |

- **Designer picker** (Figma 1821:28216, 15 Dec 2026): a Builder DS Menu instead of the browser select. Since v3.08 it is a normal `<select class="as-who">` (one optgroup per team, option text "Name_Team", `data-label` = name) whose menu comes from the shared `menu-select.js`, like every other dropdown. People are grouped by team (header = team name, divider between teams): my team first, then the other teams A-Z, people without a team last ("No team"); names only, A-Z inside a team. The field shows "Name_Team". Hover: `#F7F9FC` + brand Medium text; selected: brand Medium. **Search** (15 Dec 2026, not in Figma): a field "Search designer" sits on top of the menu and gets the focus when it opens; typing filters by name (accents and case ignored) and a match on a team name keeps the whole team; empty groups and dividers hide; no match shows "No designer found". While there is text, a clear button (Builder DS `xmark`, 16 px in a 24 px button, `#5C6480`) sits at the right of the field; the browser's own clear glyph is hidden. The search field has radius 4 (`radii/s`): the menu's 8 minus its 4 px padding, so the corners run parallel. No search icon: Builder DS's Magnifying-glass has a plus inside, a plain one is still to be added to the library. Keyboard from the search field: arrows move, Enter picks, Esc clears the text first, then closes only the menu; Tab closes. Opens above the field when there is no room below; max 400 px high, the list scrolls under the search field.
- **Add buttons** (Uda, 15 Dec 2026; Figma 1816:25612): **+ Designer** and **+ New slide** sit at the right of the ASSIGN TO / ASSIGNMENT bar as small text buttons with a plus icon (24 px high, brand text, hover `#EEF4FF`; Uda chose icon + short label over icon-only). The bar stays 36 px. The new row or New slide box gets focus and scrolls into view. + New slide shows only when the stage starts from an earlier stage's deck. Error text: "Slide 12 isn't in the deck yet. Add it with New slide."
| Internal order | Toggle |

- **FB** Feedback (decided 3 Dec 2026):
  - points per slide: 0.25 / 0.5 / 1 / 4;
  - one range can be split into several FB rows with different values;
  - totals can be decimals (e.g. 12.75 pt);
  - feedback is a kind of work per slide, not a stage.
- **FB per row** (designed 15 Dec 2026, Figma 1798:11539 / 1807:22138 / 1730:11268 / 1807:22784; built v3.07, mock-tested):
  - each designer row has its own type: **Original** (FU / RD / RW) or **Feedback** (0.25 / 0.5 / 1 / 4). The switch is per row, never for the whole column;
  - a row that can switch always shows a grey background behind its "Slide to work" fields (`background/accent/soft/neutral`, radius 12, 4 px outside the fields, an overlay: nothing moves) and a chevron button at the end. Without the switch (Sample Draft, First Draft without a sample, New slide boxes) there is no chevron and no space for it: the Note sits 16 px after the fields, as before. Both were hover-only at first; always visible since 15 Dec 2026 (Uda). Rows are 12 px apart so the backgrounds stay 4 px apart; slide fields show the placeholder "1-10". Its tooltip and label: "Switch to feedback" / "Switch to treatment";
  - a click switches that row and clears the values of the type it leaves, without asking;
  - where the switch shows: **First Draft after a Sample Draft** (rows start Original, can switch to Feedback); **revisions** (rows start Feedback, can switch to Original for existing slides; new slides still go through "+ New slide" (was "+ New slide"), FU / RD / RW only); **Sample Draft and a First Draft without a Sample Draft**: Original only, no switch, no hover background. With the switch the dialog is 1002 wide (Figma 1730:11268);
  - the **same designer may appear in two rows** (e.g. FB 1-2 and FU 3-5). Saving merges them into the designer's one row of the stage (`treatments` holds both kinds, e.g. `{"f05":[1,2],"fu":[3,4,5]}`); adjusting shows them again as two rows, lowest slides first. Their points add up on the Distribution card;
  - FB points = slides × value per row (FB 1-2 at 0.5 = 1 pt); totals can be decimals (12.75 pt). Points are computed in the browser from `treatments` (slide numbers); no database column stores points, so nothing in SQL had to change;
  - validation: no slide in two rows of the same stage, across designers and types ("Slide 5 is given to Thomas twice.", "Slide 11 is given to both Thomas and Budi.").
  - Mocks: `/review?sd=1&order=351265` (Add First Draft after a Sample Draft), `/review?sd=fb&order=351265` (Thomas FB 1-2 at 0.5, 3 at 0.25 + FU 4-10, Budi RD 11-14: 8.25 pt), `/review?rev=mix&order=351265` (revision with Thomas also as Original RD 3-4). Captures `shots/fb-per-row/`.
- Assigning a designer from another team makes the order a **tag team** order automatically.
- Each stage gets its own distribution rows. **Only the latest stage counts** for assignments and progress.

## Add and edit a revision (decided 7–8 Dec 2026; dashboard built 8 Dec 2026, mock-tested; Figma 1719:8845)
Uses the existing Assign form (`openAssign(key, title, preset, {mode, stage})`, modes new / add / adjust; `AS` holds mode, stage and deck size).
- **Built details:** in add and adjust the Stage field is read-only without ×, the Internal switch is hidden and the section reads ASSIGNMENT (Figma; its ⋮ button has no defined action, not built). The deck size comes from `model.nextBase()` (add) or `baseOf` / `baseKnown` (adjust). After a Sample Draft it is the customer's deck size the add-in recorded at the Sample Draft upload (the Sample Draft's `order_stages.base_count`), never the Sample Draft file's `final_count` (v3.06, 14 Dec 2026: a 3-slide Only approved sample made Add First Draft refuse FU 4-10); after any other stage the uploaded file's `final_count`. When the size is only Slideshot's guess, the number in the info line is a small field the DM can change (not in Figma). Saving writes `kind: 'new'` rows for the New slide boxes and an `order_stages` row (`base_count`; a new order records its stage without one). A work slide above a recorded deck size is refused ("Slide 12 isn't in the deck yet. Add it with New slide."); a counted size (guess, not edited by the DM) grows to the highest slide to work on instead, and that is what `base_count` saves (v3.06; mock `/review?sd=1|old`, captures `shots/fd-after-sample-v306/`). The Adjust button is hidden on a stage that is on Drive or an earlier one. Remove asks for confirmation, deletes the stage's rows and its `order_stages` row, and the order is back on the earlier stage. Deleting an order also deletes its `order_stages` rows.
- **Open:** "Add {next stage}" in the green banner on the review page ("{stage} is uploaded successfully."). Only after the previous stage is on Drive.
- **Header:** title "Add Revision 1", primary button "Add revision". Order number is filled automatically and not editable; Stage is read-only.
- **Revision rows:** Designer + "Slides to work" as Feedback 0.25 / 0.5 / 1 / 4 + note; each row can switch to FU / RD / RW (FB per row, v3.07). "+ Designer" adds a row.
- **New slides:** "+ New slide" opens a "New slide" box (Figma 1732:13173): Designer + FU / RD / RW + note, info line "This deck has 10 slides. New slides should start at 11." and a red × that removes the box. Numbers start after the deck's last slide; an earlier number shows "New slides start at 11." Deck size = the previous stage's recorded count; for older orders, highest position + delivered alternatives, editable by the DM.
- **Sample Draft → First Draft** goes through "Add First Draft" too, with FU / RD / RW rows that can switch to Feedback (FB per row, v3.07).
- **Edit:** the existing "Adjust slide distribution" button on the review page opens the same dialog filled with the current setup. No separate edit button.
- **Remove Revision 1:** shown only after the revision was added and before any slide is sent in it.
- Double entry with the Inner Platform is accepted for this phase.

- **Internal order** is set once, when the order is first assigned (Uda, 8 Dec 2026). Every later stage keeps it: the switch shows only for an order number with no distribution yet (also when a DM types an existing order in Assign an order), and saving copies the order's setting to the new rows (`orderInternal`).

## Multiple decks per order (Uda, spec 18 Dec 2026; Figma 1860:13252 / 1862:15797 dialog, 1860:19685 / 1860:19830 review, 1864:16009 card, 1864:16212 Distribution; built dashboard 1.8 + panel v3.14, mock-tested only)
- One order (same number, same stage) can have several **decks**: `deck_no` 1..n, a name, a slide count. Positions are per deck (slide 3 of Deck 1 ≠ slide 3 of Deck 2). An order without `order_decks` rows is one default deck and **shows no deck UI anywhere**.
- The DM splits the customer's files before assigning; no source-range mapping.
- **Assign order:** **+ Deck** in the Order details header; the first click adds Deck 1 and Deck 2. Deck rows with a tree line (one unbroken line from the Order number field to the last deck): Deck N, Name (placeholder "Deck name"), Slides (placeholder "0"), ×. The dialog always opens at the decks width (1144), so + Deck doesn't resize it (dashboard 1.8.3). × only while nothing was sent in that deck. ASSIGN TO rows get a **Deck to work** menu (only with 2+ decks), rows sorted by deck; slide fields read "1–10" (no "e.g.", every treatment; dashboard 1.8.4). **+ New slide** has a Deck field and the line "Deck 2 has 8 slides. New slides should start at 9.". Overlap / range checks are per deck. Add / adjust prefills the decks of the previous stage.
- **Review page:** deck menu in the side strip on wide screens; in the header before Adjust slide distribution when the strip is on top or hidden (dashboard 1.8.5, Uda 21 Dec 2026) (items as Figma 1876:4202: "Deck N" over the name, right "x/y" over "approved" (green when all approved), else Compiled / Uploaded; no slide count). Assign order's Deck to work menu uses the same item without a status; `&deck=N` deep link (Slack). Stage banner: "2 of 3 decks are uploaded. Deck 2 · Appendix is left." until every deck has a delivery, then "{stage} is uploaded successfully." + Add {next stage}.
- **Order card:** no deck chip (the "3 DECKS" chip was removed by Uda, 21 Dec 2026, dashboard 1.8.6). **Distribution:** rows read "Order #N · Deck k".
- **Delete:** deleting an order (DM or the 30-day retention) also deletes its `order_decks` rows.
- **Before `sql/order-decks.sql` runs on live:** `order_decks` is unreadable, so the dashboard hides + Deck and reads/writes no `deck_no` (everything stays single deck).

## Distribution view
- One day per page, one card per designer. A designer with no orders that day comes last with the table header (no count) and the row "No order assigned yet" (Figma 1820:27784, 15 Dec 2026; before, free designers shared one card).
- Assigned points per designer.
- Deadlines: **Overdue** in red, under 2 h in yellow, Completed in green.
- `+` on a card assigns an order to that designer.
- **Inner Platform link** (4 Dec 2026, pilot request): an order with a saved link shows "Order #N" underlined, no icon (Figma 1684:17917, 7 Dec 2026); it opens the Inner Platform in a new tab for designers and DMs. For DMs the rest of the row still opens the review page. No link: plain text. Not on the order cards, the review title or the add-in.
- **Today** button after the date; the **megaphone** button next to it shows the team's Temporary DMs (see `temporary-dm.md`).
- **Designers** see this page read-only: Assign an order and `+` are disabled.
- **Temporary DMs** can assign and adjust; deleting stays with real DMs.

## Assigned orders board
- One card per order: stacked thumbnails, stage chip, tag team, deadline, progress bar.
- **Every slide of the last 30 days loads** (dashboard 1.7, 17 Dec 2026, urgent bug): the board read only the newest 1000 slides of all teams (Supabase returns at most 1000 rows per request), so orders older than that (on live: sent before 7 Dec) showed "nothing sent yet", an empty progress bar and an empty review page. Reads now go page by page. The daily clean-up (orders removed 30 days after their last activity) decides only from a complete read; before the fix it could remove slides older than 30 days of an order that was still active but outside the newest 1000. Mock-tested with 2,500 slides (`/review?many=2500`, `dev/test/max-rows.mjs`).
- The ⋯ menu (dashboard 1.9, 22 Dec 2026; Figma 1884:30882): **Copy final link** first, then **Assign order**, **Delete order** (delete for real DMs only). **Compile** removed (compiling happens in the add-in). Copy final link shows only when the order's latest stage is on Drive (with decks: every deck of that stage); one deck copies at once ("Link to the First Draft copied"); 2+ decks show a chevron and a nested menu, one item per deck ("Deck 1" over the deck name, as Figma 1876:4202 without status), opened by hover, click, Enter or →, left of the menu when there's no room on the right. Shadow/m like every menu.
