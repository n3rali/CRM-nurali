# Testing and Verification

## What was run

### 1. Lint

```bash
npm run lint
```

Result: **passed** with no warnings or errors.

### 2. Production build and TypeScript

```bash
npm run build
```

Result: **passed**. Next.js 16.5.3 compiled successfully and TypeScript checking passed. All 20 routes are dynamic (server-rendered on demand) with `proxy.ts` active.

### 3. Unauthenticated runtime smoke tests

Production server (`npm run build && PORT=3010 npm run start`) tested with `curl`:

| Request | Result |
|---|---|
| `GET /` without session | `307` → `http://localhost:3010/login` |
| `GET /dashboard` without session | `307` → `/login?next=%2Fdashboard` |
| `GET /customers?q=test` without session | `307` → `/login?next=%2Fcustomers%3Fq%3Dtest` |
| `GET /login` (default) | `200`, `<html lang="kk">`, heading “Кіру” |
| `GET /login` with `Cookie: locale=ru` | `200`, `<html lang="ru">`, heading “Войти” |
| `GET /register`, `/forgot-password`, `/reset-password` | `200` |

### 4. Migration validation in embedded PostgreSQL

The full migration SQL was executed in **PGlite** (PostgreSQL compiled to WebAssembly) with a stub `auth.users` table, `auth.uid()` reading a test JWT claim setting, and `anon` / `authenticated` roles. The `create extension pgcrypto` line was omitted for PGlite; built-in `gen_random_uuid()` was used.

Result: **33 passed, 0 failed.**

Covered cases:

- **Signup trigger:** creates profile with default role `manager`, `locale = 'kk'`, `is_active = true`, copies `full_name` and `email`.
- **Last-admin guard:**
  - sole active admin cannot demote self,
  - sole active admin cannot deactivate self,
  - admin can demote when another active admin exists,
  - cannot deactivate last active admin when the other admin is inactive,
  - deleting an admin is allowed when another active admin remains,
  - deleting the last active admin fails,
  - failed statements roll back cleanly.
- **Deal timestamp trigger:** new deal has null `closed_at`; completed deal on insert gets `closed_at`; reopening clears `closed_at`.
- **Task timestamp trigger:** completed task on insert gets `completed_at`; reopening clears it.
- **RLS as manager:**
  - sees only own deals and tasks,
  - cannot update another manager's deal or task (0 affected rows),
  - cannot create a deal assigned to someone else (RLS violation),
  - cannot promote self to admin (RLS violation),
  - can list profiles for assignment and sees shared customers,
  - can update own name and locale.
- **Customer soft-delete guard:**
  - blocked with `CUSTOMER_HAS_ACTIVE_DEALS` while an active deal owned by a **different** manager exists (proves the `SECURITY DEFINER` trigger sees past RLS),
  - succeeds after all deals are closed,
  - hard delete of a customer by a manager affects 0 rows.
- **Admin RLS:** sees all deals and tasks; can update any deal and any profile.
- **Deactivated user:** sees no deals and no tasks.

### 5. Cloud Supabase and production hosting

Cloud setup completed via Supabase CLI and Vercel CLI:

- Migration applied to project `njyecmalqoejorzccvxr`; verification query returned:
  - tables: `customer_interactions`, `customers`, `deals`, `profiles`, `tasks`;
  - RLS enabled on all five tables;
  - 18 policies and 8 public triggers created.
- `GET /rest/v1/profiles` with the publishable key and no user session returns `401` (`permission denied for table profiles`), confirming `anon` has no table access.
- One confirmed auth user existed before migration (`nuraliazamatuly90@gmail.com`); profile was backfilled and promoted to active `admin`.
- Supabase Auth config pushed with `supabase config push`:
  - **Site URL:** `https://crm-nurali.vercel.app`
  - **Redirect URLs:** `https://crm-nurali.vercel.app/auth/callback`, `https://crm-nurali-*-nurali0330nurs-projects.vercel.app/auth/callback`, `http://localhost:3000/auth/callback`
  - `supabase config diff` reports no remaining differences.
- Vercel project `crm-nurali` linked to GitHub `n3rali/CRM-nurali` (`main`), env vars set for Production/Preview/Development, production deployment ready at <https://crm-nurali.vercel.app>.
- Production smoke test:
  - `/` → `307 /login`;
  - `/dashboard`, `/analytics`, `/admin/users` → `307 /login?next=...`;
  - `/login`, `/register`, `/forgot-password`, `/reset-password` → `200`;
  - default login page has `<html lang="kk">` and heading “Кіру”.

### Not run

- Authenticated browser end-to-end tests on the live cloud database (no account password was used by automation; run the checklist below after logging in).
- Browser-based visual/accessibility testing (no browser automation installed; layout was built responsively but not screenshot-tested).
- Email delivery tests for confirmation and password recovery emails.
- Optional Module 8 features.

## Manual end-to-end checklist (live production)

### Auth

- [ ] Register with email confirmation disabled (or confirm via email) → lands on `/dashboard`, profile role is `manager`.
- [ ] Login with valid credentials → `/dashboard`; invalid credentials show localized error.
- [ ] Login with deactivated account → signed out, inactive-account message.
- [ ] Forgot password → email link → `/reset-password` → new password works; old password fails.
- [ ] Logout → protected routes redirect to `/login`.
- [ ] While signed in, `/login` and `/register` redirect to `/dashboard`.

### Customers

- [ ] Create individual and company customers; required name validation rejects empty name.
- [ ] Invalid email rejected; overly long phone/notes rejected.
- [ ] Search by name/email/phone; filter by type; clear filters.
- [ ] Customer detail shows only non-deleted customer data, related deals, and interactions.
- [ ] Add interaction of each type; newest appears first.
- [ ] Soft-delete customer with no active deals → disappears from list; deals/history preserved in DB.
- [ ] Soft-delete customer with an active deal (own or another manager's) → blocked with localized error.
- [ ] Deleted customer's edit/detail URL returns 404.

### Deals

- [ ] Admin creates a deal and assigns any active manager; required manager/customer selection enforced.
- [ ] Manager creates a deal → assigned to self; manager selector hidden.
- [ ] Manager cannot open/edit another manager's deal.
- [ ] Edit deal updates title/amount/customer/status/manager; amount negative rejected.
- [ ] Completed or cancelled deal gets `closed_at`; moving back to an active status clears it.
- [ ] Delete deal works for owner or admin and redirects to `/deals`.
- [ ] Filters by status and customer work.

### Kanban

- [ ] Five columns render with counts and cards (title, customer, amount, manager).
- [ ] Drag card to another column updates status in the database and optimistically in the UI.
- [ ] Per-card `<select>` changes status using the keyboard.
- [ ] On a forced failure (e.g., offline or unauthorized), card rolls back to its previous column and an error message appears.

### Tasks

- [ ] Create task with/without due date; priority select validates enum.
- [ ] Admin can assign any active user; manager only self.
- [ ] Toggle completed sets `completed_at`; reopening clears it.
- [ ] Overdue incomplete tasks are highlighted and filterable.
- [ ] Edit/delete work for owner or admin; manager cannot edit another user's task.

### Analytics and dashboard

- [ ] Dashboard totals match DB counts within role scope.
- [ ] Recent deals show 5 newest accessible deals; upcoming tasks show open tasks ordered by due date.
- [ ] Analytics total customers, active deals, active pipeline value, completed deals count match DB.
- [ ] Monthly chart groups completed deals by `closed_at` month.
- [ ] Status chart counts all five statuses.
- [ ] Manager sees only own deals in analytics; admin sees manager performance table.

### Admin

- [ ] Only admin sees Administration link and opens `/admin/users`.
- [ ] Manager visiting `/admin/users` is redirected to `/dashboard`.
- [ ] Change manager → admin and back; changes persist.
- [ ] Deactivate a manager → that manager cannot log in and sees no rows if they had a session.
- [ ] Self-demote/self-deactivate controls are hidden; action refuses if forced.
- [ ] Demoting/deactivating the last active admin is blocked by both action and DB trigger.
- [ ] System totals reflect actual counts.

### Settings and localization

- [ ] Update full name → header updates after save.
- [ ] Change locale in settings → profile locale and cookie updated; UI language changes.
- [ ] Header switcher toggles language on all pages, including auth pages.
- [ ] Password update validates min 6 chars and matching confirmation; new password logs in after re-auth.

### Responsive and errors

- [ ] At 375px width, sidebar is hidden behind hamburger; overlay closes sidebar.
- [ ] Tables scroll horizontally without breaking layout.
- [ ] Unknown route renders localized 404 page.
- [ ] Unknown customer/deal/task UUID renders 404.
- [ ] Simulated server error renders error boundary with retry button.

## Security spot checks

- [ ] With a manager JWT, call Supabase REST directly:
  - `GET /rest/v1/deals?select=*` returns only that manager's deals.
  - `GET /rest/v1/tasks?select=*` returns only that manager's tasks.
  - `PATCH /rest/v1/profiles?id=eq.<own-id>` with `{"role":"admin"}` fails RLS.
  - `POST /rest/v1/deals` with another manager's `manager_id` fails RLS.
- [ ] `GET /rest/v1/customers` with publishable key and **no** Authorization header returns permission denied / empty, not rows.
- [ ] `service_role` key does not appear anywhere in the repository or client bundle.
