# Content check (designer panel)

Named **Content check** in the UI since v2.99 (as in the Inner Platform; was "Compare original"). Files, functions, IndexedDB keys and CSS classes keep the old names (`compare-original.js`, `cmp*`).

## How it works today (since v2.44)
- **Choosing the original:** the designer clicks **+** on the "Content check" bar and chooses the customer's .pptx once per deck.
  - Only its text is kept, in IndexedDB, on that computer. Nothing is uploaded.
- **Running a check:** opening the bar checks the active slide; so does **Check again**.
  - Switching slides closes the bar; the original stays connected.
  - The × (remove the original) shows only while the bar is open.
- **After sending:** the bar stays available for sent slides (Waiting for review, Change needed, Approved), so designers can re-check before sending a new version. Moved slides compare against the original at their order position.
- **What it compares:**
  - the original slide at the **same order position**;
  - **exact match** (only layout whitespace is ignored);
  - customer typo fixes still show;
  - covers slide text, tables, charts and speaker notes;
  - **moved text isn't reported** (v3.00): words the paired slide sentence lacks that are on the slide as their own text (a heading split off into another shape, "LPN" + "Disposition" on two lines; also split over neighbouring texts, or as part of a text whose rest is the paired sentence) are dropped, and so is the Added row for that text. Exact text only (layout whitespace and a trailing ":" ignored): a moved word that was also retyped still shows;
  - **table marks** (v3.00): original table cells holding only a mark (X, x, ✓, ✔, ✗, •, ●, –, —, -) that aren't text on the slide are grouped into one item per slide (`cat: "marks"`, `count`, `marks` [{text, label, row, col}], label = the row's first cell · the column's header cell). Section **Marks in table**, one row "26 marks aren't text on the slide (they may be icons)" / "1 mark isn't text on the slide (it may be an icon)", which opens to the labels; one column (Original), no bullseye, no copy. Counts as **1** difference in the bar and in the Final content check;
  - **slide numbers are ignored** (v3.00): slide number placeholders (`sldNum`) and slide number fields (`a:fld type="slidenum"`, also in ordinary text boxes) on both sides. Date and footer placeholders stay (a changed date is a real change). Originals stored before v3.00 (`v` < 4) still hold their slide numbers: the panel drops a text that is exactly that slide's own number (`cmpOrig`), so no one has to choose the original again.
- **Regression check:** `node scripts/compare-check.js [original] [designed] [--slide N] [--before HEAD]` runs the real engine in Node (jsdom) and prints the items per slide and a before/after table; defaults to the pilot case Manhattan "WM - Yard Management" (8 Dec 2026, files in `~/Downloads/Medly test/Manhattan/`). Mock: `/panel?stage=ready&dm=1&fcc=marks|mark1`, `dev/test/marks-flow.mjs`.
- **Sections** are named category + location: Numbers changed, Missing text, Words changed, Formatting changed (since v2.57), Added text. Location suffixes: "in table", "in chart", "in speaker notes".
- **Rows:**
  - side by side with the difference highlighted;
  - the bullseye selects the text on the slide (none for notes);
  - copy on missing rows (the icon turns into a check for ~1.5 s).
- **Colours (v2.89):** the bar is `background/neutral/default` (white), hover `background/neutral/hover` (#F7F9FC); the open content is `elevation/sunken` (#EEF2F8) with white tables; feather and Check again hover `background/accent/soft/brand` (#EEF4FF) with the icon in `icon/brand` (#3B74F5).
- **Status:** "N differences found" / "Text matches the original". **Never blocks sending.** No Ignore button.

## Hyperlinks (patch v2.75, handed over 1 Dec)
- **Missing link:** a web or email link in the original that isn't on the slide. Copy the URL; the bullseye selects the text that should carry it.
- **Link changed:** the same link text points to a different URL.
- Links are matched by URL. Links to other slides are skipped.
- An original cached before v2.75 shows "Links aren't checked: choose the original again".

## Content check on compiled slides for DMs (v2.99, 8 Dec 2026)
- On a file compiled for **Sample Draft or First Draft** (`slideshot.compiled` of the order's current stage), DMs and active Temporary DMs see the Content check bar on **every compiled position**, not only their own or alternative slides.
- The check compares with the original at the slide's **order position** from `slideshot.compiled` (`checks` = [{n, id}] since v2.99; `slots` for Only approved slides; alternatives from `altLabels`, 5a against original slide 5). Files compiled before v2.99 with Keep all slides fall back to position N = slide N of the file.
- Elsewhere the v2.79 rule stays: own or alternative slides.

## Final content check after compile (v2.99, 8 Dec 2026; Figma 1757:29779, 1757:29838, 1758:29986)
- **Where:** a second step in the compile view, under "Completed…" (Done, D3/D4) and under "This file was compiled for {stage} on …" (Compiled view, C8). Title **Final content check**.
- **When:** runs by itself right after compiling and when a compiled file is opened again; no button. The refresh icon (tooltip "Check again") runs it again. Results stay until Check again or a new compile (also when the DM goes to a slide and comes back).
- **Who / which stages:** DMs and active Temporary DMs; Sample Draft and First Draft only. Hidden for every Revision.
- **Which slides:** only what this compile put in: the replaced positions, the approved Sample Draft slides added in a First Draft compile, and the alternatives (5a against original slide 5). Positions come from `slideshot.compiled`, because Only approved slides deletes the other slides (file order ≠ order position).
- **Engine:** the Content check engine with its current rules (exact match, same order position, text, tables, charts, speaker notes, hyperlinks; formatting B/I/U/S as set by the feather toggles). Added text doesn't count, as in the bar.
- **States and copy:**
  - Checking (spinner): "Comparing {n} compiled slides with the customer's original…"
  - Differences (magnifying-glass icon as in Figma 1757:29838): summary in `text/color/warning` 14 Medium, "{n} slides differ from the original" / "1 slide differs from the original"; a white list card, one row per slide that differs: "Slide 4" left, "1 difference" / "5 differences" right in warning colour + chevron. Alternatives read "Slide 5a". Matching slides aren't listed. A position the original doesn't have reads "Not in the original".
  - All match (green check): "All slides match the original".
  - No original on this computer: "Choose the customer's original file to check the {n} compiled slides." + **Choose original**; after choosing, the check runs at once. The original stays local (IndexedDB), nothing is uploaded.
  - Error (red triangle): "Couldn't check the slides." + **Try again**.
- **Row click:** selects that slide in PowerPoint, switches the panel back to the slide view and opens its Content check bar with the side-by-side details.
- **Never blocks:** Continue to upload and Replace stay enabled in every state. Results live in the panel only (nothing in Supabase, Drive or the dashboard).
- **Tested:** mock only (`/panel?stage=ready|fdsample|sample|again|rev&dm=1&fcc=diff|all|ok|none|fail`, script `dev/test/fcc-flow.mjs`, captures `shots/content-check-v299/`). Not yet run in real PowerPoint: one `exportAsBase64` per compiled slide, so a large compile takes a few seconds per slide.
