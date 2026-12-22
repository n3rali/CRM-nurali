# Database and Security

The database schema lives in [`supabase/migrations/20261221000001_init_schema.sql`](../supabase/migrations/20261221000001_init_schema.sql) plus [`20261222000001_add_employee_role.sql`](../supabase/migrations/20261222000001_add_employee_role.sql) (employee role and role-tightened policies). Both are idempotent and safe to re-run in order.

## Entity relationship diagram

```
auth.users
    │ 1:1 (trigger on insert)
    ▼
public.profiles ──────────────┐
    │ id (PK)                 │ created_by / assignee_id / manager_id
    │ email, full_name        │
    │ role, locale, is_active │
    │ created_at, updated_at  │
    │                         │
    ├──< public.deals >───────┘
    │        │ customer_id
    │        ▼
    ├──< public.tasks         public.customers
    │                         │ id (PK)
    └──< public.customer_interactions >──┘
                               │ full_name, email, phone, type, notes
                               │ created_by → profiles.id
                               │ created_at, updated_at, deleted_at
```

## Enums

| Type | Values |
|---|---|
| `user_role` | `admin`, `manager`, `employee` (added by `20261222000001_add_employee_role.sql`) |
| `deal_status` | `new`, `in_progress`, `negotiation`, `completed`, `cancelled` |
| `task_priority` | `low`, `medium`, `high`, `urgent` |
| `customer_type` | `individual`, `company` |
| `interaction_type` | `call`, `meeting`, `email`, `note` |

Active deal statuses are `new`, `in_progress`, and `negotiation`. Closed statuses are `completed` and `cancelled`.

## Tables

### `profiles`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | References `auth.users(id)` on delete cascade |
| `email` | text not null | Copied from auth user at signup |
| `full_name` | text not null default `''` | From `raw_user_meta_data.full_name` |
| `role` | `user_role` not null default `manager` | Admin role must be granted manually |
| `locale` | text not null default `kk` | Check in (`kk`, `ru`) |
| `is_active` | boolean not null default true | Inactive users are signed out and blocked by RLS helpers |
| `created_at`, `updated_at` | timestamptz | `updated_at` maintained by trigger |

### `customers`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `full_name` | text not null | Trimmed length 1–200 |
| `email`, `phone` | text nullable | Validated in actions |
| `type` | `customer_type` not null default `individual` | |
| `notes` | text nullable | |
| `created_by` | uuid → profiles | On delete set null |
| `created_at`, `updated_at` | timestamptz | |
| `deleted_at` | timestamptz nullable | Soft delete marker; null means active |

### `deals`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `title` | text not null | Trimmed length 1–200 |
| `customer_id` | uuid not null → customers | On delete restrict |
| `amount` | numeric(14,2) not null default 0 | Check ≥ 0 |
| `status` | `deal_status` not null default `new` | |
| `manager_id` | uuid not null → profiles | On delete restrict |
| `description` | text nullable | |
| `closed_at` | timestamptz nullable | Auto-managed by trigger |
| `created_at`, `updated_at` | timestamptz | |

Constraint `deals_closed_at_status_check` enforces:

- `completed` / `cancelled` ⇒ `closed_at is not null`
- `new` / `in_progress` / `negotiation` ⇒ `closed_at is null`

### `tasks`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `title` | text not null | Trimmed length 1–200 |
| `description` | text nullable | |
| `assignee_id` | uuid not null → profiles | On delete restrict |
| `created_by` | uuid → profiles | On delete set null |
| `due_at` | timestamptz nullable | Deadline |
| `priority` | `task_priority` not null default `medium` | |
| `is_completed` | boolean not null default false | |
| `completed_at` | timestamptz nullable | Auto-managed by trigger |
| `created_at`, `updated_at` | timestamptz | |

Constraint `tasks_completed_at_check` enforces equivalence between `is_completed` and `completed_at is not null`.

### `customer_interactions`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `customer_id` | uuid not null → customers | On delete cascade |
| `type` | `interaction_type` not null default `note` | |
| `content` | text not null | Trimmed length 1–2000 |
| `created_by` | uuid not null default `auth.uid()` → profiles | On delete restrict |
| `created_at` | timestamptz not null default now() | |

## Indexes

- `customers`: `deleted_at`, `type`, `lower(full_name)`
- `deals`: `customer_id`, `manager_id`, `status`, `closed_at`
- `tasks`: `assignee_id`, `due_at`, `is_completed`
- `customer_interactions`: `(customer_id, created_at desc)`

## Triggers and functions

| Trigger / function | Purpose |
|---|---|
| `on_auth_user_created` → `handle_new_user()` | `SECURITY DEFINER`; inserts a `manager` profile for each new `auth.users` row, copying email and `raw_user_meta_data.full_name`. |
| `*_set_updated_at` → `set_updated_at()` | Updates `updated_at` before updates on profiles, customers, deals, tasks. |
| `deals_handle_status` → `handle_deal_status()` | Sets `closed_at = now()` when entering `completed`/`cancelled`; clears it for active statuses. Runs on insert or update of `status`/`closed_at`. |
| `tasks_handle_completion` → `handle_task_completion()` | Sets `completed_at = now()` when completed; clears it when reopened. |
| `customers_guard_delete` → `guard_customer_delete()` | `SECURITY DEFINER`; blocks soft delete (`null → non-null deleted_at`) and hard delete if any deal in an active status exists for that customer. Raises `CUSTOMER_HAS_ACTIVE_DEALS`. Security definer ensures the check sees all deals, even when the caller's RLS hides another manager's deal. |
| `profiles_guard_last_admin` → `guard_last_admin()` | `SECURITY DEFINER`; blocks demotion, deactivation, or deletion of the last active admin. Raises `LAST_ADMIN_REQUIRED`. |

Helper functions used in RLS:

- `current_user_role()` — returns the caller's role if `id = auth.uid()` and `is_active = true`.
- `current_user_is_active()` — boolean active-state check for the caller.
- `is_admin()` — `current_user_role() = 'admin'`.

All three are `STABLE SECURITY DEFINER` with `set search_path = public`, and execute permission is granted only to `authenticated`. Trigger/helper execute privileges are revoked from `public`, `anon`, and `authenticated` where they should only run as triggers or policy helpers.

## Row Level Security

RLS is enabled on all five tables. `anon` has all table privileges revoked; `authenticated` has `select, insert, update, delete` granted, then constrained by policies.

| Table | Policy | Operation | Rule |
|---|---|---|---|
| `profiles` | `profiles_select` | select | Active user role exists (so active users can display manager/assignee names) |
| | `profiles_insert_admin` | insert | `is_admin()` |
| | `profiles_update_admin_or_self` | update | Using: `is_admin()` or own row. With check: admin, or own row keeping role and active state unchanged |
| | `profiles_delete_admin` | delete | Admin and target is not self |
| `customers` | `customers_select_active` | select | Active user role exists |
| | `customers_insert_active` | insert | Admin or manager and `created_by = auth.uid()` |
| | `customers_update_active` | update | Admin or manager (delete trigger still applies) |
| | (no delete policy) | delete | Denied for authenticated users; hard delete only via privileged service/SQL |
| `deals` | `deals_select_own_or_admin` | select | `is_admin()` or active role and `manager_id = auth.uid()` |
| | `deals_insert_own_or_admin` | insert | `is_admin()` or manager and `manager_id = auth.uid()` |
| | `deals_update_own_or_admin` | update | Using and with check: `is_admin()` or manager and `manager_id = auth.uid()` |
| | `deals_delete_own_or_admin` | delete | Admin only (`is_admin()`) |
| `tasks` | `tasks_select_own_or_admin` | select | `is_admin()` or active role and `assignee_id = auth.uid()` |
| | `tasks_insert_own_or_admin` | insert | Same rule on insert |
| | `tasks_update_own_or_admin` | update | Same rule on using and with check |
| | `tasks_delete_own_or_admin` | delete | Admin only (`is_admin()`) |
| `customer_interactions` | `interactions_select_active` | select | Admin or manager |
| | `interactions_insert_active` | insert | Admin or manager and `created_by = auth.uid()` |
| | `interactions_delete_admin` | delete | `is_admin()` |

## Defense in depth

| Risk | Application guard | Database guard |
|---|---|---|
| Manager accesses another manager's deal/task | Server actions verify ownership before mutation; pages rely on RLS filtering | RLS select/update/delete policies |
| Manager promotes self to admin or deactivates self | No UI path; server actions check role | `profiles_update_admin_or_self` with-check keeps role/active state |
| Last admin removed | `updateUserRoleAction` / `toggleUserActiveAction` count active admins and block self-demotion/self-deactivation | `profiles_guard_last_admin` trigger |
| Customer with active deal archived | `deleteCustomerAction` counts active deals first | `guard_customer_delete` trigger (security definer, sees all deals) |
| Invalid status/amount/date | Server action validation (`validation.ts`) | Enums, checks, `closed_at` / `completed_at` constraints and triggers |
| Inactive account keeps access | `loginAction` and `requireUser()` sign out inactive users | RLS helpers require `is_active = true` |
| Employee works on deals or customers | Sidebar shows only Kanban/Tasks; `requireManager()` redirects to `/kanban`; deal/customer actions return `noPermission`; Kanban board is read-only | `deals_*` and `customers_*` write policies require manager/admin; interaction policies require manager/admin |
| Manager tries to delete a deal, task, or customer | UI hides delete forms unless `role === "admin"`; delete actions require admin | `deals_delete_own_or_admin` and `tasks_delete_own_or_admin` are admin-only; customer soft delete is admin-only in the app, hard deletes were already denied |

## Applying the migration

1. Supabase Dashboard → **SQL Editor** → **New query**.
2. Paste `20261221000001_init_schema.sql` and click **Run**, then paste `20261222000001_add_employee_role.sql` and click **Run** again.
3. Verify tables:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('profiles', 'customers', 'deals', 'tasks', 'customer_interactions')
order by table_name;
```

4. Verify RLS is enabled:

```sql
select relname, relrowsecurity
from pg_class
where relname in ('profiles', 'customers', 'deals', 'tasks', 'customer_interactions')
order by relname;
```

All five rows must show `relrowsecurity = true`.

5. Create/promote the first admin (see README):

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

## Local validation

The migration was executed against an embedded PostgreSQL (PGlite) instance with stubbed `auth.users`, `auth.uid()`, and database roles. 33 checks passed covering:

- signup trigger profile defaults,
- last-active-admin demotion, deactivation, deletion, and inactive-admin edge cases,
- `closed_at` set/clear on deal status transitions,
- `completed_at` set/clear on task transitions,
- manager RLS isolation for deals and tasks,
- shared customer visibility and profile visibility,
- manager inability to reassign another manager's deal or task, create a deal for another manager, or self-promote,
- soft-delete blocked while another manager's active deal exists,
- soft-delete succeeding after all deals close,
- hard delete denied for managers,
- inactive users seeing no deals or tasks.

The `create extension if not exists pgcrypto` statement was omitted in the embedded PGlite run (built-in `gen_random_uuid()` was used); on Supabase it executed normally. Both migrations are applied to cloud project `njyecmalqoejorzccvxr` via the Supabase CLI (`supabase db push --linked`); verification queries confirmed `user_role` contains `admin,manager,employee` and the tightened `customers`, `deals`, `tasks`, and `customer_interactions` policies are active. The `employee` role migration was not re-run in the embedded PGlite harness.
