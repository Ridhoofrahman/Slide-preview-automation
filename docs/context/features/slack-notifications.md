# Slack notifications (released)

Direct messages from the Slideshot bot, batched per recipient and order.

| Recipient | When |
|---|---|
| Designer | Assigned slides or the distribution changed; changes requested; approved |
| DM | Slides sent by their team; new versions after feedback; alternatives |
| Temporary DM (while active) | Same as the DM: slides sent or revised by their team (`sql/temp-dm-notify.sql`) |

## Rules
- **Batching:** 3 min for slides sent, 5 min for decisions; assignment changes have no window and go out at the next cron run, within a minute (Uda, 16 Dec 2026; was 1 min).
- **No self-notifications:** nobody hears about their own actions, except assignment changes: a DM who assigns slides to themselves gets "You assigned yourself slides … in #N. Open the deck in PowerPoint and type #N in Slideshot." (Uda, 16 Dec 2026; deployed and tested on live the same day: the message arrived within a minute).
- **Tag team:** each DM hears only about their own team.
- **Content:** no images, comment text or customer names; just order number, slide numbers and a link.
- **Plumbing:** a database queue plus an Edge Function. Slack's own Do Not Disturb handles quiet hours.

## Notification settings (dashboard 1.9, 22 Dec 2026; Figma 1884:26800 menu, 1884:26868 dialog; mock- and database-tested only)
Each DM chooses how the **review messages** reach them (slides sent, new versions, alternatives). Assignment, approval and change-request messages are unchanged.
- **Where:** account menu › **Notification settings** (first item, above Assign temporary DM), for DMs and active Temporary DMs. Hidden until `sql/notification-settings.sql` has run on live.
- **Dialog:** "Notification settings" / "Choose when you'd like to receive order updates in Slack." Four radios; nothing changes until **Save**; a failed save keeps the dialog open with "Couldn't save your setting. Try again." No toast on success. Hover on an option (dashboard 1.9.1, Uda 22 Dec 2026; not in Figma): row `#F7F9FC`, an empty radio's border `#C2CCDB`, a checked one `#0C7F49`.

| Option | What happens |
|---|---|
| **When a slide is done** (default, no saved row) | As before: one message per order and designer, 3-minute batch. |
| **When a designer is done** | Same 3-minute batch, but it is sent only when that designer has nothing left in that order, stage and deck (no assigned slide unsent, none in "changes"). Otherwise the slides are held and join the next message. Covers re-sends after feedback and late alternatives. Plus one **reminder** 2 h before the deadline when slides of the DM's team are still missing: who still has slides, how many, how many wait for review. Once per deadline; a changed deadline can trigger it again; skipped when the stage was assigned less than 2 h before the deadline or nothing is missing. |
| **Hourly summary** | One message on the hour with the new slides from all orders, grouped by order; no message if nothing is new; orders whose stage is already on Drive are left out. |
| **Off** | Nothing is queued. |

- Every recipient has their own setting, Temporary DMs too (only during their window). Changing it applies to messages already waiting (Off deletes them; others are regrouped).
- Messages: "Bela_Avvenger has sent all their slides in #N, Deck 2 of 3: slides 1–10." · "Hourly summary: 5 slides to review. • #N: …" · "#N (First Draft) is due in 2 hours and slides are still missing. Still to send: Bela_Avvenger 3 slides. 3 slides wait for your review."
- **Known limit:** held slides are re-checked when the designer sends again. If the DM reassigns the missing slide instead, the held slides wait until that designer's next send (or the 30-day clean-up).

## v2 ideas
- ~~All of a designer's slides are in.~~ Built as "When a designer is done" (dashboard 1.9).
- ~~Review waiting more than 2 h.~~ Partly: deadline reminder in designer mode.
- Notification settings per order (on hold, see `decisions/pending-decisions.md`).
- A comment without a decision.
- A decision reverted.
