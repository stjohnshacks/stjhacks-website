-- No minimum age of 18 any more: the form offers ages 13 to 65, and any of
-- them can apply. The age check goes back to 13–100.
--
-- Run after 20261220010000_add_country.sql. Keep in step with
-- lib/registration.ts.

alter table public.registrations drop constraint registrations_age;
alter table public.registrations add constraint registrations_age check (age between 13 and 100);
