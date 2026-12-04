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
