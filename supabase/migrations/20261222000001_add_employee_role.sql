-- Add the "employee" role: sees only the Kanban board and their own tasks.
-- Employees may be assigned deals/tasks by admins and work them, but cannot
-- mutate deals or manage customers through the app or the REST API.

do $$
begin
  alter type public.user_role add value 'employee' after 'manager';
exception
  when duplicate_object then null;
  when invalid_object_definition then null; -- type created with the value already present
end $$;

-- Customer data: admin/manager only (employees are blocked at the DB layer too).
drop policy if exists customers_insert_active on public.customers;
create policy customers_insert_active on public.customers
  for insert to authenticated
  with check (public.current_user_role() in ('admin', 'manager') and created_by = auth.uid());

drop policy if exists customers_update_active on public.customers;
create policy customers_update_active on public.customers
  for update to authenticated
  using (public.current_user_role() in ('admin', 'manager'))
  with check (public.current_user_role() in ('admin', 'manager'));

drop policy if exists interactions_select_active on public.customer_interactions;
create policy interactions_select_active on public.customer_interactions
  for select to authenticated
  using (public.current_user_role() in ('admin', 'manager'));

drop policy if exists interactions_insert_active on public.customer_interactions;
create policy interactions_insert_active on public.customer_interactions
  for insert to authenticated
  with check (public.current_user_role() in ('admin', 'manager') and created_by = auth.uid());

-- Deals: mutations are admin/manager only; employees keep read-only access to their own deals.
drop policy if exists deals_insert_own_or_admin on public.deals;
create policy deals_insert_own_or_admin on public.deals
  for insert to authenticated
  with check (public.is_admin() or (public.current_user_role() = 'manager' and manager_id = auth.uid()));

drop policy if exists deals_update_own_or_admin on public.deals;
create policy deals_update_own_or_admin on public.deals
  for update to authenticated
  using (public.is_admin() or (public.current_user_role() = 'manager' and manager_id = auth.uid()))
  with check (public.is_admin() or (public.current_user_role() = 'manager' and manager_id = auth.uid()));

drop policy if exists deals_delete_own_or_admin on public.deals;
create policy deals_delete_own_or_admin on public.deals
  for delete to authenticated
  using (public.is_admin());

-- Tasks: employees can still create and update their own tasks; deletion is admin-only.
drop policy if exists tasks_delete_own_or_admin on public.tasks;
create policy tasks_delete_own_or_admin on public.tasks
  for delete to authenticated
  using (public.is_admin());
