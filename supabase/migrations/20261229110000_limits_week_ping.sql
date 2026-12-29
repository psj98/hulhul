-- 4. 공감·신고 연타 막기 (1시간에 공감 120번, 신고 20번)
create or replace function public.react(p_post uuid, p_kind text)
 returns text language plpgsql security definer set search_path to '' as $function$
declare uid uuid := auth.uid(); cur text;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_kind not in ('metoo', 'cheer', 'hug') then raise exception 'bad reaction'; end if;
  select kind into cur from public.likes where post_id = p_post and user_id = uid;
  if cur = p_kind then
    delete from public.likes where post_id = p_post and user_id = uid;
    return null;
  end if;
  if not exists (select 1 from public.posts p where p.id = p_post and public.visible(p)) then raise exception 'post not found'; end if;
  if cur is null and (select count(*) from public.likes where user_id = uid and created_at > now() - interval '1 hour') >= 120 then
    raise exception 'too many reactions';
  end if;
  insert into public.likes (post_id, user_id, kind) values (p_post, uid, p_kind)
  on conflict (post_id, user_id) do update set kind = excluded.kind;
  return p_kind;
end $function$;

create or replace function public.report_post(p_post uuid, p_reason text)
 returns void language plpgsql security definer set search_path to '' as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.reports where reporter = uid and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too many reports';
  end if;
  insert into public.reports (post_id, reporter, reason) values (p_post, uid, p_reason)
  on conflict (post_id, reporter) do update set reason = excluded.reason;
  if p_reason <> 'hide'
     and (select count(distinct coalesce((select min(d.device_id) from public.devices d where d.user_id = r.reporter), r.reporter::text))
          from public.reports r where r.post_id = p_post and r.reason <> 'hide') >= 3 then
    update public.posts set hidden = true where id = p_post;
  end if;
end $function$;

-- 6. 이번 주 세계가 가장 많이 털어놓은 걱정 (주제별 개수, 최근 7일)
create or replace function public.topic_week() returns table (topic text, n bigint)
language sql stable security definer set search_path = '' as $$
  select p.topic, count(*) from public.posts p
  where public.visible(p) and p.created_at > now() - interval '7 days'
  group by p.topic order by count(*) desc
$$;
revoke execute on function public.topic_week() from public, anon;
grant execute on function public.topic_week() to authenticated;

-- 2. 무료 요금제 일시정지 막기: GitHub Actions 가 매일 불러서 데이터베이스를 깨워요 (아무것도 안 읽어요)
create or replace function public.ping() returns integer language sql stable set search_path = '' as $$ select 1 $$;
revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
