# Slack notifications (released)

Direct messages from the Slideshot bot, batched per recipient and order.

| Recipient | When |
|---|---|
| Designer | Assigned slides or the distribution changed; changes requested; approved |
| DM | Slides sent by their team; new versions after feedback; alternatives |
| Temporary DM (while active) | Same as the DM: slides sent or revised by their team (`sql/temp-dm-notify.sql`) |

## Rules
- **Batching:** 3 min for slides sent, 5 min for decisions, 1 min for assignment changes.
- **No self-notifications:** nobody hears about their own actions.
- **Tag team:** each DM hears only about their own team.
- **Content:** no images, comment text or customer names; just order number, slide numbers and a link.
- **Plumbing:** a database queue plus an Edge Function. Slack's own Do Not Disturb handles quiet hours.

## v2 ideas
- All of a designer's slides are in.
- Review waiting more than 2 h.
- A comment without a decision.
- A decision reverted.
