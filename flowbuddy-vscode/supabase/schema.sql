-- Apply in Supabase SQL editor. Enable RLS before exposing any table to clients.
create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  preferred_language text not null default 'English',
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now()
);

create table if not exists public.automations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  status text not null check (status in ('draft','active','paused','completed')),
  trigger_config jsonb not null,
  condition_config jsonb not null default '{}'::jsonb,
  action_config jsonb not null,
  next_run_at timestamptz,
  requires_confirmation boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  phone_e164 text,
  pending_amount numeric(12,2) not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  automation_id uuid references public.automations(id) on delete set null,
  event_type text not null,
  status text not null,
  detail text,
  provider_message_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null references public.automations(id) on delete cascade,
  approved_by uuid not null references auth.users(id),
  approved_at timestamptz not null default now(),
  payload_hash text not null
);

alter table public.businesses enable row level security;
alter table public.automations enable row level security;
alter table public.customers enable row level security;
alter table public.activity_events enable row level security;
alter table public.approvals enable row level security;

create policy "Owners manage their businesses" on public.businesses
for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "Business owners manage automations" on public.automations
for all using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()))
with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Business owners manage customers" on public.customers
for all using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()))
with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Business owners view activity" on public.activity_events
for select using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Business owners view approvals" on public.approvals
for select using (exists (
  select 1 from public.automations a join public.businesses b on b.id = a.business_id
  where a.id = automation_id and b.owner_id = auth.uid()
));
