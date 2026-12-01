create table public.requests (
  id uuid primary key,
  kind text not null check (kind in ('quotation','appointment','enquiry')),
  status text not null default 'pending' check (status in ('pending','in_progress','confirmed','closed','declined')),
  notification_status text not null default 'queued' check (notification_status in ('queued','sent','failed','unconfigured')),
  details jsonb not null,
  sender_hash text not null,
  created_at timestamptz not null default now(),
  check (status <> 'confirmed' or kind = 'appointment')
);
create index requests_created_at_idx on public.requests(created_at desc);

create table public.request_limits (
  sender_hash text primary key,
  started_at timestamptz not null,
  attempts integer not null check (attempts > 0)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 100),
  category text not null check (category in ('Rooftop','Ground-mounted','Commercial')),
  description text not null check (char_length(description) between 10 and 1500),
  images text[] not null check (cardinality(images) between 1 and 8),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.requests enable row level security;
alter table public.request_limits enable row level security;
alter table public.projects enable row level security;

revoke all on public.requests, public.request_limits, public.projects from anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant select on public.requests to authenticated;
grant update (status) on public.requests to authenticated;
grant select, insert, update, delete on public.requests, public.request_limits, public.projects to service_role;
create policy public_projects on public.projects for select to anon, authenticated using (published);
create policy admin_projects on public.projects for all to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy admin_requests_read on public.requests for select to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy admin_requests_status on public.requests for update to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'admin');

create function public.submit_request(request_id uuid, sender_hash text, payload jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.requests%rowtype;
  hits integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(request_id::text, 0));
  select r.* into saved from public.requests r where r.id = request_id;
  if found then
    if saved.sender_hash <> submit_request.sender_hash or saved.details <> payload then
      raise exception 'Request key already used';
    end if;
  else
    insert into public.request_limits as limits (sender_hash, started_at, attempts)
    values (submit_request.sender_hash, pg_catalog.now(), 1)
    on conflict on constraint request_limits_pkey do update set
      attempts = case when limits.started_at <= pg_catalog.now() - interval '1 hour' then 1 else limits.attempts + 1 end,
      started_at = case when limits.started_at <= pg_catalog.now() - interval '1 hour' then pg_catalog.now() else limits.started_at end
    returning attempts into hits;
    if hits > 5 then raise exception 'Request limit reached'; end if;
    insert into public.requests(id,kind,details,sender_hash)
    values (request_id,payload->>'kind',payload,submit_request.sender_hash)
    returning * into saved;
  end if;
  return pg_catalog.jsonb_build_object('id',saved.id,'kind',saved.kind,'notification_status',saved.notification_status);
end;
$$;
revoke all on function public.submit_request(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.submit_request(uuid,text,jsonb) to service_role;

