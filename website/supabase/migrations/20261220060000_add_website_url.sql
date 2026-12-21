-- A personal website link on the registration form, beside the existing
-- portfolio link (portfolio_url, which until now was "Website or
-- portfolio"). Optional, up to 300 characters like the other links.
--
-- Run after 20261220050000_require_resume.sql. Keep in step with
-- lib/registration.ts.

alter table public.registrations
  add column website_url text,
  add constraint registrations_website_url check (char_length(website_url) <= 300);

-- Hackers can answer (and change) it like their other answers.
grant insert (website_url), update (website_url) on table public.registrations to authenticated;
