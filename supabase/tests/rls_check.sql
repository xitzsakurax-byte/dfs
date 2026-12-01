-- Manual security check for the gf_* tables. Paste into the Supabase SQL editor and run.
-- It impersonates the owner, another user, an anonymous visitor and a 2FA user, then
-- raises an exception on purpose so everything is rolled back. Read the result in the error.
-- Replace the victim uuid with a real auth user id first.

do $$
declare
  r text := '';
  victim uuid := 'aa9479bd-6a4d-46be-bd7f-3a2ceee32ab9';
  n int;
  j jsonb;
begin
  -- 1. The owner saves three times; the third uses a stale base version.
  perform set_config('request.jwt.claims', json_build_object('sub', victim, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
  r := r || ' | save1=' || public.gf_save_progress('{"v":2,"a":1}', 0, 'test')::text;
  r := r || ' | save2=' || public.gf_save_progress('{"v":2,"a":2}', 1, 'test')::text;
  r := r || ' | stale=' || public.gf_save_progress('{"v":2,"a":3}', 1, 'test')::text;
  select version into n from public.gf_progress; r := r || ' | version=' || n;
  select count(*) into n from public.gf_snapshots; r := r || ' | snaps=' || n;
  begin
    j := public.gf_save_progress('[1,2]', 2, 'test'); r := r || ' | array=ALLOWED';
  exception when others then r := r || ' | array=denied(' || sqlstate || ')';
  end;

  -- 2. Another signed-in user.
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000001', 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
  select count(*) into n from public.gf_progress; r := r || ' | other_sees=' || n;
  select count(*) into n from public.gf_snapshots; r := r || ' | other_snaps=' || n;
  update public.gf_progress set data = '{"hacked":true}' where user_id = victim;
  get diagnostics n = row_count; r := r || ' | other_updated=' || n;
  delete from public.gf_progress where user_id = victim;
  get diagnostics n = row_count; r := r || ' | other_deleted=' || n;
  begin
    insert into public.gf_progress (user_id, data) values (victim, '{"x":1}');
    r := r || ' | other_insert=ALLOWED';
  exception when others then r := r || ' | other_insert=denied(' || sqlstate || ')';
  end;

  -- 3. Not signed in (anon key only).
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('role', 'anon', true);
  begin
    select count(*) into n from public.gf_progress; r := r || ' | anon_read=ALLOWED';
  exception when others then r := r || ' | anon_read=denied(' || sqlstate || ')';
  end;
  begin
    j := public.gf_save_progress('{"v":2}', 0, 'x'); r := r || ' | anon_save=ALLOWED';
  exception when others then r := r || ' | anon_save=denied(' || sqlstate || ')';
  end;
  begin
    perform public.gf_delete_account(); r := r || ' | anon_delete=ALLOWED';
  exception when others then r := r || ' | anon_delete=denied(' || sqlstate || ')';
  end;
  begin
    perform gf_private.mfa_ok(); r := r || ' | anon_private=ALLOWED';
  exception when others then r := r || ' | anon_private=denied(' || sqlstate || ')';
  end;

  -- 4. Owner with a verified 2FA factor: aal1 is blocked, aal2 passes.
  perform set_config('role', 'postgres', true);
  insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret)
  values (gen_random_uuid(), victim, 'rls-test', 'totp', 'verified', now(), now(), 'x');
  perform set_config('request.jwt.claims', json_build_object('sub', victim, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
  select count(*) into n from public.gf_progress; r := r || ' | mfa_aal1_sees=' || n;
  begin
    j := public.gf_save_progress('{"v":2,"a":9}', 2, 'test'); r := r || ' | mfa_aal1_save=' || j::text;
  exception when others then r := r || ' | mfa_aal1_save=denied(' || sqlstate || ')';
  end;
  begin
    perform public.gf_delete_account(); r := r || ' | mfa_aal1_delete=ALLOWED';
  exception when others then r := r || ' | mfa_aal1_delete=denied(' || sqlstate || ')';
  end;
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', json_build_object('sub', victim, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  perform set_config('role', 'authenticated', true);
  select count(*) into n from public.gf_progress; r := r || ' | mfa_aal2_sees=' || n;
  r := r || ' | mfa_aal2_save=' || public.gf_save_progress('{"v":2,"a":9}', 2, 'test')::text;

  raise exception 'RLS TEST (rolled back)%', r;
end $$;
