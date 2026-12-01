-- GermanForge is a personal app: only its owner can have an account, and the owner's
-- B1 Tutor (a Claude Code project on the owner's computer) shares its pathway, error log
-- and vocabulary with the website through gf_coach.
-- Idempotent: safe to run more than once (the Supabase GitHub integration re-applies it).
-- The owner's email addresses are inserted into gf_private.owners directly in the database,
-- never committed to this public repository.

create schema if not exists gf_private;

-- ── Owners ─────────────────────────────────────────────────────────────
create table if not exists gf_private.owners (
  email text primary key,
  constraint owners_lowercase check (email = lower(email))
);
revoke all on gf_private.owners from public, anon, authenticated;

-- True when the signed-in user's (confirmed) email belongs to the owner.
create or replace function gf_private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from gf_private.owners o
    where o.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function gf_private.is_owner() from public, anon;
grant execute on function gf_private.is_owner() to authenticated;

-- ── Sign-up gate (Auth hook "Before User Created") ──────────────────────
-- Rejects every new account whose email is not an owner's. While the owners table is
-- empty nothing is blocked, so the app can never lock its owner out by accident.
create or replace function public.gf_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(coalesce(event -> 'user' ->> 'email', ''));
begin
  if not exists (select 1 from gf_private.owners) then
    return '{}'::jsonb;
  end if;
  if exists (select 1 from gf_private.owners o where o.email = v_email) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object(
    'error', jsonb_build_object('http_code', 403, 'message', 'This GermanForge is private: sign-ups are closed.')
  );
end;
$$;
revoke all on function public.gf_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.gf_before_user_created(jsonb) to supabase_auth_admin;

-- ── Coach data from the B1 Tutor ────────────────────────────────────────
-- One document: { plan, state, errors, schreiben, vocab, progress, pushed_at }.
-- Only the owner can read it; it is written from the owner's computer (Claude Code with
-- the Supabase connection) through gf_private.coach_put.
create table if not exists public.gf_coach (
  id text primary key default 'owner',
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint gf_coach_single check (id = 'owner'),
  constraint gf_coach_object check (jsonb_typeof(data) = 'object'),
  constraint gf_coach_size check (octet_length(data::text) <= 1000000)
);
comment on table public.gf_coach is 'GermanForge: the owner''s B1 Tutor pathway, error log and vocabulary. Owner-only via RLS.';

alter table public.gf_coach enable row level security;
revoke all on public.gf_coach from anon, authenticated;
grant select on public.gf_coach to authenticated;

drop policy if exists gf_coach_owner on public.gf_coach;
create policy gf_coach_owner on public.gf_coach
  for select to authenticated
  using ((select gf_private.is_owner()));

drop policy if exists gf_coach_mfa on public.gf_coach;
create policy gf_coach_mfa on public.gf_coach
  as restrictive for select to authenticated
  using ((select gf_private.mfa_ok()));

create or replace function gf_private.coach_put(p_data jsonb)
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  insert into public.gf_coach (id, data, updated_at)
  values ('owner', p_data || jsonb_build_object('pushed_at', now()), now())
  on conflict (id) do update set data = excluded.data, updated_at = excluded.updated_at
  returning updated_at;
$$;
revoke all on function gf_private.coach_put(jsonb) from public, anon, authenticated;

-- ── What the website saw (for the B1 Tutor) ─────────────────────────────
-- The owner's in-app error statistics and latest mistakes, so a Claude session can
-- warm up with exactly the words and patterns the website caught.
create or replace function gf_private.web_report()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'email', u.email,
    'updated_at', p.updated_at,
    'version', p.version,
    'cards', (select count(*) from jsonb_object_keys(p.data -> 'cards')),
    'recent', p.data -> 'recent',
    'perf', p.data -> 'perf',
    'mistakes', p.data -> 'mistakes',
    'grammar', p.data -> 'grammar',
    'checks', p.data -> 'checks',
    'days', p.data -> 'days',
    'attempts', (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(p.data -> 'attempts') as a(k, v) where k like 'schreiben/%')
  )), '[]'::jsonb)
  from public.gf_progress p
  join auth.users u on u.id = p.user_id
  where lower(u.email) in (select email from gf_private.owners);
$$;
revoke all on function gf_private.web_report() from public, anon, authenticated;
