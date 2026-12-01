alter table public.requests drop constraint requests_status_check;
alter table public.requests add constraint requests_status_check check (
  (kind = 'appointment' and status in ('pending','confirmed','rescheduled','completed','cancelled','in_progress','closed','declined'))
  or (kind <> 'appointment' and status in ('pending','in_progress','closed','declined'))
);
alter table public.requests add column scheduled_date date, add column scheduled_time time,
  add column customer_email_status text not null default 'queued' check (customer_email_status in ('queued','sent','failed','unconfigured','not_requested')),
  add column updated_at timestamptz not null default now(),
  add constraint request_schedule_pair check ((scheduled_date is null) = (scheduled_time is null)),
  add constraint request_schedule_hour check (scheduled_time is null or (extract(minute from scheduled_time) = 0 and extract(second from scheduled_time) = 0 and scheduled_time < time '24:00'));
-- Legacy appointments without an assigned time remain valid and should be reconciled by staff.
create unique index requests_confirmed_slot on public.requests(scheduled_date, scheduled_time)
  where kind = 'appointment' and status = 'confirmed' and scheduled_date is not null;
create index requests_kind_created on public.requests(kind, created_at desc);
grant update (scheduled_date, scheduled_time) on public.requests to authenticated;

alter table public.projects drop constraint projects_category_check;
alter table public.projects add constraint projects_category_check check (
  category in ('Residential','Commercial','Industrial','Rooftop','Ground-mounted')
);
alter table public.projects add column slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  add column location text check (char_length(location) <= 180),
  add column capacity_kw numeric check (capacity_kw > 0 and capacity_kw <= 1000000),
  add column completed_on date,
  add column image_alts text[] not null default '{}',
  add column comparison_images text[] check (cardinality(comparison_images) = 2),
  add column created_at timestamptz not null default now();
update public.projects set slug = id::text where slug is null;
alter table public.projects alter column slug set default gen_random_uuid()::text, alter column slug set not null;
create index projects_published_recent on public.projects(updated_at desc) where published;

create table public.editorial (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('service','testimonial','setting')),
  title text not null check (char_length(title) between 2 and 120),
  body text not null check (char_length(body) between 2 and 1500),
  evidence text check (char_length(evidence) <= 700),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or coalesce(char_length(trim(evidence)),0) >= 3),
  check (kind <> 'setting' or title in ('enquiry_intro','hours_note'))
);
create unique index editorial_setting_key on public.editorial(title) where kind = 'setting';
alter table public.editorial enable row level security;
revoke all on public.editorial from anon, authenticated;
grant select(id,kind,title,body,published,updated_at) on public.editorial to anon;
grant select, insert, update, delete on public.editorial to authenticated;
create policy editorial_public on public.editorial for select to anon using (published);
create policy editorial_admin on public.editorial for all to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'admin');

create table public.request_audit (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.requests(id) on delete cascade,
  actor_id uuid,
  previous_status text not null,
  status text not null,
  scheduled_date date,
  scheduled_time time,
  created_at timestamptz not null default now()
);
alter table public.request_audit enable row level security;
revoke all on public.request_audit from anon, authenticated;
grant select on public.request_audit to authenticated;
create policy request_audit_admin on public.request_audit for select to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'admin');

create function public.track_request_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := pg_catalog.now();
  if (old.status, old.scheduled_date, old.scheduled_time) is distinct from (new.status, new.scheduled_date, new.scheduled_time) then
    insert into public.request_audit(request_id,actor_id,previous_status,status,scheduled_date,scheduled_time)
    values(new.id,auth.uid(),old.status,new.status,new.scheduled_date,new.scheduled_time);
  end if;
  return new;
end;
$$;
revoke all on function public.track_request_update() from public, anon, authenticated;
create trigger track_request_update before update on public.requests
for each row execute function public.track_request_update();

create function public.enforce_request_schedule() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.kind = 'appointment'
    and new.status in ('confirmed','rescheduled')
    and (old.status,old.scheduled_date,old.scheduled_time) is distinct from (new.status,new.scheduled_date,new.scheduled_time)
    and (new.scheduled_date is null or new.scheduled_date + new.scheduled_time <= (pg_catalog.now() at time zone 'Asia/Kolkata')) then
    raise exception using errcode = '23514', message = 'Choose a future appointment slot in Asia/Kolkata';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_request_schedule() from public, anon, authenticated;
create trigger enforce_request_schedule before update on public.requests
for each row execute function public.enforce_request_schedule();

