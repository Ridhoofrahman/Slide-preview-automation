# Compare with original (designer panel)

## How it works today (since v2.44)
- **Choosing the original:** the designer clicks **+** on the "Compare original" bar and chooses the customer's .pptx once per deck.
  - Only its text is kept, in IndexedDB, on that computer. Nothing is uploaded.
- **Running a check:** opening the bar checks the active slide; so does **Check again**.
  - Switching slides closes the bar; the original stays connected.
  - The × (remove the original) shows only while the bar is open.
- **After sending:** the bar stays available for sent slides (Waiting for review, Change needed, Approved), so designers can re-check before sending a new version. Moved slides compare against the original at their order position.
- **What it compares:**
  - the original slide at the **same order position**;
  - **exact match** (only layout whitespace is ignored);
  - customer typo fixes still show;
  - covers slide text, tables, charts and speaker notes.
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
