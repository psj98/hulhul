-- 2. 도배 막기: 하루 안에 같은 글(띄어쓰기·문장부호·대소문자 무시)을 또 올리면 막아요
-- 3. "요즘은 어때요?": 글을 쓰고 7일 뒤, 아직 해결 안 된 글이 있으면 한 번만 알림을 보내요
alter table public.posts add column if not exists checked_in boolean not null default false;

create or replace function public.squash(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(lower(coalesce(p, '')), '[[:space:][:punct:]·…~ㅋㅎㅠㅜ]+', '', 'g')
$$;

create or replace function public.create_post(p_country text, p_topic text, p_body text, p_lang text, p_expire_days integer default null)
 returns uuid language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if public.is_banned(uid) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  if p_expire_days is not null and p_expire_days not between 1 and 30 then raise exception 'bad expiry'; end if;
  if (select count(*) from public.posts where author = uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many posts, try again later';
  end if;
  if exists (select 1 from public.posts where author = uid and created_at > now() - interval '1 day' and public.squash(body) = public.squash(p_body)) then
    raise exception 'duplicate post';
  end if;
  insert into public.posts (author, country, topic, body, lang, expires_at)
  values (uid, upper(p_country), p_topic, btrim(p_body), p_lang, now() + make_interval(days => p_expire_days))
  returning id into new_id;
  return new_id;
end $function$;

create or replace function public.send_checkins() returns integer language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang, bool_and(p.topic = 'mind') as heavy, array_agg(p.id) as ids
    from public.push_tokens t
    join public.posts p on p.author = t.user_id
    where t.enabled and not p.resolved and not p.checked_in and not p.hidden
      and p.created_at between now() - interval '8 days' and now() - interval '7 days'
    group by t.user_id, t.token, t.lang
  loop
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', case
          when r.lang = 'en' then 'A week ago you shared a worry. How are you doing now?'
          when r.lang = 'ja' then '一週間前に打ち明けた心配、最近はどうですか？'
          when r.heavy then '일주일 전 털어놓은 마음, 요즘은 조금 괜찮아요?'
          else '일주일 전 털어놓은 걱정, 요즘은 어때요?' end,
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.posts set checked_in = true where id = any(r.ids);
    sent := sent + 1;
  end loop;
  return sent;
end $$;
revoke execute on function public.send_checkins() from public, anon, authenticated;

-- 매일 저녁 8시 반(한국 시간)
select cron.schedule('weekly-checkin', '30 11 * * *', 'select public.send_checkins()');
