-- 공감 알림(하루 한 번 모아서) + 운영자 신고 화면

-- 공감이 언제 눌렸는지 알아야 "어제 이후 새 공감"을 셀 수 있어요
alter table public.likes add column created_at timestamptz not null default now();

-- 기기별 Expo 푸시 토큰. 한 사람(익명 계정)당 하나.
create table public.push_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token text not null check (token ~ '^Expo(nent)?PushToken\[.+\]$'),
  enabled boolean not null default true,
  last_sent timestamptz not null default now()
);
alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from anon, authenticated;

create function public.set_push(p_token text, p_enabled boolean)
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_token is null then
    update public.push_tokens set enabled = p_enabled where user_id = uid;
  else
    insert into public.push_tokens (user_id, token, enabled) values (uid, p_token, p_enabled)
    on conflict (user_id) do update set token = excluded.token, enabled = excluded.enabled;
  end if;
end $$;

-- 하루 한 번: 지난번 알림 뒤로 새 공감을 받은 사람에게 Expo 푸시 서버로 알림을 보내요 (pg_cron + pg_net)
create extension if not exists pg_net;
create extension if not exists pg_cron;

create function public.send_like_digest()
returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, count(*) as n
    from public.push_tokens t
    join public.posts p on p.author = t.user_id
    join public.likes l on l.post_id = p.id and l.created_at > t.last_sent and l.user_id <> t.user_id
    where t.enabled
    group by t.user_id, t.token
  loop
    -- shortcut: 한 사람에 요청 하나씩 보내요. 사용자가 수천 명이 되면 100개씩 묶어 보내도록 바꿔요.
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', r.n || '명이 내 걱정에 "나도 그래요"를 눌렀어요',
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.push_tokens set last_sent = now() where user_id = r.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;
revoke execute on function public.send_like_digest() from public, anon, authenticated;

-- 매일 21:00 한국 시간(12:00 UTC)
select cron.schedule('like-digest', '0 12 * * *', 'select public.send_like_digest()');

-- 운영자: admins 표에 있는 계정만 신고 목록을 보고 글을 숨기거나 되살릴 수 있어요.
-- 운영자 추가: insert into public.admins values ('<앱 운영자 화면에 나오는 내 ID>');
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin()
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

create function public.admin_reports()
returns table (id uuid, body text, country text, topic text, hidden boolean, created_at timestamptz, reports bigint, reasons text[], last_report timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query
    select p.id, p.body, p.country, p.topic, p.hidden, p.created_at,
      count(*), array_agg(distinct r.reason), max(r.created_at)
    from public.reports r join public.posts p on p.id = r.post_id
    where r.reason <> 'hide'
    group by p.id
    order by p.hidden, max(r.created_at) desc
    limit 200;
end $$;

create function public.admin_set_hidden(p_post uuid, p_hidden boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  update public.posts set hidden = p_hidden where id = p_post;
end $$;

revoke execute on function public.set_push(text,boolean), public.is_admin(), public.admin_reports(), public.admin_set_hidden(uuid,boolean) from public, anon;
grant execute on function public.set_push(text,boolean), public.is_admin(), public.admin_reports(), public.admin_set_hidden(uuid,boolean) to authenticated;
