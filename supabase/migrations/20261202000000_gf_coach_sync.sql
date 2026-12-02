-- Live two-way sync between the owner's Mac (B1 Tutor folder + B1 Pathway widget) and the website.
--  · The Mac sync agent calls gf_coach_sync(token, pack, consumed) whenever a tutor file changes
--    (and every couple of minutes): it pushes the latest pack and receives the ticks made on the
--    website that it has not written into state.json yet.
--  · The website calls gf_coach_tick(task, done) when the owner ticks or unticks a task (e.g. on
--    the phone); the change shows at once and the agent writes it into state.json, so the menu-bar
--    widget sees it too.
-- Device tokens are stored only as SHA-256 hashes; a token can do nothing except this sync.
-- Light on the server: a "still here" call only touches the small push_tokens row, each token
-- gets at most 20 calls a minute, and the website polls gf_coach_status (a few bytes) and
-- fetches the whole document only when it changed.
-- Idempotent: safe to run more than once.

create schema if not exists gf_private;

create table if not exists gf_private.push_tokens (
  id         bigserial primary key,
  token_hash text not null unique,
  label      text,
  created_at timestamptz not null default now(),
  last_used  timestamptz
);
alter table gf_private.push_tokens add column if not exists win_start timestamptz not null default now();
alter table gf_private.push_tokens add column if not exists win_calls integer not null default 0;
revoke all on gf_private.push_tokens from public, anon, authenticated;

-- One row per tick/untick made on the website. "consumed" = the Mac has applied it.
create table if not exists gf_private.web_ticks (
  id       bigserial primary key,
  task_id  text not null,
  op       text not null default 'done',
  done_at  timestamptz not null default now(),
  consumed boolean not null default false,
  constraint web_ticks_op check (op in ('done', 'undo'))
);
create index if not exists web_ticks_pending on gf_private.web_ticks (id) where not consumed;
revoke all on gf_private.web_ticks from public, anon, authenticated;

-- Apply the website's pending ticks/unticks on top of a done-map, latest per task wins.
create or replace function gf_private.with_pending(p_done jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb := case when jsonb_typeof(p_done) = 'object' then p_done else '{}'::jsonb end;
  r record;
begin
  for r in
    select distinct on (task_id) task_id, op, done_at
    from gf_private.web_ticks where not consumed
    order by task_id, id desc
  loop
    if r.op = 'done' then
      if not v ? r.task_id then
        v := v || jsonb_build_object(r.task_id, extract(epoch from r.done_at));
      end if;
    else
      v := v - r.task_id;
    end if;
  end loop;
  return v;
end;
$$;
revoke all on function gf_private.with_pending(jsonb) from public, anon, authenticated;

drop function if exists gf_private.pending_ticks();

-- Store a pack from the tutor. Pending website ticks are applied on top, so a push from the
-- Mac can never hide a tick that the Mac has not seen yet.
create or replace function gf_private.coach_put(p_data jsonb)
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  insert into public.gf_coach (id, data, updated_at)
  values (
    'owner',
    case when jsonb_typeof(p_data -> 'state') = 'object'
      then jsonb_set(p_data, '{state,done}', gf_private.with_pending(p_data -> 'state' -> 'done'))
      else p_data
    end || jsonb_build_object('pushed_at', now()),
    now()
  )
  on conflict (id) do update set data = excluded.data, updated_at = excluded.updated_at
  returning updated_at;
$$;
revoke all on function gf_private.coach_put(jsonb) from public, anon, authenticated;

drop function if exists public.gf_coach_sync(text, jsonb, bigint[]);

-- Called by the Mac sync agent with the publishable key + its device token.
create or replace function public.gf_coach_sync(p_token text, p_data jsonb default null, p_consumed bigint[] default '{}')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text := encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  v_ticks jsonb;
  v_calls integer;
begin
  -- Tokens are 256-bit random values, so guessing is hopeless; no pg_sleep here, because a
  -- sleeping call would hold a database connection open for anyone spamming bad tokens.
  if length(coalesce(p_token, '')) < 40 then
    raise exception 'invalid sync token' using errcode = '28000';
  end if;
  update gf_private.push_tokens
     set last_used = now(),
         win_calls = case when win_start < now() - interval '1 minute' then 1 else win_calls + 1 end,
         win_start = case when win_start < now() - interval '1 minute' then now() else win_start end
   where token_hash = v_hash
  returning win_calls into v_calls;
  if v_calls is null then
    raise exception 'invalid sync token' using errcode = '28000';
  end if;
  if v_calls > 20 then
    raise exception 'too many sync calls, slow down' using errcode = '54000';
  end if;

  if coalesce(array_length(p_consumed, 1), 0) > 0 then
    update gf_private.web_ticks set consumed = true where id = any (p_consumed) and not consumed;
  end if;

  if p_data is not null then
    if jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 900000 then
      raise exception 'bad pack' using errcode = '22023';
    end if;
    perform gf_private.coach_put(p_data);
    -- Old consumed rows are only history; keep the table small.
    delete from gf_private.web_ticks where consumed and done_at < now() - interval '60 days';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'task', task_id, 'op', op, 'at', extract(epoch from done_at)) order by id), '[]'::jsonb)
    into v_ticks
    from gf_private.web_ticks where not consumed;

  return jsonb_build_object('ok', true, 'ticks', v_ticks, 'updated_at', (select updated_at from public.gf_coach where id = 'owner'));
end;
$$;
revoke all on function public.gf_coach_sync(text, jsonb, bigint[]) from public;
grant execute on function public.gf_coach_sync(text, jsonb, bigint[]) to anon, authenticated;

drop function if exists public.gf_coach_tick(text);

-- The owner ticks (p_done = true) or unticks a pathway task on the website.
create or replace function public.gf_coach_tick(p_task text, p_done boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_done jsonb;
begin
  if not gf_private.is_owner() or not gf_private.mfa_ok() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_task is null or p_task !~ '^[A-Za-z0-9_-]{1,40}$' then
    raise exception 'bad task id' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.gf_coach c, jsonb_array_elements(c.data -> 'plan' -> 'days') d, jsonb_array_elements(d -> 'tasks') t
    where c.id = 'owner' and t ->> 'id' = p_task
  ) then
    raise exception 'unknown task' using errcode = '22023';
  end if;

  select coalesce(c.data -> 'state' -> 'done', '{}'::jsonb) into v_done from public.gf_coach c where c.id = 'owner' for update;
  if (v_done ? p_task) = coalesce(p_done, true) then
    return jsonb_build_object('ok', true, 'already', true, 'done', v_done, 'updated_at', (select updated_at from public.gf_coach where id = 'owner'));
  end if;

  -- Only the latest change per task matters to the Mac.
  update gf_private.web_ticks set consumed = true where task_id = p_task and not consumed;
  insert into gf_private.web_ticks (task_id, op) values (p_task, case when coalesce(p_done, true) then 'done' else 'undo' end);

  v_done := case when coalesce(p_done, true)
    then v_done || jsonb_build_object(p_task, extract(epoch from now()))
    else v_done - p_task end;
  update public.gf_coach
     set data = jsonb_set(data, '{state,done}', v_done, true),
         updated_at = now()
   where id = 'owner';
  return jsonb_build_object('ok', true, 'done', v_done, 'updated_at', now());
end;
$$;
revoke all on function public.gf_coach_tick(text, boolean) from public, anon;
grant execute on function public.gf_coach_tick(text, boolean) to authenticated;

-- What the website polls: a few bytes, so it can check often and fetch gf_coach only on change.
create or replace function public.gf_coach_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not gf_private.is_owner() or not gf_private.mfa_ok() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'updated_at', (select updated_at from public.gf_coach where id = 'owner'),
    'agent_seen', (select max(last_used) from gf_private.push_tokens),
    'pending', (select count(*) from gf_private.web_ticks where not consumed)
  );
end;
$$;
revoke all on function public.gf_coach_status() from public, anon;
grant execute on function public.gf_coach_status() to authenticated;
