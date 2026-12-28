-- 욕설 거르기, 운영자 정지(작성자 차단), 사용자끼리 차단, 문의

-- 1) 욕설 거르기 (평범한 말과 겹치는 '보지(보지 마)', '자지(자지 못했다)', '졸라서', '한남동' 같은 건 넣지 않았어요): 띄어쓰기·숫자·기호를 지운 뒤 금지어가 들어 있으면 막아요 (씨 발, ㅅ1ㅂ 같은 우회도 잡아요).
create table if not exists public.bad_words (word text primary key);
create table if not exists public.ok_words (word text primary key); -- 금지어가 들어 있지만 괜찮은 말 (시발점 등)
alter table public.bad_words enable row level security;
alter table public.ok_words enable row level security;
insert into public.bad_words (word) values
  ('씨발'),('시발'),('ㅅㅂ'),('ㅆㅂ'),('씨바'),('시바새'),('병신'),('ㅂㅅ'),('븅신'),('좆'),('존나'),('ㅈㄴ'),('개새끼'),('개새기'),('개색기'),('개색히'),('ㅅㄲ'),
  ('미친놈'),('미친년'),('미친새'),('지랄'),('ㅈㄹ'),('닥쳐'),('엠창'),('느금'),('니애미'),('니미'),('창녀'),('걸레년'),
  ('한녀'),('김치녀'),('맘충'),('틀딱'),('급식충'),('장애인새'),('짱깨'),('쪽바리'),('흑형'),('똥남아'),('게이새'),('또라이'),('찐따'),('뒤져라'),('뒤지라'),
  ('fuck'),('fuk'),('shit'),('bitch'),('cunt'),('asshole'),('bastard'),('pussy'),('slut'),('whore'),('nigger'),('nigga'),('faggot'),('retard'),('killyourself'),('kys'),
  ('死ね'),('しね'),('殺す'),('ころす'),('きもい'),('うざい'),('ブス'),('くそ'),('ガイジ'),('チョン')
on conflict do nothing;
insert into public.ok_words (word) values ('시발점'),('시발역'),('발새끼'),('새끼손가락'),('새끼발가락'),('새끼줄'),('dickens'),('scunthorpe'),('かすか'),('くそう')
on conflict do nothing;

-- 기호·숫자는 띄어쓰기로 바꿔요 (ㅅ1ㅂ → ㅅ ㅂ). 띄어쓰기를 지운 글로도 찾지만, 짧은 말은 '3시 발표'처럼
-- 평범한 말이 붙어서 걸리지 않게 자모만으로 된 말과 3글자 이상인 말만 그렇게 찾아요.
create or replace function public.has_bad_words(p text) returns boolean language sql stable security definer set search_path = public as $$
  with ok as (select coalesce(string_agg(word, '|'), '') okw from public.ok_words),
  t1 as (select regexp_replace(lower(p), '[0-9[:punct:]·…~]+', ' ', 'g') s),
  t as (select case when okw = '' then s else regexp_replace(s, okw, ' ', 'g') end spaced from t1, ok),
  c as (select spaced, regexp_replace(spaced, '\s+', '', 'g') compact from t)
  select exists (
    select 1 from public.bad_words w, c
    where position(w.word in c.spaced) > 0
       or (position(w.word in c.compact) > 0 and (w.word ~ '^[ㄱ-ㅎ]+$' or w.word = 'fuck' or (char_length(w.word) >= 3 and w.word !~ '^[a-z]{1,4}$')))
  )
$$;

-- 2) 운영자 정지: 정지된 계정과, 같은 기기에서 만든 다른 익명 계정도 글을 못 올려요.
create table if not exists public.banned (user_id uuid primary key, created_at timestamptz not null default now());
-- 기기 번호는 폰 키체인에 저장돼서 앱을 지웠다 깔아도 같아요 (iOS).
create table if not exists public.devices (user_id uuid not null, device_id text not null, primary key (user_id, device_id));
create index if not exists devices_device on public.devices (device_id);
alter table public.banned enable row level security;
alter table public.devices enable row level security;

create or replace function public.set_device(p_device text) returns void language sql security definer set search_path = public as $$
  insert into public.devices (user_id, device_id) select auth.uid(), left(p_device, 100) where auth.uid() is not null and length(p_device) between 8 and 100
  on conflict do nothing
$$;

create or replace function public.is_banned(uid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.banned b where b.user_id = uid)
      or exists (select 1 from public.devices d1 join public.devices d2 on d2.device_id = d1.device_id join public.banned b on b.user_id = d2.user_id where d1.user_id = uid)
$$;

-- 3) 사용자끼리 차단: 차단한 작성자의 글은 나에게 안 보여요.
create table if not exists public.blocks (user_id uuid not null, blocked uuid not null, created_at timestamptz not null default now(), primary key (user_id, blocked));
alter table public.blocks enable row level security;

create or replace function public.visible(p public.posts) returns boolean language sql stable security definer set search_path = public as $$
  select not p.hidden and (p.expires_at is null or p.expires_at > now())
    and not exists (select 1 from public.blocks b where b.user_id = auth.uid() and b.blocked = p.author)
$$;

create or replace function public.block_author(p_post uuid) returns void language plpgsql security definer set search_path = public as $$
declare a uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select author into a from public.posts where id = p_post;
  if a is null or a = auth.uid() then raise exception 'post not found'; end if;
  insert into public.blocks (user_id, blocked) values (auth.uid(), a) on conflict do nothing;
end $$;

create or replace function public.clear_blocks() returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  delete from public.blocks where user_id = auth.uid();
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.my_block_count() returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.blocks where user_id = auth.uid()
$$;

-- 운영자: 신고된 글의 작성자를 정지하고 그 사람 글을 모두 숨겨요
create or replace function public.admin_ban_author(p_post uuid) returns integer language plpgsql security definer set search_path = public as $$
declare a uuid; n integer;
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  select author into a from public.posts where id = p_post;
  if a is null then raise exception 'post not found'; end if;
  insert into public.banned (user_id) values (a) on conflict do nothing;
  update public.posts set hidden = true where author = a or author in (
    select d2.user_id from public.devices d1 join public.devices d2 on d2.device_id = d1.device_id where d1.user_id = a);
  get diagnostics n = row_count;
  return n;
end $$;

-- 4) 문의: 앱 안에서 운영자에게 보내요
create table if not exists public.feedback (id uuid primary key default gen_random_uuid(), user_id uuid, body text not null check (length(body) between 1 and 2000), created_at timestamptz not null default now());
alter table public.feedback enable row level security;

create or replace function public.send_feedback(p_body text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.feedback where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 5 then raise exception 'too many messages'; end if;
  insert into public.feedback (user_id, body) values (auth.uid(), btrim(p_body));
end $$;

create or replace function public.admin_feedback() returns table (id uuid, body text, created_at timestamptz) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query select f.id, f.body, f.created_at from public.feedback f order by f.created_at desc limit 100;
end $$;

-- 글 올리기·고치기에 정지·욕설 검사 추가
create or replace function public.create_post(p_country text, p_topic text, p_body text, p_lang text, p_expire_days integer default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if public.is_banned(uid) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  if p_expire_days is not null and p_expire_days not between 1 and 30 then raise exception 'bad expiry'; end if;
  if (select count(*) from public.posts where author = uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many posts, try again later';
  end if;
  insert into public.posts (author, country, topic, body, lang, expires_at)
  values (uid, upper(p_country), p_topic, btrim(p_body), p_lang, now() + make_interval(days => p_expire_days))
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.update_post(p_post uuid, p_body text, p_topic text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if public.is_banned(auth.uid()) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  update public.posts set body = btrim(p_body), topic = p_topic where id = p_post and author = auth.uid();
  if not found then raise exception 'post not found'; end if;
end $$;

revoke all on function public.has_bad_words(text), public.is_banned(uuid) from public, anon, authenticated;
revoke all on function public.set_device(text), public.block_author(uuid), public.clear_blocks(), public.my_block_count(),
  public.admin_ban_author(uuid), public.send_feedback(text), public.admin_feedback() from public, anon;
grant execute on function public.set_device(text), public.block_author(uuid), public.clear_blocks(), public.my_block_count(),
  public.admin_ban_author(uuid), public.send_feedback(text), public.admin_feedback() to authenticated;
