# Jeremi Sustainable Development Company

A full-stack website and admin CMS for Jeremi Sustainable Development Company — a Nigerian sustainable development company focused on real estate, urban transformation, industrial ecosystems, and future-ready communities across Africa.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080, path `/api`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + TanStack Query + Wouter

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks (used by frontends)
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas (used by API server for validation)
- `lib/db/src/schema/` — Drizzle ORM table definitions (projects, insights, team, partners, contacts)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/jeremi-website/src/` — Public-facing website (served at `/`)
- `artifacts/jeremi-admin/src/` — Admin CMS panel (served at `/admin/`)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks (frontend) + Zod schemas (backend). Never hand-write types the codegen already produces.
- All admin endpoints are under `/api/admin/*` — no authentication yet (planned for a future iteration).
- Both frontends use the same `@workspace/api-client-react` package for all data fetching.
- Insights, projects, team, partners all have `sort_order` and `published`/`active` flags for content management.
- The API server uses `pino` for structured logging via `req.log` in handlers — never `console.log`.

## Product

**Public website** (`/`): Cinematic, premium marketing site with a strong African identity. Pages: Home, About, Projects, Project Detail, Sustainability & Innovation, Partnerships & Investment, Insights, Insight Detail, Contact.

**Admin CMS** (`/admin/`): Internal content management panel for Jeremi's team. Dashboard with live stats, full CRUD for Projects, Insights, Team, Partners, and a Contacts inbox.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after any change to `lib/api-spec/openapi.yaml`.
- Do not run `pnpm dev` at the workspace root — use `restart_workflow` instead.
- DB seeding: use PostgreSQL `INTERVAL` syntax as `'30 days'::interval` (not `INTERVAL '30 days'` as a double-quoted string inside executeSql).
- The API server `dev` script builds first then starts, so changes need a workflow restart to take effect.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
