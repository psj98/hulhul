-- 매일 정리: 계정이 지워진 뒤 남은 기기 번호·차단·문의(정지된 사람 기기 번호는 남겨요), 7일 지난 예약 작업 기록
create or replace function public.purge_orphans() returns void language sql security definer set search_path = public as $$
  delete from public.devices d where not exists (select 1 from auth.users u where u.id = d.user_id) and not exists (select 1 from public.banned b where b.user_id = d.user_id);
  delete from public.blocks b where not exists (select 1 from auth.users u where u.id = b.user_id) or not exists (select 1 from auth.users u where u.id = b.blocked);
  delete from public.feedback f where f.user_id is not null and not exists (select 1 from auth.users u where u.id = f.user_id);
  delete from cron.job_run_details where end_time < now() - interval '7 days';
$$;
revoke execute on function public.purge_orphans() from public, anon, authenticated;
select cron.schedule('purge-orphans', '20 19 * * *', 'select public.purge_orphans()');
