create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company text not null,
  title text not null,
  job_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.applications (user_id);

alter table public.applications enable row level security;

create policy "own applications" on public.applications
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.applications to authenticated;