-- Existing portfolio projects only. Inherit the profile table's owner-only update policy.
alter table public.profile
  add column if not exists projects jsonb check (jsonb_typeof(projects) = 'array'),
  add column if not exists projects_version integer not null default 0,
  add column if not exists resume_url text default '/Resume.pdf';
notify pgrst, 'reload schema';
