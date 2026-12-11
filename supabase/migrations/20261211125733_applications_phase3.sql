-- Phase 3: full application fields, search vector and status history.

create type public.application_status as enum (
  'wishlist',
  'applied',
  'in_progress',
  'assessment',
  'first_interview',
  'second_interview',
  'last_interview',
  'offer',
  'selected',
  'rejected',
  'withdrawn',
  'no_response'
);

create type public.work_mode as enum ('onsite', 'hybrid', 'remote');

create type public.priority as enum ('low', 'medium', 'high');

alter table public.applications
  add column job_description text,
  add column location text,
  add column work_mode public.work_mode,
  add column source text,
  add column status public.application_status not null default 'wishlist',
  add column priority public.priority,
  add column salary_min integer,
  add column salary_max integer,
  add column currency text not null default 'EUR',
  add column applied_at date,
  add column deadline_at date,
  add column archived_at timestamptz;

alter table public.applications
  add column search_vector tsvector generated always as (
    to_tsvector(
      'simple',
      coalesce(company, '') || ' ' || coalesce(title, '') || ' ' ||
      coalesce(job_description, '')
    )
  ) stored;

alter table public.applications
  add constraint applications_salary_min_check
    check (salary_min is null or salary_min >= 0),
  add constraint applications_salary_max_check
    check (salary_max is null or salary_max >= 0),
  add constraint applications_salary_range_check
    check (salary_min is null or salary_max is null or salary_min <= salary_max),
  add constraint applications_currency_check
    check (currency ~ '^[A-Z]{3}$');

create index applications_user_status_idx
  on public.applications (user_id, status);
create index applications_user_applied_idx
  on public.applications (user_id, applied_at desc nulls last);
create index applications_user_archived_idx
  on public.applications (user_id, archived_at);
create index applications_search_idx
  on public.applications using gin (search_vector);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

create table public.status_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users on delete cascade,
  application_id uuid not null
    references public.applications (id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  changed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index status_events_application_idx
  on public.status_events (application_id, changed_at);
create index status_events_user_idx
  on public.status_events (user_id, changed_at desc);

alter table public.status_events enable row level security;

create policy "own status events" on public.status_events
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.status_events to authenticated;

create trigger status_events_set_updated_at
before update on public.status_events
for each row execute function public.set_updated_at();

create or replace function public.record_status_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.status_events
      (user_id, application_id, from_status, to_status, changed_at)
    values (new.user_id, new.id, null, new.status, now());
  elsif old.status is distinct from new.status then
    insert into public.status_events
      (user_id, application_id, from_status, to_status, changed_at)
    values (new.user_id, new.id, old.status, new.status, now());
  end if;

  return new;
end;
$$;

revoke all on function public.record_status_event() from public;

create trigger applications_record_status
after insert or update of status on public.applications
for each row execute function public.record_status_event();

-- Capture a first event for applications that existed before this migration.
insert into public.status_events
  (user_id, application_id, from_status, to_status, changed_at)
select user_id, id, null, status, created_at
from public.applications;
