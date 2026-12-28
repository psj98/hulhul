-- 공감 알림: 마음 글에만 공감이 왔으면 "N명이 곁에 있어요"로
create or replace function public.send_like_digest()
returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang, count(*) as n, bool_and(p.topic = 'mind') as heavy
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
        'body', case
          -- 마음 글에만 공감이 왔으면 조용한 말로
          when r.heavy and r.lang = 'en' then r.n || case when r.n = 1 then ' person is' else ' people are' end || ' here with you'
          when r.heavy and r.lang = 'ja' then r.n || '人があなたのそばにいます'
          when r.heavy then r.n || '명이 곁에 있어요'
          else case r.lang
          when 'en' then r.n || case when r.n = 1 then ' person' else ' people' end || ' sent warmth to your worry'
          when 'ja' then r.n || '人があなたの心配に共感しました'
          else r.n || '명이 내 걱정에 공감을 보냈어요' end end,
        'data', jsonb_build_object('url', '/me')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.push_tokens set last_sent = now() where user_id = r.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;

