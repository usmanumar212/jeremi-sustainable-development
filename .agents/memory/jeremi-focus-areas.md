---
name: Jeremi focus areas & removed content
description: Which service focus areas Jeremi offers, and how removed (energy/agro) content is hidden
---

# Jeremi focus areas

Jeremi's active service focus areas are **Green Cities, Sustainable Real Estate, Green Infrastructure, and Advisory** — **no longer Energy Transition or Agro-Industrialisation**.

**Why:** The client dropped Energy Transition and Agro-Industrialisation as offered focus areas during a content pass. General "renewable/solar" mentions inside green-city descriptions are fine; dedicated energy/agro offerings are not.

**How removed content is handled:** It is **unpublished, not deleted**, via the `published`/`active` flags (public API endpoints filter on these). This applies to insight articles, `approach_items` (About page cards, which render from the DB via `useListApproachItems`), and the Maigatari Agro-Industrial **project**. Done in **both** dev and prod DBs (prod via the admin HTTP API — see `dev-prod-database-split.md`). To fully delete later, the team can remove them in the admin panel.

**Gotcha:** `collaboration_types` (partnerships) and `approach_items` carry no `sdgs`/`body` columns; those values live in frontend hardcoded fallbacks. When the CMS table is non-empty the API path wins and drops the hardcoded SDG/body — so SDG badges on partnerships only show while that table is empty.
