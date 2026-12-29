-- 1. 정지 풀기  2. 문의 확인 표시  3. 알림을 각자 현지 시간에  4. 앱 업데이트 안내

-- 1) 정지 목록과 풀기 (정지 때 숨긴 글은 그대로 둬요. 필요하면 신고 목록에서 하나씩 풀어요)
create or replace function public.admin_banned() returns table (user_id uuid, created_at timestamptz, posts bigint, last_body text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query select b.user_id, b.created_at,
    (select count(*) from public.posts p where p.author = b.user_id),
    (select p.body from public.posts p where p.author = b.user_id order by p.created_at desc limit 1)
  from public.banned b order by b.created_at desc limit 100;
end $$;
create or replace function public.admin_unban(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  delete from public.banned where user_id = p_user;
end $$;

-- 2) 문의 확인 표시
alter table public.feedback add column if not exists done boolean not null default false;
drop function if exists public.admin_feedback();
create function public.admin_feedback() returns table (id uuid, body text, created_at timestamptz, done boolean)
language plpgsql stable security definer set search_path = 'public' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query select f.id, f.body, f.created_at, f.done from public.feedback f order by f.done, f.created_at desc limit 100;
end $$;
create or replace function public.admin_feedback_done(p_id uuid, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  update public.feedback set done = p_done where id = p_id;
end $$;

-- 3) 기기 시간대: 앱을 열 때마다 set_device 가 같이 남겨요. 모르는 이름은 버려요 (알림 작업이 멈추지 않게)
alter table public.devices add column if not exists tz text;
drop function if exists public.set_device(text);
create function public.set_device(p_device text, p_tz text default null) returns void
language sql security definer set search_path = 'public' as $$
  insert into public.devices (user_id, device_id, tz)
  select auth.uid(), left(p_device, 100), (select name from pg_timezone_names where name = p_tz limit 1)
  where auth.uid() is not null and length(p_device) between 8 and 100
  on conflict (user_id, device_id) do update set last_seen = now(), tz = coalesce(excluded.tz, devices.tz)
$$;
create or replace function public.user_tz(p_user uuid) returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select d.tz from public.devices d where d.user_id = p_user and d.tz is not null order by d.last_seen desc limit 1), 'Asia/Seoul')
$$;

-- 공감 알림: 매시간 돌면서 현지 밤 9시인 사람에게만
create or replace function public.send_like_digest() returns integer language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang, count(*) as n, bool_and(p.topic = 'mind') as heavy
    from public.push_tokens t
    join public.posts p on p.author = t.user_id
    join public.likes l on l.post_id = p.id and l.created_at > t.last_sent and l.user_id <> t.user_id
    where t.enabled and extract(hour from now() at time zone public.user_tz(t.user_id)) = 21
    group by t.user_id, t.token, t.lang
  loop
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', case
          when r.heavy and r.lang = 'en' then r.n || case when r.n = 1 then ' person is' else ' people are' end || ' here with you'
          when r.heavy and r.lang = 'ja' then r.n || '人があなたのそばにいます'
          when r.heavy then r.n || '명이 곁에 있어요'
          else case r.lang
          when 'en' then r.n || case when r.n = 1 then ' person' else ' people' end || ' sent warmth to your worry'
          when 'ja' then r.n || '人があなたの心配に共感しました'
          else r.n || '명이 내 걱정에 공감을 보냈어요' end end,
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.push_tokens set last_sent = now() where user_id = r.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;

-- 안부 알림: 매시간 돌면서 현지 저녁 8시인 사람에게만
create or replace function public.send_checkins() returns integer language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang, bool_and(p.topic = 'mind') as heavy, array_agg(p.id) as ids
    from public.push_tokens t
    join public.posts p on p.author = t.user_id
    where t.enabled and not p.resolved and not p.checked_in and not p.hidden
      and p.created_at between now() - interval '8 days' and now() - interval '7 days'
      and extract(hour from now() at time zone public.user_tz(t.user_id)) = 20
    group by t.user_id, t.token, t.lang
  loop
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', case
          when r.lang = 'en' then 'A week ago you shared a worry. How are you doing now?'
          when r.lang = 'ja' then '一週間前に打ち明けた心配、最近はどうですか？'
          when r.heavy then '일주일 전 털어놓은 마음, 요즘은 조금 괜찮아요?'
          else '일주일 전 털어놓은 걱정, 요즘은 어때요?' end,
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.posts set checked_in = true where id = any(r.ids);
    sent := sent + 1;
  end loop;
  return sent;
end $$;
select cron.unschedule('like-digest');
select cron.unschedule('weekly-checkin');
select cron.schedule('like-digest', '2 * * * *', 'select public.send_like_digest()');
select cron.schedule('weekly-checkin', '4 * * * *', 'select public.send_checkins()');

-- 4) 앱 업데이트 안내: min_version 보다 낮으면 막고, latest 보다 낮으면 알려만 줘요. store_url 은 출시 뒤에 채워요
create table if not exists public.app_config (id int primary key default 1 check (id = 1), min_version text not null default '1.0.0', latest_version text not null default '1.0.0', store_url text);
insert into public.app_config (id) values (1) on conflict do nothing;
alter table public.app_config enable row level security;
create or replace function public.app_version() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('min', min_version, 'latest', latest_version, 'url', store_url) from public.app_config where id = 1
$$;

revoke execute on function public.admin_banned(), public.admin_unban(uuid), public.admin_feedback(), public.admin_feedback_done(uuid, boolean),
  public.set_device(text, text), public.app_version() from public, anon;
revoke execute on function public.user_tz(uuid) from public, anon, authenticated;
grant execute on function public.admin_banned(), public.admin_unban(uuid), public.admin_feedback(), public.admin_feedback_done(uuid, boolean),
  public.set_device(text, text), public.app_version() to authenticated;
notify pgrst, 'reload schema';
