-- 1년 동안 앱을 안 연 익명 계정 자동 정리 (개인정보 최소 보관). 앱을 열 때마다 set_device 가 last_seen 을 새로 적어요.
alter table public.devices add column if not exists last_seen timestamptz not null default now();

create or replace function public.set_device(p_device text) returns void language sql security definer set search_path = public as $$
  insert into public.devices (user_id, device_id) select auth.uid(), left(p_device, 100) where auth.uid() is not null and length(p_device) between 8 and 100
  on conflict (user_id, device_id) do update set last_seen = now()
$$;

-- 지우는 것: 익명 계정 + (cascade) 글·공감·신고·알림 토큰, 그리고 차단·문의.
-- 남기는 것: 운영자, 정지된 사람(정지 기록과 기기 번호는 다시 올리는 걸 막으려고 남겨요).
create or replace function public.delete_inactive_users() returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  with old as (
    select u.id from auth.users u
    where u.is_anonymous
      and u.created_at < now() - interval '1 year'
      and coalesce((select max(d.last_seen) from public.devices d where d.user_id = u.id), u.last_sign_in_at, u.created_at) < now() - interval '1 year'
      and not exists (select 1 from public.admins a where a.user_id = u.id)
      and not public.is_banned(u.id)
  ), gone_blocks as (delete from public.blocks b using old where b.user_id = old.id or b.blocked = old.id),
     gone_feedback as (delete from public.feedback f using old where f.user_id = old.id),
     gone_devices as (delete from public.devices d using old where d.user_id = old.id),
     gone as (delete from auth.users u using old where u.id = old.id returning 1)
  select count(*) into n from gone;
  return n;
end $$;
revoke execute on function public.delete_inactive_users() from public, anon, authenticated;

-- 매일 새벽 4시 (한국 시간, 19:00 UTC)
select cron.schedule('delete-inactive-users', '0 19 * * *', 'select public.delete_inactive_users()');
