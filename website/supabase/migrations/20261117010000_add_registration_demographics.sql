-- Optional demographic questions on the registration form, so organizers can
-- get a sense of who St. John's Hacks reaches. They're never required and
-- aren't used to decide who gets in; the privacy policy says so.
--
-- Run after 20261117000000_create_registrations.sql. Keep the answer lists in
-- step with lib/registration.ts.

alter table public.registrations
  add column gender text,
  add column race_ethnicity text[] not null default '{}',
  add column first_generation text,
  add constraint registrations_demographics check (
    char_length(gender) <= 50
    and char_length(first_generation) <= 50
    and cardinality(race_ethnicity) <= 20
  );

-- Hackers can answer (and change) these like their other answers.
grant insert (gender, race_ethnicity, first_generation), update (gender, race_ethnicity, first_generation)
  on table public.registrations to authenticated;
