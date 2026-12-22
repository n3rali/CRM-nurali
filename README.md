# CRM Management System

## Қазақша

Клиенттерді, сату мәмілелерін, Kanban-воронканы, қызметкерлер тапсырмаларын және өнімділік аналитикасын басқаруға арналған full-stack CRM жүйесі. CRM пәнінің практикалық тапсырмасы үшін Next.js 16, React 19, TypeScript, Tailwind CSS 4 және Supabase (PostgreSQL + Auth) технологияларымен жасалған. Интерфейс қазақ (әдепкі) және орыс тілдерін қолдайды.

## English

Full-stack CRM for managing customers, sales deals, a Kanban pipeline, employee tasks, and performance analytics. Built for the CRM practical assignment with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Supabase (PostgreSQL + Auth). The interface supports Kazakh (default) and Russian.

## Русский

Full-stack CRM-система для управления клиентами, сделками, Kanban-воронкой, задачами сотрудников и аналитикой эффективности. Создана для практического задания по CRM с использованием Next.js 16, React 19, TypeScript, Tailwind CSS 4 и Supabase (PostgreSQL + Auth). Интерфейс поддерживает казахский (по умолчанию) и русский языки.

**Live production:** <https://crm-nurali.vercel.app>

## Features

- **Auth & roles:** email/password sign-up, sign-in, sign-out, password recovery, session refresh in `src/proxy.ts`. New users get the `manager` role; only `admin` can open `/admin/users`.
- **Localization:** Kazakh (`kk`, default) and Russian (`ru`) from centralized dictionaries, with a language switcher in the header and in settings.
- **Customers:** create, edit, search, filter by type, customer profile with related deals and interaction history, and soft delete via `deleted_at`.
- **Active-deal guard:** deleting a customer is blocked, both in the server action and by a database trigger, while any `new`, `in_progress`, or `negotiation` deal exists.
- **Deals:** create, edit, delete, filter by status/customer, assign a manager, and track status timestamps (`closed_at`).
- **Kanban:** five status columns with drag-and-drop (`@dnd-kit/core`), an accessible per-card status selector, optimistic updates, rollback, and error display.
- **Tasks:** create, edit, delete, filter by status/priority/assignee, toggle completion, and highlight overdue tasks.
- **Analytics:** real database metrics, sales by month from `closed_at` (Recharts), deals by status, and admin-only manager performance table.
- **Admin:** user list, role changes, activate/deactivate accounts, totals, and guards against removing the last active admin (application + database trigger).
- **Dashboard:** totals, recent deals, and upcoming tasks scoped by role.
- **Settings:** profile name, persistent interface language, and password change.

Optional Module 8 features (Excel export, Telegram notifications, dark/light theme, activity log) are intentionally deferred and not implemented.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Server Components, Server Actions, `proxy.ts`) |
| UI | React 19.3.1, Tailwind CSS 4.3.3, `recharts`, `@dnd-kit/core` |
| Language | TypeScript |
| Backend | Next.js Server Actions + Supabase Auth and PostgreSQL with RLS |
| Client SDK | `@supabase/ssr`, `@supabase/supabase-js` |
| Hosting | Vercel (app) + Supabase (database/auth) |

Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are used. No `service_role` key is exposed to the frontend.

## Prerequisites

- Node.js 20+ and npm
- A Supabase project
- (Optional) Vercel account for deployment

## Quick start

```bash
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Open <http://localhost:3000>.

### 1. Apply the database migration

In Supabase Dashboard → **SQL Editor** → **New query**, paste the full contents of:

```text
supabase/migrations/20261221000001_init_schema.sql
```

and click **Run**. The migration creates enums, five tables, indexes, triggers, helper functions, RLS policies, and grants. It is safe to re-run.

> **Current status:** migration already applied to the cloud Supabase project `njyecmalqoejorzccvxr` (5 tables, RLS enabled, 18 policies, 8 triggers). Vercel production deploys from GitHub `main`. The SQL Editor steps above are for recreating the schema in a new Supabase project.

### 2. Create the first administrator

Registration always creates a `manager` profile (via the `handle_new_user` trigger). To create the first admin:

1. Register in the app, or add a confirmed user in Supabase Dashboard → **Authentication** → **Users**.
2. Promote that user in the SQL Editor:

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

The upsert also backfills a profile for an auth user created before the migration was applied.

> The live project already has its first admin: `nuraliazamatuly90@gmail.com` (role `admin`, active).

### 3. Configure Supabase Auth URLs

In Supabase Dashboard → **Authentication** → **URL Configuration**:

- **Site URL:** `http://localhost:3000` for local development, or your production URL.
- **Redirect URLs:** add
  - `http://localhost:3000/auth/callback`
  - `https://<your-production-domain>/auth/callback`

Email confirmation is enabled by default in Supabase. Either confirm users through the email link or disable **Confirm email** in Authentication → Providers → Email for local testing.

## Scripts

```bash
npm run dev      # start development server
npm run lint     # run ESLint
npm run build    # production build + TypeScript check
npm run start    # serve the production build
```

## Project structure

```text
src/
  app/
    (auth)/            login, register, forgot-password, reset-password
    auth/callback/     Supabase PKCE callback route
    (app)/             protected CRM pages + AppShell layout
      dashboard/       overview metrics
      customers/       list, detail, create, edit
      deals/           list, create, edit/delete
      kanban/          drag-and-drop board
      tasks/           list, create, edit/delete
      analytics/       metrics + charts
      admin/users/     admin-only user management
      settings/        profile, language, password
    error.tsx          client error boundary
    not-found.tsx      404 page
  components/
    ui/                buttons, inputs, forms, badges, cards, states
    layout/            AppShell, Sidebar, Header, LocaleSwitcher
    customers/ deals/ tasks/ kanban/ analytics/
  lib/
    actions/           server actions (auth, customers, deals, tasks, admin, settings)
    supabase/          browser, server, config helpers
    i18n/              locale helpers + kk/ru dictionaries
    auth.ts            requireUser / requireAdmin / profile loading
    format.ts          date, money, overdue helpers
    types.ts           entity types, enums, ActionState
    validation.ts      form validation helpers
  proxy.ts             session refresh + route protection (Next.js 16)
supabase/migrations/   initial schema SQL
docs/                  architecture, database, deployment, testing, defense
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database and RLS](docs/DATABASE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Testing and verification](docs/TESTING.md)
- [Defense notes (RU)](docs/DEFENSE.md)
- [Original roadmap](docs/ROADMAP.md)

## Verification status

| Check | Result |
|---|---|
| `npm run lint` | Pass |
| `npm run build` | Pass |
| Production deployment | Live at <https://crm-nurali.vercel.app> (Vercel project `crm-nurali`) |
| Unauthenticated production route redirects | Pass (`/` → `/login`, `/dashboard`, `/analytics`, `/admin/users` → `/login?next=...`) |
| Production auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`) | Pass (`200`); default Kazakh `lang="kk"` |
| Migration SQL in embedded Postgres (triggers, guards, RLS) | Pass (33 checks) |
| Cloud Supabase migration applied | Pass (5 tables, RLS on all, 18 policies, 8 triggers verified by query) |
| Supabase Auth URLs configured | Pass (Site URL + production, preview wildcard, localhost callbacks) |
| First admin profile | Pass (`nuraliazamatuly90@gmail.com`, active `admin`) |
| Authenticated end-to-end flow on cloud DB | Pending account-owner login test (password not used by automation) |

See [docs/TESTING.md](docs/TESTING.md) for details and the manual E2E checklist.
