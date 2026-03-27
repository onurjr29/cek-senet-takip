create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

create or replace function public.generate_receivable_code(target_user uuid)
returns text
language plpgsql
as $$
declare
  next_number integer;
begin
  select coalesce(max(substring(record_code from 3)::integer), 0) + 1
  into next_number
  from public.receivables
  where user_id = target_user
    and record_code ~ '^KR[0-9]+$';

  return 'KR' || lpad(next_number::text, 4, '0');
end;
$$;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  official_account text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create unique index if not exists companies_user_name_idx
  on public.companies(user_id, lower(name));

create table if not exists public.receivables (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_code text not null,
  company_id uuid not null references public.companies(id) on delete restrict,
  received_date date not null,
  type text not null check (type in ('çek', 'senet', 'nakit', 'havale')),
  due_date date not null,
  total_amount numeric(14,2) not null check (total_amount > 0),
  remaining_amount numeric(14,2) not null,
  status text not null check (status in ('Açık', 'Kapalı')),
  note text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint receivables_due_date_check check (due_date >= received_date)
);

alter table public.receivables
  drop constraint if exists receivables_record_code_key;

create unique index if not exists receivables_user_record_code_idx
  on public.receivables(user_id, record_code);

create index if not exists receivables_user_company_idx on public.receivables(user_id, company_id);
create index if not exists receivables_user_due_date_idx on public.receivables(user_id, due_date);
create index if not exists receivables_user_status_idx on public.receivables(user_id, status);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invoice_no text not null,
  receivable_id uuid not null references public.receivables(id) on delete cascade,
  invoice_date date not null,
  invoice_amount numeric(14,2) not null check (invoice_amount > 0),
  description text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.invoices
  drop constraint if exists invoices_invoice_no_key;

create unique index if not exists invoices_user_invoice_no_idx
  on public.invoices(user_id, invoice_no);

create index if not exists invoices_user_receivable_idx on public.invoices(user_id, receivable_id);
create index if not exists invoices_user_invoice_date_idx on public.invoices(user_id, invoice_date desc);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action_type text not null,
  entity_type text not null,
  entity_id uuid not null,
  description text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists activity_logs_user_created_idx on public.activity_logs(user_id, created_at desc);

create or replace function public.sync_receivable_financials(target_receivable_id uuid)
returns void
language plpgsql
as $$
declare
  invoice_total numeric(14,2);
  target_total numeric(14,2);
  next_remaining numeric(14,2);
  next_status text;
begin
  select coalesce(sum(invoice_amount), 0)
  into invoice_total
  from public.invoices
  where receivable_id = target_receivable_id;

  select total_amount into target_total
  from public.receivables
  where id = target_receivable_id;

  next_remaining := coalesce(target_total, 0) - coalesce(invoice_total, 0);
  next_status := case when next_remaining <= 0 then 'Kapalı' else 'Açık' end;

  update public.receivables
  set remaining_amount = next_remaining,
      status = next_status,
      updated_at = timezone('utc'::text, now())
  where id = target_receivable_id;
end;
$$;

create or replace function public.handle_receivable_before_insert()
returns trigger
language plpgsql
as $$
begin
  if new.record_code is null or length(trim(new.record_code)) = 0 then
    new.record_code := public.generate_receivable_code(new.user_id);
  end if;

  new.remaining_amount := new.total_amount;
  new.status := 'Açık';
  return new;
end;
$$;

create or replace function public.handle_invoice_change()
returns trigger
language plpgsql
as $$
declare
  target_receivable uuid;
begin
  target_receivable := coalesce(new.receivable_id, old.receivable_id);
  perform public.sync_receivable_financials(target_receivable);
  return coalesce(new, old);
end;
$$;

create or replace function public.handle_receivable_total_change()
returns trigger
language plpgsql
as $$
begin
  perform public.sync_receivable_financials(new.id);
  return new;
end;
$$;

create or replace function public.validate_company_ownership()
returns trigger
language plpgsql
as $$
declare
  owner_id uuid;
begin
  select user_id into owner_id from public.companies where id = new.company_id;
  if owner_id is null or owner_id <> new.user_id then
    raise exception 'Company ownership mismatch';
  end if;
  return new;
end;
$$;

create or replace function public.validate_receivable_ownership()
returns trigger
language plpgsql
as $$
declare
  owner_id uuid;
begin
  select user_id into owner_id from public.receivables where id = new.receivable_id;
  if owner_id is null or owner_id <> new.user_id then
    raise exception 'Receivable ownership mismatch';
  end if;
  return new;
end;
$$;

drop trigger if exists receivables_before_insert on public.receivables;
create trigger receivables_before_insert
before insert on public.receivables
for each row
execute function public.handle_receivable_before_insert();

drop trigger if exists receivables_company_guard on public.receivables;
create trigger receivables_company_guard
before insert or update on public.receivables
for each row
execute function public.validate_company_ownership();

drop trigger if exists invoices_receivable_guard on public.invoices;
create trigger invoices_receivable_guard
before insert or update on public.invoices
for each row
execute function public.validate_receivable_ownership();

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
before update on public.companies
for each row
execute function public.set_updated_at();

drop trigger if exists receivables_set_updated_at on public.receivables;
create trigger receivables_set_updated_at
before update on public.receivables
for each row
execute function public.set_updated_at();

drop trigger if exists invoices_set_updated_at on public.invoices;
create trigger invoices_set_updated_at
before update on public.invoices
for each row
execute function public.set_updated_at();

drop trigger if exists invoices_after_change on public.invoices;
create trigger invoices_after_change
after insert or update or delete on public.invoices
for each row
execute function public.handle_invoice_change();

drop trigger if exists receivables_after_total_change on public.receivables;
create trigger receivables_after_total_change
after update of total_amount on public.receivables
for each row
when (old.total_amount is distinct from new.total_amount)
execute function public.handle_receivable_total_change();

create or replace view public.receivable_reporting
with (security_invoker = true) as
select
  r.id,
  r.user_id,
  r.record_code,
  r.company_id,
  c.name as company_name,
  r.received_date,
  r.due_date,
  r.type,
  r.total_amount,
  coalesce(sum(i.invoice_amount), 0)::numeric(14,2) as total_invoiced,
  (coalesce(sum(i.invoice_amount), 0) - r.total_amount)::numeric(14,2) as difference,
  (r.total_amount - coalesce(sum(i.invoice_amount), 0))::numeric(14,2) as remaining_amount,
  case when (r.total_amount - coalesce(sum(i.invoice_amount), 0)) <= 0 then 'Kapalı' else 'Açık' end as status,
  ((coalesce(sum(i.invoice_amount), 0) - r.total_amount) < 0) as invoice_needed,
  r.note,
  r.created_at,
  r.updated_at
from public.receivables r
join public.companies c on c.id = r.company_id
left join public.invoices i on i.receivable_id = r.id
group by r.id, c.name;

alter table public.companies enable row level security;
alter table public.receivables enable row level security;
alter table public.invoices enable row level security;
alter table public.activity_logs enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.companies to authenticated;
grant select, insert, update, delete on public.receivables to authenticated;
grant select, insert, update, delete on public.invoices to authenticated;
grant select, insert, delete on public.activity_logs to authenticated;
grant select on public.receivable_reporting to authenticated;
grant execute on function public.sync_receivable_financials(uuid) to authenticated;

drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own" on public.companies
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "companies_insert_own" on public.companies;
create policy "companies_insert_own" on public.companies
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "companies_update_own" on public.companies;
create policy "companies_update_own" on public.companies
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "companies_delete_own" on public.companies;
create policy "companies_delete_own" on public.companies
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "receivables_select_own" on public.receivables;
create policy "receivables_select_own" on public.receivables
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "receivables_insert_own" on public.receivables;
create policy "receivables_insert_own" on public.receivables
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "receivables_update_own" on public.receivables;
create policy "receivables_update_own" on public.receivables
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "receivables_delete_own" on public.receivables;
create policy "receivables_delete_own" on public.receivables
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "invoices_select_own" on public.invoices;
create policy "invoices_select_own" on public.invoices
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "invoices_insert_own" on public.invoices;
create policy "invoices_insert_own" on public.invoices
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "invoices_update_own" on public.invoices;
create policy "invoices_update_own" on public.invoices
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "invoices_delete_own" on public.invoices;
create policy "invoices_delete_own" on public.invoices
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "activity_logs_select_own" on public.activity_logs;
create policy "activity_logs_select_own" on public.activity_logs
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "activity_logs_insert_own" on public.activity_logs;
create policy "activity_logs_insert_own" on public.activity_logs
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "activity_logs_delete_own" on public.activity_logs;
create policy "activity_logs_delete_own" on public.activity_logs
for delete to authenticated
using (auth.uid() = user_id);
