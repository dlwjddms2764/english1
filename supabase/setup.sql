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

-- ---------- 처음 한 번만: 기본 반 목록과 교사 비밀번호 ----------
insert into public.classes (name, sort)
select n || '반', n from generate_series(1, 10) as n
where not exists (select 1 from public.classes);

-- ▼▼▼ 아래 '여기에-비밀번호' 부분을 선생님만 아는 비밀번호로 바꾸세요 ▼▼▼
insert into public.settings (key, value)
values ('teacher_password', extensions.crypt('여기에-비밀번호', extensions.gen_salt('bf')))
on conflict (key) do nothing;
-- (이미 비밀번호가 있으면 바뀌지 않습니다. 바꾸려면 교사 화면의 '비밀번호 변경'을 쓰세요.)
