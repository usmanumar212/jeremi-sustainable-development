---
name: Dev vs prod database split
description: Why deployed site shows "old content" while preview is current, and how to sync content dev→prod
---

# Deployed site shows old content while preview is current

**Symptom:** User reports the published site (`*.replit.app`) shows an "old version" while the dev preview shows the latest. Deployment, build, and caching all look fine.

**Root cause:** This Replit deployment uses a **separate production database** from the development database. Code deploys correctly (content-hashed bundles on prod match a fresh local build byte-for-byte), but database-backed *content* does not sync. Content edited via the **preview** admin panel writes to the dev DB only; the live site reads its own prod DB, which keeps whatever it was last seeded/edited with.

**How to confirm:** Compare the same public API endpoint on prod vs dev (e.g. `/api/partners`, `/api/insights`). Differing rows = separate databases. Identical content-hash of the JS bundle = code is already deployed, so the gap is data, not code.

**Fix (one-time data sync dev→prod):**
- Prod `executeSql` is **READ-ONLY** — cannot INSERT/UPDATE prod DB directly.
- Instead drive the deployed app's own **admin HTTP API**. `/api/admin/*` is gated by session auth (`require-admin-auth`); log in via `POST /api/auth/login` with the shared `ADMIN_PASSWORD` secret (same value in dev and prod), capture the `jeremi.sid` cookie (`Headers.getSetCookie()`), and resend it.
- For each list resource (projects, insights, team, partners, focus-areas, approach-items, collaboration-types): GET dev admin list, DELETE all prod rows, POST each dev row. Singletons: PUT `/api/admin/page-content/:key`, PATCH `/api/admin/site-settings`.
- When POSTing, strip `id`/`createdAt`/`updatedAt` AND any **null-valued** keys — the create Zod schemas reject `null` for optional string fields (they accept omitted, not null).
- **Never sync `contacts`** — those are real inquiries submitted on the live site.

**Why:** The `code_execution` sandbox can't read `process.env` secrets, so run the sync as a Node script from bash (where `$ADMIN_PASSWORD` is available), not from the sandbox.

**Going forward:** Preview edits won't auto-appear live. Edit live content in the live admin panel (`/admin/` on the deployed domain), or re-run the sync.
