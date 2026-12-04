create schema cms_private;
revoke all on schema cms_private from public, anon, authenticated, service_role;
create role distrik_cms_runtime nologin;
grant usage on schema cms_private to distrik_cms_runtime;

create table cms_private.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true
);

create table cms_private.releases (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  state text not null check (state in ('published', 'scheduled', 'cancelled')),
  actor uuid not null,
  created_at timestamptz not null default now(),
  scheduled_at timestamptz,
  published_at timestamptz,
  base_release_id uuid references cms_private.releases(id),
  note text not null default ''
);

create unique index cms_one_scheduled_release on cms_private.releases ((true)) where state = 'scheduled';

create table cms_private.workspace (
  singleton boolean primary key default true check (singleton),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  revision integer not null default 1 check (revision > 0),
  release_id uuid not null references cms_private.releases(id),
  updated_at timestamptz not null default now()
);

create table cms_private.media (
  id uuid primary key,
  name text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  created_at timestamptz not null default now()
);

revoke all on all tables in schema cms_private from public, anon, authenticated, service_role;
alter table cms_private.admin_members enable row level security;
alter table cms_private.releases enable row level security;
alter table cms_private.workspace enable row level security;
alter table cms_private.media enable row level security;
grant select on cms_private.admin_members to distrik_cms_runtime;
grant select, insert, update on cms_private.releases, cms_private.workspace to distrik_cms_runtime;
grant select, insert, delete on cms_private.media to distrik_cms_runtime;
create policy cms_membership on cms_private.admin_members for select to distrik_cms_runtime using (true);
create policy cms_releases on cms_private.releases to distrik_cms_runtime using (true) with check (true);
create policy cms_workspace on cms_private.workspace to distrik_cms_runtime using (true) with check (true);
create policy cms_media on cms_private.media to distrik_cms_runtime using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('distrik-editorial', 'distrik-editorial', false, 12582912, array['image/webp']);

create policy distrik_cms_bucket_private
on storage.objects as restrictive
for all to anon, authenticated
using (bucket_id <> 'distrik-editorial')
with check (bucket_id <> 'distrik-editorial');

create function cms_private.activate_due() returns void
language plpgsql
set search_path = ''
as $$
declare
  current_release uuid;
  due cms_private.releases%rowtype;
begin
  select release_id into current_release from cms_private.workspace where singleton for update;
  if not found then return; end if;

  select * into due from cms_private.releases
  where state = 'scheduled' and scheduled_at <= now()
  for update;
  if not found then return; end if;

  if current_release is distinct from due.base_release_id then
    update cms_private.releases set state = 'cancelled' where id = due.id;
    return;
  end if;

  update cms_private.releases set state = 'published', published_at = now() where id = due.id;
  update cms_private.workspace set release_id = due.id where singleton;
end;
$$;

revoke all on function cms_private.activate_due() from public, anon, authenticated, service_role;
grant execute on function cms_private.activate_due() to distrik_cms_runtime;

do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('distrik-editorial-publish', '* * * * *', 'select cms_private.activate_due()');
  end if;
end;
$$;
