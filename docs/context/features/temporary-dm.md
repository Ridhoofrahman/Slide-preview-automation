# Temporary DM (built, dashboard + panel v2.76, 1–2 Dec 2026)

## Why
Day-shift designers work 14:00–21:00. After the DM's shift ends, someone still needs to approve, compile and, when the DM is out, assign orders.

## How it works today
- **Who assigns:** only a real DM (`design_managers`), from the account menu on the dashboard: **Assign temporary DM** (Figma 1365:55851).
- **Who can be picked:** a designer of the DM's **own team** (not a DM, not yourself). Several at once is fine (active and scheduled).
- **When:** **From** and **Until** (date and time), both required; plus an optional note. A purple line in the dialog says "<name> can review, approve and compile <team> orders until 21:00".
- **Ends by itself** at Until. A real DM of that team can **Revoke** any time (active: marked revoked and kept as history; scheduled: removed).
- **Everyone in the team sees it:** a megaphone button next to **Today** on the Distribution page (only while someone is active or scheduled) opens a popover with avatar, name, time ("Today, 17:00-21:00"), a green dot while active, and the note icon. Only real DMs see **Revoke**.

## What a Temporary DM can do (during the window)
- Open the full DM dashboard.
- Approve / Request change, comment.
- Compile in the add-in and upload the final file to Google Drive. Drive upload needs the redeployed `drive-upload` function.
- **Assign and adjust orders.** Decided 1 Dec 2026: when the DM is out, the temporary DM assigns.
- Receive Slack messages about slides their team sends or revises (`sql/temp-dm-notify.sql`).

## What a Temporary DM can't do
- Delete orders or slides.
- Assign or revoke temporary DMs (no delegating further).

## Enforcement
In the database, not just the UI:
- `public.is_dm()` = real DM **or** an active `temp_dms` row (`sql/temp-dms.sql`).
- Only real DMs of the same team can add or revoke rows.

## Not built (ideas from the earlier spec)
- Picking designers from other teams.
- The self-approval label ("Self-approved by Bela · Temporary DM for Ridho").
- A Slack message to the designer when the window starts, and a summary to the DM when it ends.
- A default window (now until 21:00).
- Temporary DM from the Inner Platform shift schedule.

## References
- Figma: 1365:55851 (menu, dialog, popover; popover v2 at 1365:59646).
- Earlier mockups: https://claude.ai/artifact/8jND78NTNB1eg5Da9ShvxB
- Old spec `acting-dm-spec.md` ("Acting DM"). It is superseded by this file.
