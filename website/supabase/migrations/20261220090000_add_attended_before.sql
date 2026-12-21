-- "Have you attended St. John's Hacks before?": Yes or No. Optional, so the
-- submit check doesn't change.
--
-- Run after 20261220080000_add_sleeping_plans.sql. Keep in step with
-- ATTENDED_BEFORE in lib/registration.ts.

alter table public.registrations
  add column attended_before text,
  add constraint registrations_attended_before check (attended_before in ('Yes', 'No'));

-- Hackers can answer (and change) it like their other answers.
grant insert (attended_before), update (attended_before) on table public.registrations to authenticated;
