-- 글 목록 나눠 불러오기: 30개씩, p_before(마지막 글 시각)보다 오래된 글을 더 받아요.
-- 옛 1개 인자 버전은 업데이트 안 받은 앱을 위해 남겨 둬요 (나중에 지워요).

create function public.country_posts(p_country text, p_before timestamptz)
returns table (id uuid, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean, reactions jsonb, my_reaction text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid(),
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    (select l.kind from public.likes l where l.post_id = p.id and l.user_id = auth.uid())
  from public.posts p
  where p.country = p_country and public.visible(p)
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
    and (p_before is null or p.created_at < p_before)
  order by p.created_at desc
  limit 30
$$;

revoke execute on function public.country_posts(text, timestamptz) from public, anon;
grant execute on function public.country_posts(text, timestamptz) to authenticated;

create function public.topic_posts(p_topic text, p_before timestamptz)
returns table (id uuid, country text, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean, reactions jsonb, my_reaction text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.country, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid(),
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    (select l.kind from public.likes l where l.post_id = p.id and l.user_id = auth.uid())
  from public.posts p
  where p.topic = p_topic and public.visible(p)
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
    and (p_before is null or p.created_at < p_before)
  order by p.created_at desc
  limit 30
$$;

revoke execute on function public.topic_posts(text, timestamptz) from public, anon;
grant execute on function public.topic_posts(text, timestamptz) to authenticated;
