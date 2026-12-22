-- CRM Management System — initial schema, triggers, RLS and grants

create extension if not exists pgcrypto;

do $$ begin create type public.user_role as enum ('admin', 'manager', 'employee'); exception when duplicate_object then null; end $$;
do $$ begin create type public.deal_status as enum ('new', 'in_progress', 'negotiation', 'completed', 'cancelled'); exception when duplicate_object then null; end $$;
do $$ begin create type public.task_priority as enum ('low', 'medium', 'high', 'urgent'); exception when duplicate_object then null; end $$;
do $$ begin create type public.customer_type as enum ('individual', 'company'); exception when duplicate_object then null; end $$;
do $$ begin create type public.interaction_type as enum ('call', 'meeting', 'email', 'note'); exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.user_role not null default 'manager',
  locale text not null default 'kk' check (locale in ('kk', 'ru')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 1 and 200),
  email text,
  phone text,
  type public.customer_type not null default 'individual',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  customer_id uuid not null references public.customers(id) on delete restrict,
  amount numeric(14, 2) not null default 0 check (amount >= 0),
  status public.deal_status not null default 'new',
  manager_id uuid not null references public.profiles(id) on delete restrict,
  description text,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deals_closed_at_status_check check (
    (status in ('completed', 'cancelled') and closed_at is not null)
    or (status in ('new', 'in_progress', 'negotiation') and closed_at is null)
  )
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  description text,
  assignee_id uuid not null references public.profiles(id) on delete restrict,
  created_by uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  priority public.task_priority not null default 'medium',
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_completed_at_check check (
    (is_completed and completed_at is not null)
    or (not is_completed and completed_at is null)
  )
);

create table if not exists public.customer_interactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  type public.interaction_type not null default 'note',
  content text not null check (char_length(trim(content)) between 1 and 2000),
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists customers_deleted_at_idx on public.customers (deleted_at);
create index if not exists customers_type_idx on public.customers (type);
create index if not exists customers_full_name_idx on public.customers (lower(full_name));
create index if not exists deals_customer_id_idx on public.deals (customer_id);
create index if not exists deals_manager_id_idx on public.deals (manager_id);
create index if not exists deals_status_idx on public.deals (status);
create index if not exists deals_closed_at_idx on public.deals (closed_at);
create index if not exists tasks_assignee_id_idx on public.tasks (assignee_id);
create index if not exists tasks_due_at_idx on public.tasks (due_at);
create index if not exists tasks_is_completed_idx on public.tasks (is_completed);
create index if not exists customer_interactions_customer_id_idx on public.customer_interactions (customer_id, created_at desc);

-- Helpers

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, locale, is_active)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'manager',
    'kk',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.handle_deal_status()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status in ('completed', 'cancelled') then
    if new.closed_at is null then
      new.closed_at := now();
    end if;
  else
    new.closed_at := null;
  end if;
  return new;
end;
$$;

create or replace function public.handle_task_completion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.is_completed then
    if new.completed_at is null then
      new.completed_at := now();
    end if;
  else
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create or replace function public.guard_customer_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'UPDATE' and old.deleted_at is null and new.deleted_at is not null)
     or tg_op = 'DELETE' then
    if exists (
      select 1
      from public.deals
      where customer_id = old.id
        and status in ('new', 'in_progress', 'negotiation')
    ) then
      raise exception 'CUSTOMER_HAS_ACTIVE_DEALS' using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create or replace function public.guard_last_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.role = 'admin' and old.is_active and not exists (
      select 1 from public.profiles
      where id <> old.id and role = 'admin' and is_active = true
    ) then
      raise exception 'LAST_ADMIN_REQUIRED' using errcode = 'P0001';
    end if;
    return old;
  end if;

  if old.role = 'admin' and old.is_active
     and not (new.role = 'admin' and new.is_active)
     and not exists (
       select 1 from public.profiles
       where id <> old.id and role = 'admin' and is_active = true
     ) then
    raise exception 'LAST_ADMIN_REQUIRED' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid()
    and is_active = true
$$;

create or replace function public.current_user_is_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
  )
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false)
$$;

-- Triggers

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists deals_set_updated_at on public.deals;
create trigger deals_set_updated_at
  before update on public.deals
  for each row execute function public.set_updated_at();

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists deals_handle_status on public.deals;
create trigger deals_handle_status
  before insert or update of status, closed_at on public.deals
  for each row execute function public.handle_deal_status();

drop trigger if exists tasks_handle_completion on public.tasks;
create trigger tasks_handle_completion
  before insert or update of is_completed, completed_at on public.tasks
  for each row execute function public.handle_task_completion();

drop trigger if exists customers_guard_delete on public.customers;
create trigger customers_guard_delete
  before update of deleted_at or delete on public.customers
  for each row execute function public.guard_customer_delete();

drop trigger if exists profiles_guard_last_admin on public.profiles;
create trigger profiles_guard_last_admin
  before update of role, is_active or delete on public.profiles
  for each row execute function public.guard_last_admin();

-- RLS

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.deals enable row level security;
alter table public.tasks enable row level security;
alter table public.customer_interactions enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (public.current_user_role() is not null);

drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin on public.profiles
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists profiles_update_admin_or_self on public.profiles;
create policy profiles_update_admin_or_self on public.profiles
  for update to authenticated
  using (public.is_admin() or id = auth.uid())
  with check (
    public.is_admin()
    or (
      id = auth.uid()
      and role = public.current_user_role()
      and is_active = public.current_user_is_active()
    )
  );

drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles
  for delete to authenticated
  using (public.is_admin() and id <> auth.uid());

drop policy if exists customers_select_active on public.customers;
create policy customers_select_active on public.customers
  for select to authenticated
  using (public.current_user_role() is not null);

drop policy if exists customers_insert_active on public.customers;
create policy customers_insert_active on public.customers
  for insert to authenticated
  with check (public.current_user_role() in ('admin', 'manager') and created_by = auth.uid());

drop policy if exists customers_update_active on public.customers;
create policy customers_update_active on public.customers
  for update to authenticated
  using (public.current_user_role() in ('admin', 'manager'))
  with check (public.current_user_role() in ('admin', 'manager'));

drop policy if exists deals_select_own_or_admin on public.deals;
create policy deals_select_own_or_admin on public.deals
  for select to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and manager_id = auth.uid()));

drop policy if exists deals_insert_own_or_admin on public.deals;
create policy deals_insert_own_or_admin on public.deals
  for insert to authenticated
  with check (public.is_admin() or (public.current_user_role() is not null and manager_id = auth.uid()));

drop policy if exists deals_update_own_or_admin on public.deals;
create policy deals_update_own_or_admin on public.deals
  for update to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and manager_id = auth.uid()))
  with check (public.is_admin() or (public.current_user_role() is not null and manager_id = auth.uid()));

drop policy if exists deals_delete_own_or_admin on public.deals;
create policy deals_delete_own_or_admin on public.deals
  for delete to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and manager_id = auth.uid()));

drop policy if exists tasks_select_own_or_admin on public.tasks;
create policy tasks_select_own_or_admin on public.tasks
  for select to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and assignee_id = auth.uid()));

drop policy if exists tasks_insert_own_or_admin on public.tasks;
create policy tasks_insert_own_or_admin on public.tasks
  for insert to authenticated
  with check (public.is_admin() or (public.current_user_role() is not null and assignee_id = auth.uid()));

drop policy if exists tasks_update_own_or_admin on public.tasks;
create policy tasks_update_own_or_admin on public.tasks
  for update to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and assignee_id = auth.uid()))
  with check (public.is_admin() or (public.current_user_role() is not null and assignee_id = auth.uid()));

drop policy if exists tasks_delete_own_or_admin on public.tasks;
create policy tasks_delete_own_or_admin on public.tasks
  for delete to authenticated
  using (public.is_admin() or (public.current_user_role() is not null and assignee_id = auth.uid()));

drop policy if exists interactions_select_active on public.customer_interactions;
create policy interactions_select_active on public.customer_interactions
  for select to authenticated
  using (public.current_user_role() in ('admin', 'manager'));

drop policy if exists interactions_insert_active on public.customer_interactions;
create policy interactions_insert_active on public.customer_interactions
  for insert to authenticated
  with check (public.current_user_role() in ('admin', 'manager') and created_by = auth.uid());

drop policy if exists interactions_delete_admin on public.customer_interactions;
create policy interactions_delete_admin on public.customer_interactions
  for delete to authenticated
  using (public.is_admin());

-- Grants

grant usage on schema public to authenticated;

revoke all on table public.profiles from anon;
revoke all on table public.customers from anon;
revoke all on table public.deals from anon;
revoke all on table public.tasks from anon;
revoke all on table public.customer_interactions from anon;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.customers to authenticated;
grant select, insert, update, delete on table public.deals to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
grant select, insert, update, delete on table public.customer_interactions to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_deal_status() from public, anon, authenticated;
revoke all on function public.handle_task_completion() from public, anon, authenticated;
revoke all on function public.guard_customer_delete() from public, anon, authenticated;
revoke all on function public.guard_last_admin() from public, anon, authenticated;
revoke all on function public.current_user_role() from public, anon;
revoke all on function public.current_user_is_active() from public, anon;
revoke all on function public.is_admin() from public, anon;

grant execute on function public.current_user_role() to authenticated;
grant execute on function public.current_user_is_active() to authenticated;
grant execute on function public.is_admin() to authenticated;
