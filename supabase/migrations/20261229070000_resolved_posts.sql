-- "해결됐어요" 이야기 모아 보기: 작성자가 해결됐다고 표시한 글, 30개씩
create function public.resolved_posts(p_before timestamptz)
returns table (id uuid, country text, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean, reactions jsonb, my_reaction text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.country, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid(),
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    (select l.kind from public.likes l where l.post_id = p.id and l.user_id = auth.uid())
  from public.posts p
  where p.resolved and public.visible(p)
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
    and (p_before is null or p.created_at < p_before)
  order by p.created_at desc
  limit 30
$$;
revoke execute on function public.resolved_posts(timestamptz) from public, anon;
grant execute on function public.resolved_posts(timestamptz) to authenticated;
