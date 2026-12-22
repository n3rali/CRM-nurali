# Architecture

## Overview

The CRM is a Next.js App Router application backed by Supabase. Pages are React Server Components that read from Supabase with the request-scoped session. Mutations are Next.js Server Actions that validate input, call Supabase as the signed-in user, revalidate affected paths, and redirect or return a typed `ActionState`.

```
Browser
  │  HTML / forms / RSC payload
  ▼
Next.js (Vercel or local)
  ├─ src/proxy.ts ........ refresh Supabase session cookie, protect routes
  ├─ Server Components ... read data through @supabase/ssr server client
  └─ Server Actions ...... validate, authorize, mutate, revalidate
        │  user JWT in cookies
        ▼
Supabase
  ├─ Auth ................ email/password sessions, recovery
  └─ PostgreSQL .......... tables, triggers, RLS policies
```

## Key decisions

| Decision | Reason |
|---|---|
| Next.js App Router + Server Actions | Keeps authorization and database calls on the server without maintaining a separate API layer. |
| Supabase Auth with `@supabase/ssr` | Cookie-based sessions work across Server Components, Server Actions, and the `proxy.ts` session refresh. |
| `src/proxy.ts` | Next.js 16 replaces `middleware.ts` with `proxy.ts`. It refreshes sessions and redirects unauthenticated requests to `/login?next=...`. |
| RLS + server-side checks | Defense in depth: managers cannot read or mutate other managers' deals/tasks even through direct Supabase REST calls; actions also enforce role rules and return localized errors. |
| `SECURITY DEFINER` DB helpers | `current_user_role()`, `is_admin()`, and guard triggers avoid recursive RLS evaluation on `profiles` and let integrity triggers inspect all rows. |
| Centralized dictionaries | Every visible label exists in both `kk` and `ru`; the default locale is `kk`. `Dictionary` is derived from the Kazakh dictionary so TypeScript enforces matching shapes. |
| Soft-delete customers | Preserves deal and interaction history. `deleted_at` filters lists/details while the DB trigger blocks archival when active deals exist. |

## Directory map

```
src/
  app/
    layout.tsx                  root layout, Geist fonts (Latin + Cyrillic), <html lang>
    page.tsx                    redirects to /dashboard
    error.tsx                   client error boundary reading locale cookie
    not-found.tsx               404 page
    auth/callback/route.ts      exchanges PKCE code for a session
    (auth)/                     public auth pages + locale switcher
    (app)/                      protected pages; layout loads requireUser()
      layout.tsx                renders AppShell with real profile and role
      loading.tsx               route loading state
      dashboard/                metrics, recent deals, upcoming tasks
      customers/                list/search/filter, detail, new, edit
      deals/                    list/filter, new, edit + delete
      kanban/                   deal pipeline board
      tasks/                    list/filter, new, edit + delete
      analytics/                charts + manager performance
      admin/users/              admin-only user management
      settings/                 profile/language/password forms
  components/
    ui/                         Button, Card, Input, Select, Textarea, Badge,
                                StatusBadge, StatCard, PageHeader, EmptyState,
                                FormField, ActionForm, ConfirmActionForm, LoadingBlock
    layout/                     AppShell, Sidebar, Header, LocaleSwitcher
    customers|deals|tasks/      entity forms
    kanban/                     KanbanBoard (client component)
    analytics/                  AnalyticsCharts (client component, Recharts)
  lib/
    actions/                    auth, customers, deals, tasks, admin, settings
    supabase/                   config, browser client, server client
    i18n/                       dictionaries and locale helpers
    auth.ts                     getCurrentProfile, requireUser, requireAdmin
    format.ts                   date/time/money formatters, isOverdue
    types.ts                    shared types, enums, ActionState
    validation.ts               string/email/UUID/date parsing
  proxy.ts                      session refresh + route guard
```

## Roles and permissions

| Capability | Admin | Manager | Employee | Unauthenticated |
|---|---:|---:|---:|---:|
| View/edit customers, add interactions | Yes | Yes | No (redirect `/kanban`) | No |
| Delete (soft-delete) customers | Yes | No | No | No |
| View deals | All | Own only | Own only (read-only) | No |
| Create/edit deals | Any manager | Own, always assigned to self | No | No |
| Delete deals | Yes | No | No | No |
| Move deal on Kanban | All | Own only | No (read-only board) | No |
| View tasks | All | Own only | Own only | No |
| Create/edit/toggle tasks | Any active user | Own, assigned to self | Own, assigned to self | No |
| Delete tasks | Yes | No | No | No |
| View analytics | All + manager table | Own deals/tasks, shared customer count | No (redirect `/kanban`) | No |
| Open `/admin/users` | Yes | No (redirect `/dashboard`) | No (redirect `/kanban`) | No |
| Change roles / activate / deactivate | Yes, except removing or deactivating own access and last active admin | No | No | No |
| Settings | Own profile/password | Own profile/password | No (redirect `/kanban`) | No |

Inactive users (`profiles.is_active = false`) are signed out by `requireUser()` and cannot read or mutate data because RLS helpers require an active profile.

## Request and mutation flow

### Authentication

1. `src/proxy.ts` calls `supabase.auth.getUser()` and refreshes cookies on each matched request.
2. No session on a non-public path → redirect to `/login?next=<path + query>`.
3. Signed-in session visiting `/login` or `/register` → redirect to the role home (`/kanban` for `employee`, `/dashboard` otherwise).
4. The `(app)` layout calls `requireUser()`: missing user → `/login`; missing/inactive profile → sign out and `/login?error=inactive`. The sidebar shows only Kanban and Tasks to employees.
5. `requireManager()` redirects employees to `/kanban` (customers, deals, analytics, simulation, settings); `requireAdmin()` redirects non-admins for `/admin/users`.
6. `loginAction` verifies credentials, loads the profile, refuses inactive accounts, and redirects to the sanitized `next` path (`/...`, not protocol-relative) or `roleHome(role)`.
7. `registerAction` calls `signUp` with `full_name` metadata; the `handle_new_user` trigger creates a `manager` profile.
8. Password recovery emails redirect to `/auth/callback?next=/reset-password`; the callback exchanges the code and the reset page calls `updateUser({ password })`, then signs out and returns to login.

### Server Actions

All mutations in `src/lib/actions/*`:

- call `requireUser()`, `requireManager()`, or `requireAdmin()` as appropriate, and actions reject employees for customer/deal mutations,
- validate required fields, lengths, email format, enums, UUIDs, and amounts on the server,
- use `.eq("id", ...)` updates/deletes guarded by RLS,
- call `revalidatePath` for affected pages,
- return `{ ok: false, error }` for validation/DB errors or `{ ok: true, message? }` for inline results,
- redirect after successful create/update/delete from full-page forms.

`ActionForm` and `ConfirmActionForm` are client components built on `useActionState` + `useFormStatus`; they show pending labels, inline errors, success messages, and optional confirmation dialogs.

## Module implementation notes

### Customers

- `/customers` filters `deleted_at is null`, supports escaped `ilike` search on name/email/phone, and a type filter.
- `/customers/[id]` shows profile data, related deals (scoped by RLS for managers), the interaction timeline, and an add-interaction form.
- Delete action is admin-only in the UI and server action; it counts active deals, returns a localized blocked message if any exist, and otherwise sets `deleted_at`. The `customers_guard_delete` trigger enforces the same rule regardless of RLS visibility.

### Deals and Kanban

- Deal forms fetch active customers (all customers on edit, including soft-deleted, so existing references stay intact) and active profiles for admin assignment selects.
- Managers cannot choose another manager; actions force `manager_id = auth.uid()` and reject edits to deals they do not own. Admins can assign any profile and are the only role that can delete deals.
- `deals_handle_status` sets `closed_at = now()` for `completed`/`cancelled` and clears it for active statuses.
- `KanbanBoard` groups deals by status, uses `@dnd-kit/core` pointer/touch sensors with drag distance/delay, and renders a per-card native `<select>` as a keyboard-accessible alternative. For employees (`canEdit = false`) drag handles and status selects are hidden and `updateDealStatusAction` rejects the call, so the board is read-only.
- Moving a card updates local state optimistically, calls `updateDealStatusAction`, and rolls back the card on failure while showing the localized error.

### Tasks

- List filters by status (`pending`, `completed`, `overdue`), priority, and assignee (admin only).
- Overdue is computed with `isOverdue(due_at, is_completed)` and highlighted in the list and dashboard.
- `tasks_handle_completion` sets/clears `completed_at`; toggle buttons post `id` and `isCompleted`.
- Employees and managers work on their own tasks (assignee forced to self); deleting tasks is admin-only in the UI, actions, and RLS policy.

### Analytics

- Data is read from Supabase in the page; no hardcoded metrics.
- Monthly sales group completed deals by `closed_at` month.
- Status counts cover all five statuses.
- Manager performance is computed from loaded deals and shown to admins only.
- Recharts renders the monthly bar chart and horizontal status chart in a client component.

### Admin users

- `requireAdmin()` guards the page and every admin action.
- Actions check the current active-admin count before demoting/deactivating an admin and block self-demotion/self-deactivation.
- The `profiles_guard_last_admin` DB trigger enforces the last-active-admin invariant even if the API is called directly.

### Settings and i18n

- `getLocale()` reads the `locale` cookie and defaults to `kk`; dictionaries are statically imported for both languages.
- Header/auth `LocaleSwitcher` updates the cookie and refreshes the router.
- Settings persists `full_name` and `locale` to `profiles`, updates the cookie, and revalidates the layout.
- All server-visible text comes from dictionaries; HTML `lang` follows the active locale.

## Known limitations and deferred scope

- Optional Module 8 items (Excel export, Telegram, dark/light theme, activity log) are not implemented.
- Date/time values from `datetime-local` are parsed and formatted in the server timezone, so overdue timing is timezone-dependent; display remains consistent with the entered wall-clock time.
- `LocaleSwitcher` changes the cookie for the current browser; persisting the locale to the profile happens only from Settings.
- Authenticated cloud end-to-end testing is pending a manual login smoke test with the account owner's credentials. Schema, RLS, triggers, production routing, and hosting are verified. See `docs/TESTING.md`.
