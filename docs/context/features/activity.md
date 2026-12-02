# Activity (designed, not built, 2 Dec 2026)

## Why
DMs need one place that shows what happened across their team's orders: who sent what, what was approved or sent back, and new comments. The dashboard had a right-hand Activity column, but it has been hidden since the order-card redesign (27 Nov 2026) and was waiting for a way to open it.

## What exists in code today
- `renderActivity()` in `review-app.html` builds the feed from data the dashboard already has loaded (no new query): `S.shots` (sent, approved, changes requested) and `S.comments` (comment, voice note).
- Only orders on the DM's board (`S.projects`); newest first; at most 40 events; grouped by day ("Today", "Yesterday", "2 December").
- Text variants already handled: `v2 of slide 4`, `an alternative of slide 1`, "You" for your own actions, "Someone" when the name is missing.
- Clicking an event opens the review page at that slide (`openReview`).
- Empty text: "Activity from designers and DMs shows up here."
- It is hidden: `#boardView` always has `solo`, and `.bd.solo .bd-activity { display: none }`.
- The styles (`.bd-act`, 12px text, round letter icons) are the old design and will be replaced.

## New design (Figma)
- Activity event component: 701:7378
- Side nav with the Activity button: 1440:63800
- Design in action (Distribution page with the panel open): 1440:66131
- Older references: 702:7251 (all sentence variations, day groups, empty panel; made 23 Nov from the code)

### Side nav
- A third menu button below the page buttons (Distribution, Assigned orders), after a second dot divider (12 wide, 70% opacity).
- Icon: Font Awesome Light `list-timeline` (the layer is still named `Icon/regular/clock-rotate-left`).
- Active while the panel is open: `#EEF4FF` with a `#3B74F5` border, like the page buttons.

### Panel
- Floating panel next to the side nav, **over** the page content (it does not push the page aside). In the frame it starts 15px after the nav and runs the full height of the nav column (736 at 800 high).
- 319 wide, white, 1px `#DDE4EE` border, radius 12, padding 16, gap 12 between items, Shadow/m.
- Title "Activity": 16/24 SemiBold, `#454C63`, 4px padding.
- No close button. Events scroll inside the panel. Day headers come back (Uda adds them in Figma).

### Event card
- Card: white, 1px `#DDE4EE`, radius 8, padding 12 top/bottom, 8 left, 12 right; icon and text 12 apart. Width fills the panel (285).
- Icon box 20px, glyph 16px (Font Awesome Solid), colour by type.
- Sentence: 14/20 Regular `#454C63`; the person's name and "Order #N" in `#1B212C` (regular, not bold).
- Time: 12/16 `#6A7389` ("2 min ago", "15 min ago", "1 h ago"). Text and time 4 apart; 8 when there is a quote or voice note.
- Hover (Uda, 2 Dec 2026): background `#EEF2F8` (`background/neutral/hover-strong`) and a **gradient border**: the type colour at the top-left corner, fading into the normal `#DDE4EE` border along the top and left edges. No underline on the order name. The Figma code export flattens the gradient to a solid colour, so read the stroke's stops and angle in Figma when building. Uda is still exploring this look.

| Type | Icon | Colour | Sentence | Extra |
|---|---|---|---|---|
| Sent | `rectangle-history` | brand `#3B74F5` | Bela_Titant sent slide 4 of Order #351164 | |
| Sent with note | `rectangle-history` | brand `#3B74F5` | … sent slide 4 of Order #351164 with note | Note box: full width, `#F7F9FC`, 1px `#DDE4EE`, radius 8, padding 6/8, 14/20 `#454C63` |
| Approved | `circle-check` (solid) | success `#12A45F` | You approved slide 4 of Order #351164 | |
| Changes requested | `triangle-exclamation` | warning `#E09600` | Kevin_Titant requested changes on slide 4 of Order #351164 | |
| Comment | `comment` | information `#7D4FE0` | Kevin_Titant commented on slide 4 of Order #351164 | Quote bubble (`#F7F9FC`, 1px `#DDE4EE`, radius 12 in Default and Hover, padding 6/8, text in curly quotes); meta row with the pin |
| Voice note | `microphone` | information `#7D4FE0` | Kevin_Titant left a voice note on slide 4 of Order #351164 | Voice pill: 32 high, full radius, `#F7F9FC`, circle-play 24, brand waveform (2px bars, 2 apart), "00:30/02:00" Geist Mono 10px `#6A7389`; meta row with the pin |

- Meta row for comments and voice notes: pin number (16px, `#3B74F5`, white 12 Medium, sharp bottom-right corner like the review pins) · 4px dot · time; 4px extra space above.
- "Sent to customer" is gone from the component (the feature was removed on 26 Nov).

## Decided (Uda, 2 Dec 2026)
- **Scope is the panel only.** The page behind it in 1440:66131 is only there to show where the panel sits; its nav states and content are not part of this design.
- **No underline** on hover. The component description (written 23 Nov) still mentions one and should be updated in Figma.
- **Hover border is a gradient** (see Event card); open to further exploration.
- **Comment bubble radius 12** in Default and Hover. The Hover variant in Figma still has full radius.
- **Activity icon uses Builder DS colours** like the other nav icons: `icon/neutral #5C6480` at rest, `icon/brand #3B74F5` when active. Figma still has raw `Greyscale/500 #6D7395`.
- **Everyone on the dashboard sees it:** DMs, temporary DMs and designers (viewers). Designers get the Activity button next to Distribution.
- **Closing:** click the Activity button again, or click outside the panel.
- **Day headers** stay (Today, Yesterday, date). Uda adds them to the Figma design.
- **No read / unread state**: no dot or badge on the Activity button.

- **Designers can't click events.** Designers have no review page (viewers: Distribution only), so for them events are not clickable and have no hover state. DMs and temporary DMs get the hover and open the slide.
- **Pages:** Distribution and Assigned orders only (the review page has no side nav).
- **Versions and alternatives** keep the code's wording in the new style: "sent v2 of slide 4", "sent an alternative of slide 1".
- **Live updates:** while the panel is open, new events appear at the top.
- **Today only**, with **Show more** when there are many. A way to move to other dates comes later (Uda).
- **Always starts closed**; open or closed is not remembered.

## Later / TBU
- **Empty and loading states** (TBU, Uda). Until then: "Activity from designers and DMs shows up here." centred in the panel. With today only, this state shows often (mornings, quiet days), so it needs a design.
- **How many events before Show more**: not set. Proposal: 20, then 20 more per click.
- **Moving to other dates** (Uda designs it).
- **More event types** (distribution assigned or changed, final file on Drive, temporary DM set): later.

## References
- Code: `renderActivity()`, `.bd-activity`, `.bd-act` in `slide-qa-marker/review-app.html`; side nav `sideNav()`, `.bd-nav`.
- Figma: 701:7378, 1440:63800, 1440:66131 (file `DHcyMFzra5Wi7o18Uy6fW0`).
