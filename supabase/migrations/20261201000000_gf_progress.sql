-- GermanForge cloud progress.
-- One JSON document per user, versioned so several devices can sync safely, plus one
-- automatic snapshot per day (kept for 30 days) so a bad sync can always be undone.
-- Idempotent: safe to run more than once (the Supabase GitHub integration re-applies it).

-- ── Private helpers (not exposed through the Data API) ─────────────────────
create schema if not exists gf_private;
revoke all on schema gf_private from public, anon;
grant usage on schema gf_private to authenticated;

-- True when the caller has passed two-factor auth, or has no verified factor.
create or replace function gf_private.mfa_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors f
        where f.user_id = auth.uid() and f.status = 'verified'
      );
$$;
revoke all on function gf_private.mfa_ok() from public, anon;
grant execute on function gf_private.mfa_ok() to authenticated;

-- ── Tables ──────────────────────────────────────────────────────────────
create table if not exists public.gf_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  version    integer not null default 1,
  device     text,
  updated_at timestamptz not null default now(),
  constraint gf_progress_object check (jsonb_typeof(data) = 'object'),
  constraint gf_progress_size check (octet_length(data::text) <= 2000000),
  constraint gf_progress_version check (version > 0),
  constraint gf_progress_device check (device is null or char_length(device) <= 80)
);

create table if not exists public.gf_snapshots (
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null,
  data       jsonb not null,
  version    integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day),
  constraint gf_snapshots_size check (octet_length(data::text) <= 2000000)
);

comment on table public.gf_progress is 'GermanForge: each learner''s progress document (cards, stats, settings). Owner-only via RLS.';
comment on table public.gf_snapshots is 'GermanForge: the progress document as it was before the first save of each day, kept 30 days.';

-- ── Privileges and row level security ───────────────────────────────────
alter table public.gf_progress enable row level security;
alter table public.gf_snapshots enable row level security;

revoke all on public.gf_progress, public.gf_snapshots from anon, authenticated;
grant select, insert, update, delete on public.gf_progress to authenticated;
grant select, insert, delete on public.gf_snapshots to authenticated;

drop policy if exists gf_progress_own on public.gf_progress;
create policy gf_progress_own on public.gf_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists gf_progress_mfa on public.gf_progress;
create policy gf_progress_mfa on public.gf_progress
  as restrictive for all to authenticated
  using ((select gf_private.mfa_ok()))
  with check ((select gf_private.mfa_ok()));

drop policy if exists gf_snapshots_own on public.gf_snapshots;
create policy gf_snapshots_own on public.gf_snapshots
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists gf_snapshots_mfa on public.gf_snapshots;
create policy gf_snapshots_mfa on public.gf_snapshots
  as restrictive for all to authenticated
  using ((select gf_private.mfa_ok()))
  with check ((select gf_private.mfa_ok()));

-- ── Save with optimistic concurrency ────────────────────────────────────
-- p_base is the version the client last saw. If another device saved in between,
-- nothing is written and the current server copy is returned so the client can merge.
create or replace function public.gf_save_progress(p_data jsonb, p_base integer, p_device text default null)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_cur public.gf_progress%rowtype;
  v_day date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'progress must be a JSON object' using errcode = '22023';
  end if;
  if octet_length(p_data::text) > 2000000 then
    raise exception 'progress is too large' using errcode = '54000';
  end if;

  select * into v_cur from public.gf_progress where user_id = v_uid for update;

  if not found then
    insert into public.gf_progress (user_id, data, version, device)
    values (v_uid, p_data, 1, left(p_device, 80))
    on conflict (user_id) do nothing;
    if found then
      return jsonb_build_object('ok', true, 'version', 1);
    end if;
    -- Another device created the row a moment ago.
    select * into v_cur from public.gf_progress where user_id = v_uid for update;
  end if;

  if v_cur.version <> coalesce(p_base, 0) then
    return jsonb_build_object('ok', false, 'version', v_cur.version, 'data', v_cur.data, 'updated_at', v_cur.updated_at);
  end if;

  insert into public.gf_snapshots (user_id, day, data, version)
  values (v_uid, v_day, v_cur.data, v_cur.version)
  on conflict (user_id, day) do nothing;
  delete from public.gf_snapshots where user_id = v_uid and day < v_day - 30;

  update public.gf_progress
     set data = p_data, version = v_cur.version + 1, device = left(p_device, 80), updated_at = now()
   where user_id = v_uid;

  return jsonb_build_object('ok', true, 'version', v_cur.version + 1);
end;
$$;
revoke all on function public.gf_save_progress(jsonb, integer, text) from public, anon;
grant execute on function public.gf_save_progress(jsonb, integer, text) to authenticated;

-- ── Delete my account ───────────────────────────────────────────────────
-- Removes the caller's auth user; progress and snapshots go with it (on delete cascade).
create or replace function public.gf_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if not gf_private.mfa_ok() then
    raise exception 'two-factor check required' using errcode = '42501';
  end if;
  delete from auth.users where id = v_uid;
end;
$$;
revoke all on function public.gf_delete_account() from public, anon;
grant execute on function public.gf_delete_account() to authenticated;

-- ── Harden functions left over from the first version of the app ────────
do $$
begin
  -- Trigger functions run on their own; nobody needs to call them through the API.
  if to_regprocedure('public.handle_new_user()') is not null then
    alter function public.handle_new_user() set search_path = '';
    revoke execute on function public.handle_new_user() from public, anon, authenticated;
  end if;
  if to_regprocedure('public.update_daily_progress_timestamp()') is not null then
    alter function public.update_daily_progress_timestamp() set search_path = '';
    revoke execute on function public.update_daily_progress_timestamp() from public, anon, authenticated;
  end if;
end;
$$;
