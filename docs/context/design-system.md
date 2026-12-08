# Design system and design sources

## Builder DS
- **Builder DS** is the design system behind Slideshot.
  - Figma file `QMbLblwBhRXTdJLRetSG6X`.
  - claude.ai artifact https://claude.ai/artifact/BPEn4Z5f3zEt41WXoEfRym. It's read-only; the Figma library plus Claude Code sync is the source of truth.
  - Code: `window.BuilderDS` (React 18) with Button, ButtonIcon, Tag, Banner, Field, Dropdown, Avatar, Badge, Checkbox, Switcher, Tabs, Menu, Tooltip, Icon…
- **Font:** Geist.
- **Tokens:**

| Use | Values |
|---|---|
| Text | title `#1A1F2E`, body `#454C63`, subtle `#6A7389` |
| Surfaces | canvas `#F7F9FC`, sunken `#EEF2F8`, line `#DDE4EE` |
| Brand | `#1C43A5` (icon `#2557D4`) |
| Status tints | success / warning / danger / information |

- The org default "The Lab Design System" is **not** used for Slideshot.

## Figma
Slideshot file `DHcyMFzra5Wi7o18Uy6fW0`.

| Node | What it is |
|---|---|
| 312:5223 | Panel states |
| 314:7804 | Change slide position |
| 156:8747 | Order card |
| 541:4724 | Content check (was Compare with original) |
| 585:6143 | Categories + location |
| 667:11057 | Striped progress bar |
| 672:11543 | Content check bar collapsed after a slide change |
| 1757:29779 | Final content check: checking (C8) |
| 1757:29838 | Final content check: differences (list card) |
| 1758:29986 | Final content check: all match |
| 1719:8845 | Review page › section "Revision": stage tag + dropdown, stage banners, carried-over slides, Add / edit revision dialog, New slides box, Remove revision |

## Copy rules
- **Product UI copy** is short and calm. No exclamation marks except "All done!".
- **Counts** use "x of y"; singular and plural are handled.
- **Ranges** are written short: `1–20`, `5, 12`.
- **Hide zero lines.**
- **Order IDs** always with "#": "#351265", "Order #351265" (Uda, 7–8 Dec 2026).
- **Stage-neutral wording** with `{stage}` (works for First Draft and every revision).

## Mockup canvases (claude.ai)
- Compare with original: https://claude.ai/artifact/RQ5DbJH3Bsp8r5j1oF5qhB
- Temporary DM: https://claude.ai/artifact/8jND78NTNB1eg5Da9ShvxB
- Compile in the customer's file: https://claude.ai/artifact/Vn9QM44MC7rtqSAUYwajRV
