-- ====================================================
-- KHRAY Graphic Client Manager — Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL)
-- ⚡ Safe to re-run — all statements are idempotent
-- ====================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ==================== TABLES ====================

-- Clients
create table if not exists clients (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  phone text,
  email text,
  instagram text,
  whatsapp text,
  notes text,
  created_at timestamptz default now()
);

-- Services (templates)
create table if not exists services (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  price numeric not null default 0,
  "desc" text
);

-- Projects
create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  client_id uuid references clients(id) on delete cascade not null,
  name text not null,
  service_type text,
  price numeric not null default 0,
  status text not null default 'Inquiry',
  deadline text,
  start_date text,
  completed_date text,
  notes text,
  resources text,
  tags text,
  tools text,
  deliverables jsonb default '[]'::jsonb,
  resource_files jsonb default '[]'::jsonb,
  revisions integer default 0,
  quantity integer default 1,
  bulk_mode boolean default false,
  price_per_item numeric default 0,
  created_at timestamptz default now()
);

-- Payments
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  project_id uuid references projects(id) on delete cascade not null,
  client_id uuid references clients(id) on delete cascade,
  amount numeric not null,
  method text,
  date text,
  note text,
  created_at timestamptz default now()
);

-- Receipts
create table if not exists receipts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  receipt_number integer not null,
  project_id uuid,
  client_name text,
  client_phone text,
  project_name text,
  service_type text,
  total_amount numeric,
  amount_paid numeric,
  remaining numeric,
  payment_method text,
  date text,
  created_at timestamptz default now()
);

-- Receipt counter (auto-incrementing receipt numbers per user)
create table if not exists receipt_counter (
  user_id uuid primary key references auth.users(id) on delete cascade,
  counter integer not null default 0
);

-- ==================== ROW LEVEL SECURITY ====================

alter table clients enable row level security;
alter table services enable row level security;
alter table projects enable row level security;
alter table payments enable row level security;
alter table receipts enable row level security;
alter table receipt_counter enable row level security;

-- Each table: user can only see/modify their own rows
-- (drop + create so re-runs don't error on duplicate policy names)

drop policy if exists "Users can manage own clients" on clients;
create policy "Users can manage own clients" on clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage own services" on services;
create policy "Users can manage own services" on services
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage own projects" on projects;
create policy "Users can manage own projects" on projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage own payments" on payments;
create policy "Users can manage own payments" on payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage own receipts" on receipts;
create policy "Users can manage own receipts" on receipts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage own counter" on receipt_counter;
create policy "Users can manage own counter" on receipt_counter
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ==================== FUNCTION: Next Receipt Number ====================

create or replace function next_receipt_number()
returns integer
language plpgsql
security definer
as $$
declare
  next_val integer;
begin
  insert into receipt_counter (user_id, counter)
  values (auth.uid(), 1)
  on conflict (user_id)
  do update set counter = receipt_counter.counter + 1
  returning counter into next_val;

  return next_val;
end;
$$;

-- ═══════════════════════════════════════
-- STORAGE — project files bucket
-- ═══════════════════════════════════════

-- Create the bucket (public so files can be accessed via URL)
insert into storage.buckets (id, name, public)
values ('project-files', 'project-files', true)
on conflict (id) do nothing;

-- Storage policies (drop + create for idempotency)
drop policy if exists "Authenticated users can upload files" on storage.objects;
create policy "Authenticated users can upload files"
on storage.objects for insert
to authenticated
with check (bucket_id = 'project-files');

drop policy if exists "Authenticated users can read files" on storage.objects;
create policy "Authenticated users can read files"
on storage.objects for select
to authenticated
using (bucket_id = 'project-files');

drop policy if exists "Authenticated users can delete files" on storage.objects;
create policy "Authenticated users can delete files"
on storage.objects for delete
to authenticated
using (bucket_id = 'project-files');

drop policy if exists "Public read access for project files" on storage.objects;
create policy "Public read access for project files"
on storage.objects for select
to anon
using (bucket_id = 'project-files');
