-- Optional client link on tasks. Full data stays restricted to admin/manager by RLS.
alter table public.tasks
  add column if not exists customer_id uuid references public.customers(id) on delete set null;

create index if not exists tasks_customer_id_idx on public.tasks (customer_id);
