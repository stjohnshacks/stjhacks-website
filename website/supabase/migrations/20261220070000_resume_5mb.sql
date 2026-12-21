-- Resumes can now be up to 5 MB (were 2 MB). The browser uploads them
-- straight to this bucket (lib/resume-upload.ts), so the bucket's own limit
-- is what holds. Still PDFs only, one per hacker at <user id>/resume.pdf.
--
-- Run after 20261220060000_add_website_url.sql. Keep in step with
-- RESUME_MAX_BYTES in lib/registration.ts.

update storage.buckets
set file_size_limit = 5242880
where id = 'resumes';
