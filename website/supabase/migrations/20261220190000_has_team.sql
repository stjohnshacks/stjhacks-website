-- "Do you have a team?": Yes or No. When it's Yes, the names stay in
-- team_members, as before. Optional, so the submit check doesn't change.
--
-- Safe to run again. Run after 20261220180000_mlh_code_of_conduct_only.sql.
-- Keep in step with HAS_TEAM in lib/registration.ts.

alter table public.registrations
  add column if not exists has_team text;

alter table public.registrations
  drop constraint if exists registrations_has_team;
alter table public.registrations
  add constraint registrations_has_team check (has_team in ('Yes', 'No'));

-- Hackers can answer (and change) it like their other answers.
grant insert (has_team), update (has_team) on table public.registrations to authenticated;
