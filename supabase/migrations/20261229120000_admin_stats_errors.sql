-- 4. 운영자 통계 / 5. 앱 오류 기록 (Sentry 대신 가볍게)
create or replace function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return jsonb_build_object(
    'posts_today', (select count(*) from public.posts where created_at > now() - interval '24 hours'),
    'posts_total', (select count(*) from public.posts),
    'writers_week', (select count(distinct author) from public.posts where created_at > now() - interval '7 days'),
    'active_week', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'
                      or id in (select user_id from public.devices where last_seen > now() - interval '7 days')),
    'reactions_today', (select count(*) from public.likes where created_at > now() - interval '24 hours'),
    'open_reports', (select count(distinct r.post_id) from public.reports r join public.posts p on p.id = r.post_id where r.reason <> 'hide' and not p.hidden),
    'resolved_total', (select count(*) from public.posts where resolved),
    'errors_today', (select count(*) from public.client_errors where created_at > now() - interval '24 hours')
  );
end $$;

create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  user_id uuid,
  message text not null,
  where_ text,
  platform text,
  version text,
  created_at timestamptz not null default now()
);
alter table public.client_errors enable row level security;
create index if not exists client_errors_created_idx on public.client_errors (created_at desc);

create or replace function public.log_error(p_message text, p_where text, p_platform text, p_version text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- 한 사람이 1시간에 20개까지만 (오류가 반복돼도 표가 넘치지 않게)
  if (select count(*) from public.client_errors where user_id is not distinct from auth.uid() and created_at > now() - interval '1 hour') >= 20 then return; end if;
  insert into public.client_errors (user_id, message, where_, platform, version)
  values (auth.uid(), left(p_message, 500), left(p_where, 200), left(p_platform, 20), left(p_version, 20));
end $$;
revoke execute on function public.log_error(text, text, text, text) from public, anon;
grant execute on function public.log_error(text, text, text, text) to authenticated;

create or replace function public.admin_errors() returns table (message text, where_ text, platform text, version text, n bigint, last_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query select e.message, e.where_, e.platform, e.version, count(*), max(e.created_at)
    from public.client_errors e where e.created_at > now() - interval '14 days'
    group by 1, 2, 3, 4 order by max(e.created_at) desc limit 50;
end $$;
revoke execute on function public.admin_stats() from public, anon;
revoke execute on function public.admin_errors() from public, anon;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_errors() to authenticated;

-- 오래된 오류 기록은 30일 뒤 지워요
select cron.schedule('purge-client-errors', '10 19 * * *', $$delete from public.client_errors where created_at < now() - interval '30 days'$$);

-- 계정이 지워지면 (데이터 모두 지우기, 1년 미사용) 오류 기록도 함께 지워져요
delete from public.client_errors e where e.user_id is not null and not exists (select 1 from auth.users u where u.id = e.user_id);
alter table public.client_errors add constraint client_errors_user_fk foreign key (user_id) references auth.users(id) on delete cascade;
