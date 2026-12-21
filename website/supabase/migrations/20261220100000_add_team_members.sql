-- The applicant's team members, typed as names separated by commas.
-- Optional, so the submit check doesn't change.
--
-- Run after 20261220090000_add_attended_before.sql. Keep in step with
-- lib/registration.ts.

alter table public.registrations
  add column team_members text,
  add constraint registrations_team_members check (char_length(team_members) <= 300);

-- Hackers can answer (and change) it like their other answers.
grant insert (team_members), update (team_members) on table public.registrations to authenticated;
