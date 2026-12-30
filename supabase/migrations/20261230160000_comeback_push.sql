-- 2주 동안 앱을 안 열었고 알림을 켠 사람에게 안부 알림을 딱 한 번 보내요 (그 사람 시간 저녁 8시).
-- 앱을 다시 열기 전까지는 더 보내지 않아요 (nudged_at 이 마지막으로 연 때보다 나중이면 건너뛰어요).
alter table public.push_tokens add column if not exists nudged_at timestamptz;

create or replace function public.send_comebacks() returns integer
language plpgsql security definer set search_path = '' as $$
declare r record; sent integer := 0;
begin
  for r in
    select t.user_id, t.token, t.lang
    from public.push_tokens t
    join (select user_id, max(last_seen) seen from public.devices group by user_id) d on d.user_id = t.user_id
    where t.enabled
      and d.seen < now() - interval '14 days'
      and (t.nudged_at is null or t.nudged_at < d.seen)
      and extract(hour from now() at time zone public.user_tz(t.user_id)) = 20
  loop
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to', r.token,
        'title', 'HULHUL',
        'body', case
          when r.lang = 'en' then 'How have you been lately? If something is on your mind, HULHUL is here.'
          when r.lang = 'ja' then '最近はどうですか？気になることがあれば、フルフルはここにいます。'
          else '요즘은 어때요? 마음에 걸리는 게 있으면 훌훌에 털어놓아도 돼요.' end,
        'data', jsonb_build_object('url', '/world')),
      headers := '{"Content-Type": "application/json"}'::jsonb);
    update public.push_tokens set nudged_at = now() where user_id = r.user_id;
    sent := sent + 1;
  end loop;
  return sent;
end $$;
revoke execute on function public.send_comebacks() from public, anon, authenticated;

select cron.schedule('comeback-push', '6 * * * *', $$select public.send_comebacks()$$);
