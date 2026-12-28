-- 새 신고가 들어오면 운영자 폰으로 알림 (10분마다 모아서). 약관의 "24시간 안에 확인" 약속을 지키려고요.
-- 운영자가 앱에서 알림을 한 번 켜서 push_tokens 에 토큰이 있어야 받아요 (공감 알림을 꺼도 신고 알림은 와요).
alter table public.admins add column last_notified timestamptz not null default now();

create function public.notify_admin_reports()
returns integer
language plpgsql security definer set search_path = '' as $$
declare a record; n bigint; danger bigint; sent integer := 0;
begin
  for a in select ad.user_id, ad.last_notified, t.token from public.admins ad join public.push_tokens t on t.user_id = ad.user_id loop
    select count(*), count(*) filter (where reason = 'danger') into n, danger
      from public.reports where reason <> 'hide' and created_at > a.last_notified and created_at <= now();
    if n > 0 then
      perform net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := jsonb_build_object(
          'to', a.token,
          'title', 'HULHUL 운영',
          'body', '새 신고 ' || n || '건' || case when danger > 0 then ' (위험해 보이는 글 ' || danger || '건)' else '' end,
          'data', jsonb_build_object('url', '/admin')),
        headers := '{"Content-Type": "application/json"}'::jsonb);
      sent := sent + 1;
    end if;
    update public.admins set last_notified = now() where user_id = a.user_id;
  end loop;
  return sent;
end $$;
revoke execute on function public.notify_admin_reports() from public, anon, authenticated;

select cron.schedule('admin-report-push', '*/10 * * * *', 'select public.notify_admin_reports()');
