-- Anonymous feedback about the app ("Tu opinión").
-- Applied to the Supabase project "acompanarte-uci" on 2026-12-15.
-- The app can only insert: no select, update or delete for anon.
create table public.app_feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  language text not null check (language in ('es','en')),
  app_version text not null check (char_length(app_version) between 1 and 20),
  role text check (role in ('family','patient','professional','other')),
  usefulness smallint not null check (usefulness between 1 and 5),
  clarity text check (clarity in ('yes','partly','no')),
  best_section text check (best_section in ('conditions','devices','info','help','safety','other')),
  comment text check (char_length(comment) <= 500)
);
alter table public.app_feedback enable row level security;
revoke all on public.app_feedback from anon, authenticated;
grant insert on public.app_feedback to anon;
create policy "anon_insert_only" on public.app_feedback
  for insert to anon with check (true);
