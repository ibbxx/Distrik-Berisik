alter table alliance_private.submissions
  drop constraint submissions_kind_check,
  add constraint submissions_kind_check check (kind in ('application', 'session', 'support'));

create index alliance_submissions_review_order
  on alliance_private.submissions (created_at desc, reference desc);
