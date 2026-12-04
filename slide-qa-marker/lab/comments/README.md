# Comments Lab (spike v0.1, 4 Dec 2026)

A separate test add-in (its own ID, its own **Comments Lab** button on the Home tab). It doesn't touch Slideshot or its compile.
Question: can customer comments survive when Compile replaces a slide? (Pilot #354513, Danny: they disappear.)

`comments-xml.js` reads, strips and injects comment parts with JSZip (modern `ppt/comments/modernComment_*.xml` +
`ppt/authors.xml`, and legacy `ppt/comments/commentN.xml` + `ppt/commentAuthors.xml`). If the spike works, this file is
what Slideshot would reuse.

## 1. Put it online
Needs a push of this folder (`slide-qa-marker/lab/comments/`). Live at
https://ridhoofrahman.github.io/Slide-preview-automation/slide-qa-marker/lab/comments/taskpane.html

## 2. Install
**Mac** (Terminal):
```
mkdir -p ~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/wef && curl -fsSL https://ridhoofrahman.github.io/Slide-preview-automation/slide-qa-marker/lab/comments/manifest.xml -o ~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/wef/comments-lab.xml
```
Quit PowerPoint (Cmd+Q) and open it again.

**Windows** (PowerShell, no admin):
```
$d="$env:LOCALAPPDATA\CommentsLab"; New-Item -ItemType Directory -Force $d | Out-Null; Invoke-WebRequest https://ridhoofrahman.github.io/Slide-preview-automation/slide-qa-marker/lab/comments/manifest.xml -OutFile "$d\comments-lab.xml"; $k="HKCU:\Software\Microsoft\Office\16.0\WEF\Developer"; if (-not (Test-Path $k)) { New-Item -Path $k | Out-Null }; Set-ItemProperty -Path $k -Name "5864fdad-c0a7-4e22-944d-06f67d6ce7f4" -Value "$d\comments-lab.xml"
```
(Never use `New-Item ... -Force` on that key: it empties it and removes Slideshot.) Close PowerPoint completely and open it again.
Remove later: delete `comments-lab.xml` (Mac) or the registry value (Windows).

## 3. Test deck (make once, on a copy)
A deck of ~6 slides. In PowerPoint (Review → New Comment), as the "customer":
- slide 1: a comment on a **text selection** (select a word, then New Comment) with **2 replies**;
- slide 2: a comment on a **shape** (select a shape, New Comment), then **Resolve** it;
- slide 3: a comment on the **slide** (nothing selected);
- slides 4-6: no comments (the stand-in "designer slides").
Ideally a second person adds one reply, so there are two authors. Save.
Legacy comments: open the test file `spike-L.pptx` (made by the spike, one legacy comment).

## 4. Run (on Mac and on Windows; copy the log after each step and send it)
0. **Scan this file.** Should list slides 1-3 and say the ids match.
1. Select slide 1 → **Export the selected slide and look inside** (does a designer's slide file carry comments?).
2. Select slide 1 → **Insert a copy of the selected slide** (does `insertSlidesFromBase64` keep comments at all?). Look at the copy in the Comments pane. Undo afterwards.
3. Select slides 1 and 4 → **Run approach B**. Look at the new slide in the Comments pane: replies, names, photos, dates, the text marker. Repeat with 2 + 5 (resolved, shape) and 3 + 6 (slide-level). Then save, close, reopen: still there?
4. Reopen the clean test deck. Select 1 and 4 → **Run approach C**. A copy opens as a new presentation: a repair message? The comments on the new slide? Save the copy, close, reopen.
5. Timing: run **Scan** and **approach C** once on a big deck (~90 slides) and send the log.
