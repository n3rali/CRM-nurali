-- Security hardening: align database-level RLS with the app's role boundaries
-- so direct PostgREST access cannot exceed what the UI allows.

-- 1) Customers were readable by every authenticated role (employees included),
--    while the app restricts customer pages to admin/manager.
drop policy if exists customers_select_active on public.customers;
create policy customers_select_active on public.customers
  for select to authenticated
  using (public.current_user_role() in ('admin', 'manager'));

-- 2) Profiles (email, role, locale) were readable by every authenticated role.
--    Expose only what admin/manager pages need plus the user's own row.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (public.current_user_role() in ('admin', 'manager') or id = auth.uid());

-- 3) Column-level UPDATE grants: creator/audit fields become immutable, and
--    self-service updates are limited to name/locale (the update policy still
--    guards role/is_active for non-admins).
revoke update on public.customers from authenticated;
grant update (full_name, email, phone, type, notes, deleted_at)
  on public.customers to authenticated;

revoke update on public.profiles from authenticated;
grant update (full_name, locale, role, is_active)
  on public.profiles to authenticated;

-- 4) Self-registration must not mint managers: default new accounts to
--    employee, and make the very first account the admin so a fresh install
--    still has one. Existing rows are not modified.
alter table public.profiles alter column role set default 'employee';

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
    case when exists (select 1 from public.profiles) then 'employee' else 'admin' end,
    'kk',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
