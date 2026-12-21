# Deployment Guide

Target setup: **Vercel** for Next.js and **Supabase** for Auth + PostgreSQL.

**Current deployment:** <https://crm-nurali.vercel.app> (Vercel project `crm-nurali`, GitHub `n3rali/CRM-nurali`, branch `main`; Supabase project ref `njyecmalqoejorzccvxr`).

## 1. Supabase project setup

### 1.1 Environment values

In Supabase Dashboard → **Project Settings** → **API** (or **Connect**), copy:

- Project URL → `NEXT_PUBLIC_SUPABASE_URL`
- Publishable/anon key → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never put the `service_role` / secret key in the Next.js app or in `NEXT_PUBLIC_*` variables. The app does not need it.

### 1.2 Apply the database migration

1. Open **SQL Editor** → **New query**.
2. Paste the full contents of `supabase/migrations/20261221000001_init_schema.sql`.
3. Run it and confirm success.
4. Run the verification queries from [DATABASE.md](DATABASE.md#applying-the-migration).

### 1.3 Auth URL configuration

In **Authentication** → **URL Configuration**:

- **Site URL**
  - Local: `http://localhost:3000`
  - Production (current): `https://crm-nurali.vercel.app`
- **Redirect URLs** — add all:
  - `https://crm-nurali.vercel.app/auth/callback`
  - `https://crm-nurali-*-nurali0330nurs-projects.vercel.app/auth/callback` (preview deployments)
  - `http://localhost:3000/auth/callback`

Current project URLs are configured and verified (`supabase config diff` is clean).

If Supabase rejects the callback URL because of query parameters, add a wildcard pattern such as `https://<your-vercel-domain>/auth/callback**`.

### 1.4 Email confirmation

By default Supabase requires email confirmation:

- Registration shows “check your email” and creates the profile only after the auth user exists.
- For local demo/testing, you may disable **Confirm email** under **Authentication → Providers → Email**.
- For production, keep confirmation enabled and make sure the redirect URL above is allow-listed.

### 1.5 First administrator

After the migration:

1. Create a user via `/register` and confirm the email (or add a confirmed user in **Authentication → Users**).
2. Run in SQL Editor:

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

New registrations always become `manager`.

## 2. Local development

```bash
npm install
cp .env.example .env.local
# set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Check before committing changes:

```bash
npm run lint
npm run build
```

`.env.local` is ignored by git (`.env*` in `.gitignore`, with `.env.example` allowed).

## 3. Deploy to Vercel

1. Push the repository to GitHub (`https://github.com/n3rali/CRM-nurali.git`).
2. In Vercel: **Add New → Project** → import the repository.
3. Framework preset: **Next.js** (defaults work; `npm run build` is the build command).
4. Add environment variables for Production, Preview, and Development:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
5. Deploy.
6. Copy the production domain into Supabase **Site URL** and **Redirect URLs** (step 1.3).
7. Optionally redeploy after updating Supabase URL settings so auth redirects use the final domain.

`NEXT_PUBLIC_SITE_URL` is optional; auth email redirects use the request `origin`/`host` headers and fall back to `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000`.

## 4. Post-deployment smoke test

### Unauthenticated

- [ ] `/` redirects to `/login`.
- [ ] `/dashboard`, `/customers`, `/deals`, `/tasks`, `/analytics`, `/admin/users`, `/settings` redirect to `/login?next=...`.
- [ ] `/login`, `/register`, `/forgot-password`, `/reset-password` load.
- [ ] Language switcher toggles Kazakh ↔ Russian and `<html lang>` changes.
- [ ] Login page shows “inactive account” message for a deactivated user after they attempt access.

### Authentication

- [ ] Register a new user → profile is created with role `manager`.
- [ ] Confirm email (if enabled) → callback redirects to `/dashboard`.
- [ ] Login works; wrong credentials show localized error.
- [ ] Forgot password sends a reset email → callback → `/reset-password` → password updated → login with new password.
- [ ] Logout returns to `/login` and protected routes are inaccessible.

### Manager role

- [ ] Sidebar does not show Administration.
- [ ] `/admin/users` redirects to `/dashboard`.
- [ ] Sees all customers, can create/edit, can add interactions.
- [ ] Cannot soft-delete a customer with any active deal (including another manager's active deal) — blocked message shown.
- [ ] Sees only own deals and own tasks.
- [ ] Cannot open another manager's deal/task edit URL (404).
- [ ] Creating a deal/task assigns to self and hides manager/assignee selector.
- [ ] Kanban drag between columns updates status; simulated failure rolls back and shows error.
- [ ] Directly calling the REST API with a manager JWT cannot read or modify another manager's deal/task.

### Admin role

- [ ] Sees all deals, tasks, and analytics including manager performance.
- [ ] Can create deals/tasks for any active user.
- [ ] `/admin/users` lists profiles, changes role, activates/deactivates users.
- [ ] Cannot demote or deactivate self.
- [ ] Cannot remove or deactivate the last active admin (blocked message).
- [ ] System totals show real counts.

### CRM data checks

- [ ] Customer search matches name/email/phone; type filter works.
- [ ] Customer details show related deals and interaction timeline.
- [ ] Completed/cancelled deal has `closed_at` set; moving back to an active status clears it.
- [ ] Deal amount validation rejects negatives and non-numbers.
- [ ] Task completion sets/clears `completed_at`.
- [ ] Overdue tasks are highlighted on `/tasks` and dashboard.
- [ ] Analytics numbers match actual database rows.
- [ ] Mobile layout at ~375px shows hamburger sidebar; tables scroll horizontally.

## 5. Rollback and recovery

- App rollback: Vercel → Deployments → promote a previous deployment (no DB changes required).
- Database: the migration is additive/idempotent and should not destroy existing data. If a full reset is required in a disposable environment, drop the five public tables and enums and re-run the migration. Do **not** drop `profiles`/`auth.users` in a live environment without exporting data first.
- If a migration run partially fails in SQL Editor, the editor executes the file as a batch; fix the reported statement and re-run the whole idempotent file.

## 6. Security checklist

- [ ] `.env.local` and `.vercel` are git-ignored; only `.env.example` is committed.
- [ ] No secret/service-role keys in client code or repository history.
- [ ] RLS enabled on all five tables; verification query returns `true` for all rows.
- [ ] First admin promoted manually; public signup cannot choose a role.
- [ ] Supabase Auth redirect URLs restricted to your domain(s).
- [ ] Email confirmation enabled for production.
- [ ] Password minimum length is 6 in the UI/actions (Supabase default policy can be raised in Auth settings).
