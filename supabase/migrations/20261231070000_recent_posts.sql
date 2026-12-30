-- 세계 화면의 "방금 털어놓은 걱정" 한 줄용: 최근 글 몇 개 (본문 앞부분만)
create or replace function public.recent_posts()
 returns table(id uuid, country text, topic text, body text, created_at timestamptz)
 language sql
 stable security definer
 set search_path to ''
as $function$
  select p.id, p.country, p.topic, left(p.body, 80), p.created_at
  from public.posts p
  where public.visible(p) and p.author is distinct from auth.uid()
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
  order by p.created_at desc
  limit 12
$function$;
revoke execute on function public.recent_posts() from public, anon;
grant execute on function public.recent_posts() to authenticated;
notify pgrst, 'reload schema';
