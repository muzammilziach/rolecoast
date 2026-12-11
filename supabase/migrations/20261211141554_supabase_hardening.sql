-- Supabase hardening: index the active list/board hot path and tighten the
-- status-history trigger function.

create index applications_active_updated_idx
  on public.applications (user_id, updated_at desc, id desc)
  where archived_at is null;

create or replace function public.record_status_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and new.user_id is distinct from (select auth.uid()) then
    raise exception 'status event user mismatch';
  end if;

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

revoke all on function public.record_status_event()
  from public, anon, authenticated, service_role;
