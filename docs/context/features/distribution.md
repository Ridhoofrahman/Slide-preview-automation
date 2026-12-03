# Distribution (DM)

## Dashboard
Side nav with **Distribution** and **Assigned orders**.

## Assign an order
| Field | What goes in |
|---|---|
| Order number | Same ID as in the Inner Platform; revisions reuse it |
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

## Distribution view
- One day per page, one card per designer.
- Assigned points per designer.
- Deadlines: **Overdue** in red, under 2 h in yellow, Completed in green.
- `+` on a card assigns an order to that designer.
- **Today** button after the date; the **megaphone** button next to it shows the team's Temporary DMs (see `temporary-dm.md`).
- **Designers** see this page read-only: Assign an order and `+` are disabled.
- **Temporary DMs** can assign and adjust; deleting stays with real DMs.

## Assigned orders board
- One card per order: stacked thumbnails, stage chip, tag team, deadline, progress bar.
- The ⋯ menu: copy the final link, compile, assign, delete (delete for real DMs only).
