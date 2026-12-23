-- Shortlist — database schema
-- Run this once in the Supabase SQL editor (or `supabase db push`).

create extension if not exists "pgcrypto";

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  company text not null,
  role text not null,
  location text,
  work_mode text check (work_mode in ('Onsite', 'Hybrid', 'Remote')),
  employment_type text check (employment_type in ('Internship', 'Full-time')),
  stage text not null default 'applied'
    check (stage in ('applied', 'shortlisted', 'interview', 'offer', 'rejected')),
  source text,
  applied_on date,
  next_action text,
  next_action_on date,
  link text,
  compensation text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_rounds (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  application_id uuid not null references public.applications (id) on delete cascade,
  name text not null,
  scheduled_at timestamptz,
  mode text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'cleared', 'rejected', 'pending')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists applications_session_idx
  on public.applications (session_id);
create index if not exists applications_session_stage_idx
  on public.applications (session_id, stage);
create index if not exists rounds_session_idx
  on public.interview_rounds (session_id);
create index if not exists rounds_application_idx
  on public.interview_rounds (application_id);

-- Row level security is on and there are deliberately no policies:
-- the anon key cannot read or write anything. The app talks to the database
-- from server actions with the service role key, and every row carries the
-- session id of the browser that created it.
alter table public.applications enable row level security;
alter table public.interview_rounds enable row level security;
