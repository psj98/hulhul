-- 운영자 화면: 신고가 없어도 최근 글 50개를 훑어보고 바로 숨길 수 있게 (신고된 글과 같은 모양으로 돌려줘요)
create or replace function public.admin_recent_posts() returns table (id uuid, body text, country text, topic text, hidden boolean, created_at timestamptz, reports bigint, reasons text[], last_report timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query
    select p.id, p.body, p.country, p.topic, p.hidden, p.created_at,
      (select count(*) from public.reports r where r.post_id = p.id and r.reason <> 'hide'),
      coalesce((select array_agg(distinct r.reason) from public.reports r where r.post_id = p.id and r.reason <> 'hide'), '{}'),
      p.created_at
    from public.posts p order by p.created_at desc limit 50;
end $$;
revoke execute on function public.admin_recent_posts() from public, anon;
grant execute on function public.admin_recent_posts() to authenticated;
