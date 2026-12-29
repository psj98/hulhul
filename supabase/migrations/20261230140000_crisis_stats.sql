-- 위기 화면 익명 통계: 하루에 몇 번 떴고, 상담 번호를 눌렀고, 그래도 올렸고, 글을 고쳤는지 숫자만 세요 (누가 했는지는 남기지 않아요)
create table if not exists public.crisis_stats (day date not null default current_date, kind text not null check (kind in ('shown', 'called', 'posted', 'edited')), n int not null default 0, primary key (day, kind));
alter table public.crisis_stats enable row level security;

create or replace function public.log_crisis(p_kind text) returns void language sql security definer set search_path = '' as $$
  insert into public.crisis_stats (day, kind, n) select current_date, p_kind, 1
  where auth.uid() is not null and p_kind in ('shown', 'called', 'posted', 'edited')
  on conflict (day, kind) do update set n = public.crisis_stats.n + 1
$$;
revoke execute on function public.log_crisis(text) from public, anon;
grant execute on function public.log_crisis(text) to authenticated;

-- 운영자 화면: 최근 7일 합계
create or replace function public.admin_crisis_stats() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return coalesce((select jsonb_object_agg(kind, total) from (select kind, sum(n) total from public.crisis_stats where day > current_date - 7 group by kind) t), '{}'::jsonb);
end $$;
revoke execute on function public.admin_crisis_stats() from public, anon;
grant execute on function public.admin_crisis_stats() to authenticated;

-- 1년 지난 통계는 지워요
select cron.schedule('purge-crisis-stats', '30 19 * * *', $$delete from public.crisis_stats where day < current_date - 365$$);
