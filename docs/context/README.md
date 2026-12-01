# Slideshot: context pack

Read this first. These files hold what's been built and decided, so a new chat doesn't need the whole history.

## Who and how
- **Uda** (senior product designer, 24Slides) builds Slideshot without a dev team: Claude writes the code, Uda designs in Figma and decides.
- Uda writes in **Indonesian**; answer in Indonesian. **All product UI copy is English.**
- **Split of work:** design and decisions happen in this chat (claude.ai Project "Slideshot"); code happens in **Claude Code** (VSCode, `~/Slide-preview-automation`).
- **Hand-offs:** a spec file (`docs/specs/*.md`) or a short English prompt Uda pastes into Claude Code.
- **Never commit or push** without Uda saying so.
- **Apply Figma exactly:** measure, use the real icons, and flag conflicts instead of guessing.
- **Keep the add-in light:** nothing runs in the background, and nothing blocks sending.

## Files
| File | What's in it |
|---|---|
| `context/product-overview.md` | What Slideshot is, users, the end-to-end flow, pilot status |
| `context/design-system.md` | Builder DS, Figma files, copy rules, mockup links |
| `context/technical-context.md` | Repo, files, Supabase, auth, install, dev tools |
| `context/features/*.md` | One file per feature: how it works today and what's decided |
| `context/decisions/design-decisions.md` | Decisions already made (don't reopen without reason) |
| `context/decisions/pending-decisions.md` | Open questions, backlog, known bugs |

When something new is decided, update the matching feature file and `design-decisions.md`.
