-- The optional "About you" questions on the final step (MLH's standard
-- demographics). All optional, so the submit check doesn't change.
--   gender              (existing) now MLH's list, or what they typed under
--                       "Prefer to self-describe"
--   pronouns            new: MLH's list, or what they typed under "Other"
--   race_ethnicity      (existing) now MLH's list, pick all that apply
--   race_other          new: what they typed under "Other (Please Specify)"
--   underrepresented    new: Yes / No / Unsure
--   sexual_orientation  new: MLH's list
--   highest_education   new: MLH's education levels
-- "First in your family to go to college?" is no longer asked; its column
-- (first_generation) and any answers stay as they are.
--
-- Safe to run again. Run after 20261220120000_drop_old_short_answers.sql.
-- Keep in step with lib/registration.ts.

alter table public.registrations
  add column if not exists pronouns text,
  add column if not exists race_other text,
  add column if not exists underrepresented text,
  add column if not exists sexual_orientation text,
  add column if not exists highest_education text,
  drop constraint if exists registrations_about_you;

alter table public.registrations
  add constraint registrations_about_you check (
    char_length(pronouns) <= 50
    and char_length(race_other) <= 100
    and underrepresented in ('Yes', 'No', 'Unsure')
    and char_length(sexual_orientation) <= 100
    and char_length(highest_education) <= 100
  );

-- Hackers can answer (and change) them like their other answers.
grant insert (pronouns, race_other, underrepresented, sexual_orientation, highest_education),
  update (pronouns, race_other, underrepresented, sexual_orientation, highest_education)
  on table public.registrations to authenticated;
