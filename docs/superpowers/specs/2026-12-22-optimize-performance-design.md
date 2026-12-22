# Performance optimization design (2026-12-22)

## Intent

The production CRM feels slow. Diagnosis on the live deployment and build:

- Vercel Functions run in `iad1` (Washington, DC) while Supabase (`eu-west-1`, Ireland) is across the Atlantic. Each sequential auth/DB call pays ~80–100 ms RTT.
- `(app)/layout.tsx` calls `requireUser()` and every page then calls `requireManager()` / `requireUser()` again, so each page repeats `auth.getUser()` + profile query.
- `src/proxy.ts` calls `auth.getUser()` on every matched request (including prefetches).
- `/analytics` and `/simulation` load Recharts: ~143 KB gzip client JS vs ~23 KB on other pages.
- `Geist_Mono` is loaded/preloaded in the root layout but unused.

Goal: reduce server wait and initial JS without changing UI, features, roles, or data model.

Non-goals: redesign, SQL RPC/aggregation rewrite, replacing Recharts with custom SVG charts, dictionary splitting.

## Approaches considered

1. **Server latency + light front-end (chosen)** — put functions next to Supabase, stop duplicate auth/profile work, verify JWTs locally, defer chart JS, drop unused font.
2. Front-end bundle only — helps analytics/initial load but leaves cross-Atlantic query latency.
3. Deep optimization — also rewrite dashboard/analytics SQL and charts; larger scope, deferred.

## Changes

- `vercel.json`: `"regions": ["dub1"]` (Dublin, next to Supabase `eu-west-1`). If the Hobby deployment rejects `dub1`, fall back to `fra1`.
- `src/lib/auth.ts`: cache `getCurrentProfile` per request with React `cache()` so layout and page share one lookup; use `getClaims()` (project uses ES256 signing keys) to verify the session without a network round trip where sufficient, keeping existing `requireUser` / `requireManager` / `requireAdmin` behavior and redirects.
- `src/proxy.ts`: verify session via `getClaims()` instead of `getUser()`, keeping cookie refresh and redirects.
- `src/app/layout.tsx` + `src/app/globals.css`: remove unused `Geist_Mono` font loading and font-mono token.
- Analytics/Simulation charts: introduce a client lazy wrapper using `next/dynamic` with `ssr: false` and a fixed-height skeleton so Recharts loads after initial paint without layout shift.

## Verification

- `npm run lint` and `npm run build`.
- Local browser QA with the existing mock Supabase for admin/manager/employee routes and charts.
- Deploy to production; confirm function region is `dub1` via `vercel inspect` / `x-vercel-id`, compare warm TTFB for public and authenticated-ish requests, and confirm charts render after lazy load.
