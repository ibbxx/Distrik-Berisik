-- Setup awal Distrik Berisik untuk proyek Supabase baru.
-- Salin seluruh file ke SQL Editor dan jalankan sekali.
-- Simpan password dari tabel hasil ke konfigurasi server.
-- Daftarkan UUID akun Auth ke cms_private.admin_members untuk mengaktifkan admin.
-- Untuk langsung mendaftarkan akun, gunakan email akun Auth sebagai argumen
-- pada baris terakhir. NULL menjalankan setup tanpa memberi hak admin.
-- Sumber skema: 20261203102539_alliance_intake.sql dan 20261203105536_editorial_cms.sql.

create or replace function pg_temp.setup_distrik_berisik(admin_email text)
returns table (env_variable text, login_role text, database_password text)
language plpgsql
security invoker
as $distrik_setup$
declare
  admin_user_id uuid;
  matching_users integer;
  role_group text;
begin
  if to_regnamespace('alliance_private') is not null or to_regnamespace('cms_private') is not null then
    raise exception 'Proyek ini sudah memiliki skema Distrik Berisik. Skrip setup awal dihentikan.';
  end if;

  if nullif(btrim(admin_email), '') is not null then
    select count(*), min(u.id::text)::uuid
    into matching_users, admin_user_id
    from auth.users u
    where lower(u.email) = lower(btrim(admin_email));

    if matching_users <> 1 then
      raise exception 'Email admin harus cocok dengan tepat satu akun di Authentication > Users.';
    end if;
  end if;

  execute $alliance_migration$
create schema alliance_private;
revoke all on schema alliance_private from public, anon, authenticated, service_role;

create role distrik_intake_submit nologin;
create role distrik_intake_review nologin;

create table alliance_private.submissions (
  reference uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  request_fingerprint text not null check (request_fingerprint ~ '^[0-9a-f]{64}$'),
  kind text not null check (kind in ('application', 'session')),
  status text not null default 'pending' check (status in ('pending', 'in_review', 'closed')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  consent_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

revoke all on alliance_private.submissions from public, anon, authenticated, service_role;
alter table alliance_private.submissions enable row level security;

grant usage on schema alliance_private to distrik_intake_submit, distrik_intake_review;
grant insert (request_id, request_fingerprint, kind, data, consent_version)
  on alliance_private.submissions to distrik_intake_submit;
grant select (reference, request_id, request_fingerprint, status)
  on alliance_private.submissions to distrik_intake_submit;
grant select (reference, kind, status, data, consent_version, created_at, updated_at), update (status)
  on alliance_private.submissions to distrik_intake_review;

create policy allow_validated_submissions on alliance_private.submissions
  for insert to distrik_intake_submit with check (status = 'pending');
create policy allow_receipts on alliance_private.submissions
  for select to distrik_intake_submit using (true);
create policy allow_review on alliance_private.submissions
  for select to distrik_intake_review using (true);
create policy allow_status_change on alliance_private.submissions
  for update to distrik_intake_review using (true) with check (true);

create function alliance_private.record_status_change() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

revoke execute on function alliance_private.record_status_change() from public;

create trigger record_status_change
  before update of status on alliance_private.submissions
  for each row when (old.status is distinct from new.status)
  execute function alliance_private.record_status_change();
$alliance_migration$;

  execute $cms_migration$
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
$cms_migration$;

  if admin_user_id is not null then
    insert into cms_private.admin_members (user_id)
    values (admin_user_id);
  end if;

  for env_variable, login_role, role_group in
    values
      ('CMS_DATABASE_URL', 'distrik_cms_login', 'distrik_cms_runtime'),
      ('DATABASE_URL', 'distrik_alliance_submit_login', 'distrik_intake_submit'),
      ('ALLIANCE_REVIEW_DATABASE_URL', 'distrik_alliance_review_login', 'distrik_intake_review')
  loop
    database_password := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    execute format('create role %I login inherit password %L', login_role, database_password);
    execute format('grant %I to %I', role_group, login_role);
    return next;
  end loop;
end;
$distrik_setup$;

select * from pg_temp.setup_distrik_berisik(null::text);
