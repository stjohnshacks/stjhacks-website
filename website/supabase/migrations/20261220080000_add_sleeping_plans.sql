-- Where the applicant plans to sleep during the event: "I plan to sleep at
-- the venue" or "I have accommodations elsewhere". Optional, so the submit
-- check doesn't change.
--
-- Run after 20261220070000_resume_5mb.sql. Keep in step with SLEEPING_PLANS
-- in lib/registration.ts.

alter table public.registrations
  add column sleeping_plans text,
  add constraint registrations_sleeping_plans check (char_length(sleeping_plans) <= 100);

-- Hackers can answer (and change) it like their other answers.
grant insert (sleeping_plans), update (sleeping_plans) on table public.registrations to authenticated;
