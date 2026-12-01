# Access and install

## First sign-in
1. "Continue with Slack"; email and password as a fallback.
2. The account is created automatically if the email is `@24slides.com` (before-user-created hook).
3. The team comes from the allowlist. If the person isn't on it, they pick a team once.
4. Access needs a row in `designer_allowlist` or `dm_allowlist`.

## Being a DM
- From `dm_allowlist` or `design_managers`.
- The add-in footer shows **Open dashboard** to every member (since v2.73), also on the "Which order is this?" step (v2.74).
- **Designers** see the dashboard's Distribution page **read-only** (no Assign, no +, rows don't open).
- **Temporary DM:** a designer a DM names for a time window gets DM powers (see `temporary-dm.md`).

## Installing the add-in
- **Pilot:** IT deploys through the Microsoft 365 admin center (Integrated Apps). This is the path for a rollout.
- **Testing:** the one-line installers in `install/`.
  - Mac works.
  - Windows' registry method didn't show the add-in on a tester PC; open.
- **Updates:** reopening the panel loads the latest code. Only manifest changes need a reinstall.
