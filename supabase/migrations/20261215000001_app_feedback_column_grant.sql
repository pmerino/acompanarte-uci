-- Anonymous callers may only set the answer columns: id and created_at are
-- always assigned by the database, so dates cannot be forged.
-- Applied to the Supabase project "acompanarte-uci" on 2026-12-15.
revoke insert on public.app_feedback from anon;
grant insert (language, app_version, role, usefulness, clarity, best_section, comment)
  on public.app_feedback to anon;
alter table public.app_feedback
  add constraint app_feedback_app_version_format
  check (app_version ~ '^[0-9A-Za-z.+-]{1,20}$');
