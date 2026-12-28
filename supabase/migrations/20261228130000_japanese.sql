-- 일본어 화면: 글 언어에 'ja'를 더하고, 공감 알림을 받는 사람 언어로 보내요

alter table public.posts drop constraint posts_lang_check;
alter table public.posts add constraint posts_lang_check check (lang in ('ko', 'en', 'ja'));

alter table public.push_tokens add column lang text not null default 'ko' check (lang in ('ko', 'en', 'ja'));

drop function public.set_push(text, boolean);
create function public.set_push(p_token text, p_enabled boolean, p_lang text default 'ko')
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_token is null then
    update public.push_tokens set enabled = p_enabled, lang = p_lang where user_id = uid;
  else
    insert into public.push_tokens (user_id, token, enabled, lang) values (uid, p_token, p_enabled, p_lang)
    on conflict (user_id) do update set token = excluded.token, enabled = excluded.enabled, lang = excluded.lang;
  end if;
end $$;
revoke execute on function public.set_push(text, boolean, text) from public, anon;
grant execute on function public.set_push(text, boolean, text) to authenticated;

create or replace function public.send_like_digest()
returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang, count(*) as n
    from public.push_tokens t
    join public.posts p on p.author = t.user_id
    join public.likes l on l.post_id = p.id and l.created_at > t.last_sent and l.user_id <> t.user_id
    where t.enabled
    group by t.user_id, t.token, t.lang
  loop
    -- shortcut: 한 사람에 요청 하나씩 보내요. 사용자가 수천 명이 되면 100개씩 묶어 보내도록 바꿔요.
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', case r.lang
          when 'en' then r.n || case when r.n = 1 then ' person' else ' people' end || ' sent warmth to your worry'
          when 'ja' then r.n || '人があなたの心配に共感しました'
          else r.n || '명이 내 걱정에 공감을 보냈어요' end,
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.push_tokens set last_sent = now() where user_id = r.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;
