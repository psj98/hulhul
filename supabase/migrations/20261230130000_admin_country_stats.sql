-- 운영자 화면: 최근 7일 나라별 글 수·신고 수 (많은 순 15개)
create or replace function public.admin_country_stats() returns table (country text, posts bigint, reports bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query
    select p.country, count(*),
      (select count(*) from public.reports r join public.posts q on q.id = r.post_id where q.country = p.country and r.reason <> 'hide' and r.created_at > now() - interval '7 days')
    from public.posts p where p.created_at > now() - interval '7 days'
    group by p.country order by count(*) desc limit 15;
end $$;
revoke execute on function public.admin_country_stats() from public, anon;
grant execute on function public.admin_country_stats() to authenticated;
