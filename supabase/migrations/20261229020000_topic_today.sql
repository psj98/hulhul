-- 올린 뒤 화면의 "오늘 N명이 비슷한 걱정을 했어요": 최근 24시간 같은 주제로 글을 쓴 다른 사람 수 (숨긴 글 빼고)
create function public.topic_today(p_topic text)
returns bigint
language sql stable security definer set search_path = '' as $$
  select count(distinct author) from public.posts
  where topic = p_topic and not hidden and created_at > now() - interval '24 hours' and author <> auth.uid()
$$;
revoke execute on function public.topic_today(text) from public, anon;
grant execute on function public.topic_today(text) to authenticated;
