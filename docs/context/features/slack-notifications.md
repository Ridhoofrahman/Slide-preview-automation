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

## v2 ideas
- All of a designer's slides are in.
- Review waiting more than 2 h.
- A comment without a decision.
- A decision reverted.
