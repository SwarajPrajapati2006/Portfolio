-- Run once in a NEW Supabase project, after creating your Auth user.
-- Replace YOUR_USER_UID below with that user's UUID (not an API key).
-- Create the public "portfolio-media" bucket separately in Storage.
begin;

create schema if not exists private;
create function private.is_portfolio_owner()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select auth.uid() = 'YOUR_USER_UID'::uuid;
$$;
revoke all on function private.is_portfolio_owner() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_portfolio_owner() to authenticated;

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0),
  icon text,
  percent integer not null check (percent between 0 and 100),
  position integer not null default 0
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  issuer text,
  date text,
  description text,
  image text not null,
  link text,
  position integer not null default 0
);

create table public.profile (
  id integer primary key default 1 check (id = 1),
  hero_image text,
  about_image text,
  projects jsonb check (jsonb_typeof(projects) = 'array'),
  projects_version integer not null default 0,
  resume_url text default '/Resume.pdf'
);
insert into public.profile (id) values (1);

alter table public.skills enable row level security;
alter table public.certificates enable row level security;
alter table public.profile enable row level security;
revoke all on public.skills, public.certificates, public.profile from public, anon, authenticated;
grant select on public.skills, public.certificates, public.profile to anon, authenticated;
grant insert, update, delete on public.skills, public.certificates to authenticated;
grant update on public.profile to authenticated;

-- These tables contain published portfolio information only.
create policy "Public skills" on public.skills for select to anon, authenticated using (true);
create policy "Public certificates" on public.certificates for select to anon, authenticated using (true);
create policy "Public profile" on public.profile for select to anon, authenticated using (true);
create policy "Owner manages skills" on public.skills for all to authenticated
  using ((select private.is_portfolio_owner())) with check ((select private.is_portfolio_owner()));
create policy "Owner manages certificates" on public.certificates for all to authenticated
  using ((select private.is_portfolio_owner())) with check ((select private.is_portfolio_owner()));
create policy "Owner updates profile" on public.profile for update to authenticated
  using ((select private.is_portfolio_owner())) with check ((select private.is_portfolio_owner()));

-- A public bucket permits downloads by URL. Only the owner can list or modify files.
create policy "Owner manages portfolio uploads" on storage.objects for all to authenticated
  using (bucket_id = 'portfolio-media' and (select private.is_portfolio_owner()))
  with check (bucket_id = 'portfolio-media' and (select private.is_portfolio_owner()));

commit;
