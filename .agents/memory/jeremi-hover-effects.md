---
name: Jeremi website hover-word effects
description: Intended heading-hover behavior (highlight-only) and where the two render paths live
---

# Heading hover effect (jeremi-website)

**Invariant:** hovering a highlighted word shows ONLY a colored highlight pill. No
flying image/icon bubbles, no horizontal word-shift. Reference = the home hero.

**Why:** user repeatedly rejected the image-burst + word-shift behavior; only the
color pill is wanted.

**Two render paths to know about:**
1. Shared `src/components/hover-word.tsx` (`HoverWord`) — used by most headings via
   `editable-heading.tsx` `renderHeadingWithHovers`.
2. About page has its OWN `InteractiveHeading` + `WORD_CONFIG` in `src/pages/about.tsx`
   — it does NOT go through HoverWord, so it must be checked/changed separately.

**How to apply:** any new heading hover must use the color-pill only. If a heading
ever shows bubbles again, check the About `InteractiveHeading` path separately from
the shared `HoverWord`.

**Troubleshooting:** when the preview keeps showing bubbles after a correct code
change, suspect a stale dev bundle — restart `artifacts/jeremi-website: web` and
hard-refresh. `before-you-build.tsx` `.items` are unrelated checklist data — never
touch them when working on hover effects.
