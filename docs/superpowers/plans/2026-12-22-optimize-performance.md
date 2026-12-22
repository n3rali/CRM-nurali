# Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut production CRM page latency and initial chart JS without changing UI, roles, or data.

**Architecture:** Deploy Vercel Functions in `dub1` next to Supabase `eu-west-1`; verify sessions locally with `getClaims()` and share the profile lookup per request via React `cache()`; lazy-load Recharts on Analytics/Simulation; remove the unused Geist Mono font.

**Tech Stack:** Next.js 16.5.3, React 19.3.1, @supabase/ssr 0.12.7, Vercel Functions, Recharts 3.

**Spec:** `docs/superpowers/specs/2026-12-22-optimize-performance-design.md`

## Global Constraints

- Keep existing role behavior and redirects for admin/manager/employee.
- No DB migrations, no new dependencies, no visual redesign.
- Verification is `npm run lint`, `npm run build`, mock browser QA, and production deploy checks (no unit test runner in repo).

## Review Focus

- `getClaims()` must still reject expired/absent sessions and preserve cookie refresh in `src/proxy.ts`; redirect behavior for unauthenticated, admin, manager, employee must stay identical.
- Cached `getCurrentProfile()` must not leak a profile between requests; React `cache()` is per-request only.
- Lazy charts must not cause layout shift or blank areas on Analytics/Simulation.

---

### Task 1: Server latency (region + auth caching)

**Files:**
- Create: `vercel.json`
- Modify: `src/lib/auth.ts`, `src/proxy.ts`

**Interfaces:**
- Consumes: `createClient()`, `roleHome(role)`, existing `Profile`/`UserRole` types.
- Produces: same `getCurrentProfile()`, `requireUser()`, `requireManager()`, `requireAdmin()` signatures; `getCurrentProfile` cached per request.

- [ ] **Step 1: Add `vercel.json` with `"regions": ["dub1"]`** (fallback to `fra1` only if Vercel rejects `dub1` for the plan).
- [ ] **Step 2: In `src/lib/auth.ts`**, import `cache` from `react`, wrap `getCurrentProfile` with `cache(async () => ...)`, and replace `supabase.auth.getUser()` with `supabase.auth.getClaims()`; derive `user` as `{ id: claims.sub, email: claims.email ?? "" }` or equivalent minimal shape used by callers, keeping `profile` lookup and redirects unchanged.
- [ ] **Step 3: In `src/proxy.ts`**, replace `getUser()` with `getClaims()`; treat a valid `claims.sub` as signed-in; keep cookie `setAll` and all redirects unchanged.
- [ ] **Step 4: Verify `npm run lint` and `npm run build`** pass.
- [ ] **Step 5: Commit** (`perf: move functions to dub1 and dedupe auth lookups`).

### Task 2: Front-end trims (font + lazy charts)

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/(app)/analytics/page.tsx`, `src/app/(app)/simulation/page.tsx`
- Create: `src/components/analytics/LazyAnalyticsCharts.tsx`

**Interfaces:**
- Consumes: existing `AnalyticsCharts` props (`monthly`, `statusData`, `dictionary`; check exact props for Simulation usage).
- Produces: `LazyAnalyticsCharts` with the same props as `AnalyticsCharts`.

- [ ] **Step 1: Remove `Geist_Mono`** import/const/class from root layout and the `--font-mono` mapping in `globals.css` (nothing uses `font-mono` outside a comment).
- [ ] **Step 2: Create `LazyAnalyticsCharts.tsx`** (`"use client"`) using `next/dynamic(() => import("./AnalyticsCharts").then((m) => m.AnalyticsCharts), { ssr: false, loading: ... })`; loading skeleton has a fixed min height matching chart area to avoid layout shift.
- [ ] **Step 3: Swap `AnalyticsCharts` imports** in Analytics and Simulation pages to `LazyAnalyticsCharts`; verify Simulation passes the props it actually uses.
- [ ] **Step 4: Verify `npm run lint` and `npm run build`** pass; confirm Analytics chunk no longer loads Recharts on initial route JS (or chunk appears as lazy chunk).
- [ ] **Step 5: Commit** (`perf: drop unused mono font and defer chart JS`).

### Task 3: Verification and production deploy

**Files:** none (QA/deploy only).

- [ ] **Step 1: Recreate local mock QA** (mock Supabase on 54329, `next dev -p 3100`, headless Chromium CDP) and verify admin/manager/employee routes still redirect correctly, employee Kanban read-only, manager deletes hidden, and `/analytics` charts render after load.
- [ ] **Step 2: Deploy** with `npx vercel --prod --yes`; confirm deployment succeeds with region `dub1` (inspect project/deployment or `x-vercel-id`).
- [ ] **Step 3: Measure** warm TTFB for `/login` and fake-session `/dashboard`, and compare auth/DB request count if visible; confirm no regression.
- [ ] **Step 4: Stop local QA processes** and report results + remaining risk (no real credential E2E).
