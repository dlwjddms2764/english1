-- =====================================================================
-- 중1 문법 어드벤처: Supabase 데이터베이스 설정
-- 사용법: Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여 넣고 Run
--        (맨 아래 '교사 비밀번호'를 먼저 원하는 비밀번호로 바꾸세요)
-- 여러 번 실행해도 안전합니다. 학생 기록은 지워지지 않습니다.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- 반
create table if not exists public.classes (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(name) between 1 and 20),
  sort int not null default 0,
  unlock_all boolean not null default false,
  created_at timestamptz not null default now()
);

-- 학생과 학습 기록 (기록은 data 칸에 JSON으로 저장)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id bigint not null references public.classes(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  data jsonb not null default '{}'::jsonb,
  points int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_id, name)
);

-- 설정 (교사 비밀번호는 암호화해서 저장)
create table if not exists public.settings (
  key text primary key,
  value text not null
);

-- 표에 직접 접근은 막고, 아래 함수로만 읽고 쓰게 합니다.
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.settings enable row level security;
revoke all on public.classes, public.students, public.settings from anon, authenticated;

-- ---------- 내부 도우미: 교사 비밀번호 확인 ----------
create or replace function public._check_teacher(p_password text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (
    select 1 from settings where key = 'teacher_password' and value = crypt(p_password, value)
  ) then
    perform pg_sleep(1); -- 비밀번호를 마구 대입하지 못하게 느리게
    raise exception 'wrong_password';
  end if;
end $$;
revoke all on function public._check_teacher(text) from public, anon, authenticated;

-- ---------- 학생용 ----------
create or replace function public.list_classes()
returns table (id bigint, name text, unlock_all boolean)
language sql security definer set search_path = public as $$
  select id, name, unlock_all from classes order by sort, id;
$$;

create or replace function public.student_login(p_class_id bigint, p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare r students;
begin
  p_name := btrim(regexp_replace(p_name, '\s+', ' ', 'g'));
  if char_length(p_name) < 1 or char_length(p_name) > 20 then raise exception 'bad_name'; end if;
  insert into students (class_id, name) values (p_class_id, p_name) on conflict (class_id, name) do nothing;
  select * into r from students where class_id = p_class_id and name = p_name;
  return json_build_object('id', r.id, 'data', r.data,
    'unlock_all', (select unlock_all from classes where id = p_class_id));
end $$;

create or replace function public.student_save(p_id uuid, p_data jsonb, p_points int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if pg_column_size(p_data) > 300000 then raise exception 'too_large'; end if;
  update students set data = p_data, points = greatest(0, p_points), updated_at = now() where id = p_id;
end $$;

create or replace function public.class_ranking(p_class_id bigint)
returns table (name text, points int)
language sql security definer set search_path = public as $$
  select name, points from students where class_id = p_class_id order by points desc, name;
$$;

-- ---------- 교사용 (모두 비밀번호 필요) ----------
create or replace function public.teacher_check(p_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  return true;
end $$;

create or replace function public.teacher_list_students(p_password text, p_class_id bigint)
returns table (id uuid, name text, data jsonb, points int, updated_at timestamptz)
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  return query select s.id, s.name, s.data, s.points, s.updated_at
    from students s where s.class_id = p_class_id order by s.name;
end $$;

create or replace function public.teacher_save_class(p_password text, p_id bigint, p_name text)
returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare new_id bigint;
begin
  perform _check_teacher(p_password);
  if p_id is null then
    insert into classes (name, sort) values (btrim(p_name), coalesce((select max(sort) + 1 from classes), 0))
      returning id into new_id;
    return new_id;
  end if;
  update classes set name = btrim(p_name) where id = p_id;
  return p_id;
end $$;

create or replace function public.teacher_delete_class(p_password text, p_id bigint)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  delete from classes where id = p_id;
end $$;

create or replace function public.teacher_set_unlock(p_password text, p_id bigint, p_value boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  update classes set unlock_all = p_value where id = p_id;
end $$;

create or replace function public.teacher_delete_student(p_password text, p_id uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  delete from students where id = p_id;
end $$;

create or replace function public.teacher_change_password(p_password text, p_new text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _check_teacher(p_password);
  if char_length(p_new) < 4 then raise exception 'short_password'; end if;
  update settings set value = crypt(p_new, gen_salt('bf')) where key = 'teacher_password';
end $$;

grant execute on function public.list_classes(), public.student_login(bigint, text),
  public.student_save(uuid, jsonb, int), public.class_ranking(bigint), public.teacher_check(text),
  public.teacher_list_students(text, bigint), public.teacher_save_class(text, bigint, text),
  public.teacher_delete_class(text, bigint), public.teacher_set_unlock(text, bigint, boolean),
  public.teacher_delete_student(text, uuid), public.teacher_change_password(text, text)
  to anon, authenticated;

-- =====================================================================
-- 3차: 실시간 퀴즈 대결
-- =====================================================================

create table if not exists public.battles (
  code text primary key,
  class_id bigint references public.classes(id) on delete cascade,
  title text not null default '',
  questions jsonb not null,
  time_limit int not null default 20 check (time_limit between 5 and 120),
  state text not null default 'lobby' check (state in ('lobby', 'question', 'reveal', 'end')),
  current int not null default -1,
  started_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.battle_players (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.battles(code) on delete cascade,
  name text not null,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  unique (code, name)
);

create table if not exists public.battle_answers (
  player_id uuid not null references public.battle_players(id) on delete cascade,
  code text not null references public.battles(code) on delete cascade,
  q int not null,
  choice int not null,
  correct boolean not null,
  points int not null,
  primary key (player_id, q)
);

alter table public.battles enable row level security;
alter table public.battle_players enable row level security;
alter table public.battle_answers enable row level security;
revoke all on public.battles, public.battle_players, public.battle_answers from anon, authenticated;

-- teams: 0 = 개인전, 2~4 = 팀 수 / team: 참가자의 팀 번호(0부터)
alter table public.battles add column if not exists teams int not null default 0;
alter table public.battle_players add column if not exists team int;
-- team_names: 선생님이 지은 팀 이름 (비어 있으면 기본 이름)
alter table public.battles add column if not exists team_names jsonb;

-- 예전(팀 없는) 대결 만들기 함수는 지우고 새로 만듭니다.
drop function if exists public.battle_create(text, bigint, text, jsonb, int);
drop function if exists public.battle_create(text, bigint, text, jsonb, int, int);

-- 대결 만들기 (교사): 입장 코드 4자리를 돌려줍니다.
create or replace function public.battle_create(p_password text, p_class_id bigint, p_title text, p_questions jsonb, p_time_limit int, p_teams int default 0, p_team_names jsonb default null)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; v_names jsonb;
begin
  perform _check_teacher(p_password);
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 30 then
    raise exception 'bad_questions';
  end if;
  if p_teams is null or p_teams not in (0, 2, 3, 4) then raise exception 'bad_teams'; end if;
  if p_teams > 0 and p_team_names is not null then
    if jsonb_typeof(p_team_names) <> 'array' or jsonb_array_length(p_team_names) > 4 then raise exception 'bad_teams'; end if;
    -- 팀 이름은 앞뒤 빈칸을 빼고 10자까지
    select jsonb_agg(left(btrim(e), 10) order by n) into v_names from jsonb_array_elements_text(p_team_names) with ordinality as t(e, n);
  end if;
  delete from battles where created_at < now() - interval '1 day';
  loop
    v_code := lpad(floor(random() * 10000)::int::text, 4, '0');
    exit when not exists (select 1 from battles where code = v_code);
  end loop;
  insert into battles (code, class_id, title, questions, time_limit, teams, team_names)
    values (v_code, p_class_id, left(coalesce(p_title, ''), 60), p_questions, p_time_limit, p_teams, v_names);
  return v_code;
end $$;

-- 대결 참가 (학생): 같은 이름으로 다시 들어오면 같은 참가자(같은 팀)로 이어집니다.
-- 팀전이면 사람이 가장 적은 팀에 자동으로 들어갑니다.
create or replace function public.battle_join(p_code text, p_class_id bigint, p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare b battles; v_name text; v_id uuid; v_team int;
begin
  select * into b from battles where code = p_code for update;
  if not found then raise exception 'no_battle'; end if;
  if b.state = 'end' then raise exception 'battle_ended'; end if;
  if b.class_id is not null and b.class_id <> p_class_id then raise exception 'other_class'; end if;
  v_name := btrim(p_name);
  if char_length(v_name) < 1 or char_length(v_name) > 20 then raise exception 'bad_name'; end if;
  if b.class_id is null then
    v_name := coalesce((select name from classes where id = p_class_id) || ' ', '') || v_name;
  end if;
  if b.teams > 0 then
    select t.i into v_team from generate_series(0, b.teams - 1) as t(i)
      order by (select count(*) from battle_players p where p.code = p_code and p.team = t.i), random() limit 1;
  end if;
  insert into battle_players (code, name, team) values (p_code, v_name, v_team) on conflict (code, name) do nothing;
  select id, team into v_id, v_team from battle_players where code = p_code and name = v_name;
  return json_build_object('player_id', v_id, 'name', v_name, 'team', v_team);
end $$;

-- 답 제출 (학생): 정답이면 남은 시간에 따라 500~1000점. 시간은 서버 시계로 잽니다.
create or replace function public.battle_answer(p_code text, p_player_id uuid, p_q int, p_choice int)
returns void language plpgsql security definer set search_path = public as $$
declare b battles; v_elapsed float; v_correct boolean; v_points int; v_rows int;
begin
  select * into b from battles where code = p_code;
  if not found or b.state <> 'question' or b.current <> p_q then return; end if;
  if not exists (select 1 from battle_players where id = p_player_id and code = p_code) then return; end if;
  v_elapsed := extract(epoch from clock_timestamp() - b.started_at);
  if v_elapsed > b.time_limit + 1 then return; end if;
  v_correct := (b.questions -> b.current ->> 'answer')::int = p_choice;
  v_points := case when v_correct then 500 + round(500 * greatest(0, 1 - v_elapsed / b.time_limit))::int else 0 end;
  insert into battle_answers (player_id, code, q, choice, correct, points)
    values (p_player_id, p_code, p_q, p_choice, v_correct, v_points) on conflict do nothing;
  get diagnostics v_rows = row_count;
  if v_rows > 0 and v_points > 0 then
    update battle_players set score = score + v_points where id = p_player_id;
  end if;
end $$;

-- 진행 (교사): 'next' = 다음 단계로, 'end' = 바로 끝내기, 'shuffle' = (시작 전) 팀 다시 섞기
create or replace function public.battle_control(p_password text, p_code text, p_action text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare b battles;
begin
  perform _check_teacher(p_password);
  select * into b from battles where code = p_code for update;
  if not found then raise exception 'no_battle'; end if;
  if p_action = 'end' then
    update battles set state = 'end' where code = p_code;
  elsif p_action = 'shuffle' then
    if b.state = 'lobby' and b.teams > 0 then
      update battle_players p set team = s.rn % b.teams
        from (select id, row_number() over (order by random()) - 1 as rn from battle_players where code = p_code) s
        where p.id = s.id;
    end if;
  elsif b.state = 'question' then
    update battles set state = 'reveal' where code = p_code;
  elsif b.state in ('lobby', 'reveal') then
    if b.current + 1 >= jsonb_array_length(b.questions) then
      update battles set state = 'end' where code = p_code;
    else
      update battles set state = 'question', current = b.current + 1, started_at = clock_timestamp() where code = p_code;
    end if;
  end if;
end $$;

-- 현재 상황 (TV 화면과 학생 화면이 1초마다 물어봄)
-- 팀 점수 = 팀원 점수의 평균 (팀 인원이 달라도 공평하게)
create or replace function public.battle_state(p_code text, p_player_id uuid default null)
returns json language plpgsql security definer set search_path = public as $$
declare b battles; v_q jsonb; v_me json; v_reveal json; v_remaining int; v_hide int; v_teams jsonb; v_my_team int;
begin
  select * into b from battles where code = p_code;
  if not found then raise exception 'no_battle'; end if;
  v_q := case when b.current >= 0 then b.questions -> b.current end;
  if b.state = 'question' then
    v_remaining := greatest(0, round((b.time_limit - extract(epoch from clock_timestamp() - b.started_at)) * 1000))::int;
  end if;
  -- 문제가 열려 있는 동안에는 이번 문제의 점수를 숨깁니다 (정답 공개 전에 맞았는지 알 수 없게)
  v_hide := case when b.state = 'question' then b.current else -1 end;
  if b.state = 'reveal' then
    v_reveal := json_build_object(
      'answer', (v_q ->> 'answer')::int,
      'explanation', v_q ->> 'explanation',
      'counts', (select json_agg(coalesce((select count(*) from battle_answers a where a.code = p_code and a.q = b.current and a.choice = i), 0) order by i)
                 from generate_series(0, jsonb_array_length(v_q -> 'choices') - 1) as i));
  end if;
  if b.teams > 0 then
    select jsonb_agg(jsonb_build_object('team', t.i, 'members', coalesce(x.n, 0), 'score', coalesce(x.avg, 0), 'correct', coalesce(x.ok, 0)) order by t.i)
      into v_teams
      from generate_series(0, b.teams - 1) as t(i)
      left join (
        select p.team, count(*) as n,
          round(avg(p.score - coalesce((select a.points from battle_answers a where a.player_id = p.id and a.q = v_hide), 0)))::int as avg,
          (select count(*) from battle_answers a join battle_players o on o.id = a.player_id
            where a.code = p_code and o.team = p.team and a.correct and a.q <> v_hide) as ok
        from battle_players p where p.code = p_code group by p.team) x on x.team = t.i;
  end if;
  if p_player_id is not null then
    select json_build_object(
      'name', p.name,
      'team', p.team,
      'score', p.score - coalesce((select a.points from battle_answers a where a.player_id = p.id and a.q = v_hide), 0),
      'correct', (select count(*) from battle_answers a where a.player_id = p.id and a.correct and a.q <> v_hide),
      'choice', (select a.choice from battle_answers a where a.player_id = p.id and a.q = b.current),
      'points', (select a.points from battle_answers a where a.player_id = p.id and a.q = b.current and a.q <> v_hide))
    into v_me from battle_players p where p.id = p_player_id and p.code = p_code;
    -- 순위 = 나보다 점수가 높은 사람 수 + 1
    v_me := (v_me::jsonb || jsonb_build_object('rank', (select count(*) + 1 from (
      select o.score - coalesce((select a.points from battle_answers a where a.player_id = o.id and a.q = v_hide), 0) as sc
      from battle_players o where o.code = p_code) t where t.sc > (v_me ->> 'score')::int)))::json;
    -- 팀 순위 = 우리 팀보다 평균 점수가 높은 팀 수 + 1
    v_my_team := (v_me ->> 'team')::int;
    if v_teams is not null and v_my_team is not null then
      v_me := (v_me::jsonb || jsonb_build_object('team_rank', (select count(*) + 1 from jsonb_array_elements(v_teams) e
        where (e ->> 'members')::int > 0
          and (e ->> 'score')::int > (select (m ->> 'score')::int from jsonb_array_elements(v_teams) m where (m ->> 'team')::int = v_my_team))))::json;
    end if;
  end if;
  return json_build_object(
    'code', b.code,
    'title', b.title,
    'state', b.state,
    'current', b.current,
    'total', jsonb_array_length(b.questions),
    'time_limit', b.time_limit,
    'remaining_ms', v_remaining,
    'question', case when b.state in ('question', 'reveal') then v_q - 'answer' - 'explanation' end,
    'reveal', v_reveal,
    'players', (select count(*) from battle_players where code = p_code),
    'names', case when b.state = 'lobby' then (select json_agg(name order by joined_at) from battle_players where code = p_code) end,
    'roster', case when b.state = 'lobby' and b.teams > 0 then (select json_agg(json_build_object('name', name, 'team', team) order by joined_at) from battle_players where code = p_code) end,
    'teams', b.teams,
    'team_names', b.team_names,
    'team_scores', v_teams,
    'answered', (select count(*) from battle_answers a where a.code = p_code and a.q = b.current),
    'leaders', (select json_agg(json_build_object('name', name, 'score', sc, 'team', team) order by sc desc, joined_at)
                from (select p.name, p.joined_at, p.team,
                        p.score - coalesce((select a.points from battle_answers a where a.player_id = p.id and a.q = v_hide), 0) as sc
                      from battle_players p where p.code = p_code order by sc desc, p.joined_at limit 10) t),
    'me', v_me);
end $$;

grant execute on function public.battle_create(text, bigint, text, jsonb, int, int, jsonb), public.battle_join(text, bigint, text),
  public.battle_answer(text, uuid, int, int), public.battle_control(text, text, text), public.battle_state(text, uuid)
  to anon, authenticated;

-- ---------- 처음 한 번만: 기본 반 목록과 교사 비밀번호 ----------
insert into public.classes (name, sort)
select n || '반', n from generate_series(1, 10) as n
where not exists (select 1 from public.classes);

-- ▼▼▼ 아래 '여기에-비밀번호' 부분을 선생님만 아는 비밀번호로 바꾸세요 ▼▼▼
insert into public.settings (key, value)
values ('teacher_password', extensions.crypt('여기에-비밀번호', extensions.gen_salt('bf')))
on conflict (key) do nothing;
-- (이미 비밀번호가 있으면 바뀌지 않습니다. 바꾸려면 교사 화면의 '비밀번호 변경'을 쓰세요.)
