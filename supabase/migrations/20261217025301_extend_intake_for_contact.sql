alter table alliance_private.submissions
  drop constraint submissions_kind_check,
  add constraint submissions_kind_check check (kind in ('application', 'session', 'support', 'contact'));

update alliance_private.submissions
set kind = data->>'inboxKind', data = data - 'inboxKind'
where kind = 'application' and data->>'inboxKind' in ('support', 'contact');
