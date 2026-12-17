# Activity (built, dashboard, 2 Dec 2026)

## Why
DMs need one place that shows what happened across their team's orders: who sent what, what was approved or sent back, and new comments. The old right-hand Activity column had been hidden since the order-card redesign (27 Nov 2026); it is replaced by this panel.

## How it works
- **Activity button** in the bottom card of the side nav, above the account photo (Figma 1440:63801: padding 12, gap 8) (Font Awesome `list-timeline`: regular at rest, solid while open, like the page buttons). Builder DS icon colours like the other nav buttons: `icon/neutral #5C6480` at rest; open = `#EEF4FF`, `#3B74F5` border and icon.
- **Panel** next to the side nav, **over** the page (it does not push the page aside): 400 wide, full height of the side nav (736 at 800 high), 15px after the nav, white, 1px `#DDE4EE`, radius 12, padding 16, gap 12, Shadow/m.
- **Header:** "Activity" (16/24 SemiBold `#454C63`) on the left; on the right the **date row** (Figma 1440:66662): chevron left (16) · calendar (20) · "Today, 2 Dec 2026" (14/20 Medium `#454C63`) · chevron right (16), icons in `icon/neutral`, 8 apart.
- **One day per page.** Opens on today. The chevrons move a day: back up to 30 days (`RETENTION_DAYS`, nothing older is loaded), not past today. Labels: "Today, 2 Dec 2026", "Yesterday, 1 Dec 2026", "Mon, 30 Nov 2026".
- **Events** newest first, 20 at a time, **Show more** at the end adds 20.
- **Time:** today "2 min ago", "1 h ago"; other days the clock time ("14:05").
- **Who:** everyone on the dashboard: DMs, temporary DMs and designers (viewers). Only on Distribution and Assigned orders.
- **Click** an event (DMs and temporary DMs): the panel closes and the review page opens at that slide. Designers have no review page: their events have no hover and don't click.
- **Closes** on the Activity button or a click outside the panel (Esc too, for keyboard users). Opening a slide closes it. Always starts closed and on today; nothing is remembered.
- **Live:** realtime reloads re-render the open panel (scroll position kept; a playing voice note keeps playing).
- **No read / unread** state.
- **Scrollbar** only while the cursor is over the panel (Uda, 2 Dec 2026); thin, `#C2CCDB` thumb. With a classic scrollbar (mouse, Windows) it sits in the panel's right padding so the cards keep 366px.
- **Data:** built from what the dashboard already loaded (`S.shots`, `S.comments`), no extra query. Only orders on my board (`S.projects`).

## Event card (Figma 701:7378)
- White, 1px `#DDE4EE`, radius 8, padding 12 / 12 / 12 / 8; icon and text 12 apart.
- Icon 20px in the type colour (SVGs exported from Figma).
- Sentence 14/20 `#454C63`; name and "Order #N" in `#1B212C` (regular). Time 12/16 `#6A7389`. Text and time 4 apart; 8 when there is a note, quote or voice note.
- **Hover** (clickable events only; Figma updated 2 Dec 2026): the card stays white, Shadow/xs (Uda: Figma's Shadow/xxs was too faint) and a gradient border: the type colour at the top-left corner fading into `#DDE4EE` (Figma stroke: stop 0 type colour, stop 0.25 `#DDE4EE`; CSS `linear-gradient(140deg, colour 0, #DDE4EE 28px)` on the border box). Changes requested uses `#FFB800` for the line (the icon stays `#E09600`). No underline.

| Type | Icon | Colour | Sentence | Extra |
|---|---|---|---|---|
| Sent | `rectangle-history` | `#3B74F5` | Bela sent slide 4 of Order #351164 · "sent v2 of slide 4" · "sent an alternative of slide 1" | With a note: "… of Order #351164 with note" + note box (full width, `#F7F9FC`, radius 8, padding 6/8) |
| Approved | `circle-check` (solid) | `#12A45F` | You approved slide 4 of Order #351164 (alternatives: "slide 1a") | |
| Changes requested | `triangle-exclamation` | `#E09600` | Kevin requested changes on slide 4 of Order #351164 | |
| Comment | `comment` | `#7D4FE0` | Kevin commented on slide 4 of Order #351164 | Quote bubble (radius 12 in every state); pin + dot + time |
| Voice note | `microphone` | `#7D4FE0` | Kevin left a voice note on slide 4 of Order #351164 | Playable voice pill (32 high, `#F7F9FC`, circle-play, brand waveform, "00:30/02:00" Geist Mono 10px); pin + dot + time |

- Pin in the meta row: 16px `#3B74F5`, white 12 Medium, sharp bottom-right corner; only for comments with a pin.
- Your own actions read "You".

## Empty state (Figma 1440:66770)
Illustration (sleeping calendar, `assets/activity-empty.svg`, exported from Figma) and "New activity will appear here" (14/20 `#6A7389`), centred, 20 apart, 40 extra at the bottom. On an earlier day the text is "No activity on this day" (not in Figma).

## Not in Figma (built, check)
- **Show more** button: Builder DS Button Secondary S look (white, `#DDE4EE` border, 14 Medium).
- **"No activity on this day"** for an empty earlier day.
- Chevron hover (`#EEF2F8` behind, icon `#1B212C`) and disabled (`#C2CCDB`) states.
- **Esc** closes the panel.
- A voice note with written text shows the text as a quote under the pill.

## Still open in Figma
- Hover variant of the comment bubble still has full radius (built: 12).
- The Activity icon in the side nav component still uses raw `Greyscale/500` (built: Builder DS colours).
- The component description of 701:7378 still mentions an underline on hover.

## Order activity (built, dashboard 1.6, 17 Dec 2026, Figma 1850:11832)
- **Button** on the review page header: Toggle button with `list-timeline` (16, exported from Figma), between Zoom and the slide-list toggle. Active (open) = `#F7F9FC`, `#3B74F5` border and icon, like the other toggles.
- **Popover** under it: same panel as Activity (white, `#DDE4EE`, radius 12, padding 16, gap 12, Shadow/m), 400 wide, at most 463 high (scrolls inside), right edge aligned with the button, 7px below it.
- **Title** "Activity" (16/24 SemiBold `#454C63`; Uda, 17 Dec 2026: was "Order #351265 activities", Figma still shows "Order 351265 activities"). The cards leave out "of Order #N" ("You approved slide 1"), since the popover is about one order.
- **Only this order's events** (matched by order digits), every day at once (no date row), newest first, 20 at a time with Show more. Same event cards as Activity.
- **Time:** within 24 h "2 min ago" / "3 h ago" (Figma); older "15 Dec, 13:32" (not in Figma: the list spans days).
- **Click** a card: the popover closes and that slide opens. **Closes** on the button, a click outside, Esc (Esc closes only the popover, not the review page) and leaving the review page.
- **Live:** re-rendered with the review page on realtime reloads.
- **Empty:** same illustration with "No activity on this order yet" (not in Figma).
- Code: `#rvActBtn`, `#rvActPop`, `RVACT`, `rvActSet`, `renderOrderActivity`, `rvActTime`; `actEvents(order)` and `actCard(e, inOrder)` are shared with Activity. Mock: `/review?act=1&order=351265&slide=1&rvact=1`.

## Later
- More event types (distribution assigned or changed, final file on Drive, temporary DM set).
- A date picker (the calendar icon isn't clickable yet).

## Code and test
- `review-app.html`: `#actBtn`, `#actPanel`, `ACT`, `actSet`, `actEvents`, `actCard`, `renderActivity`; styles `.ac-*`.
- Mock: `/review?dist=1&act=1&actopen=1` (events today and yesterday), `&act=empty` (nothing today), `&viewer=1` (designer).
- Figma: 1440:63800 (side nav), 1440:66675 (panel), 1440:66770 (empty), 701:7378 (events).
