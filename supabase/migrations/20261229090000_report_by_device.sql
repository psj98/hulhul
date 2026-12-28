-- 신고 3번 자동 숨김: 계정이 아니라 기기 기준으로 세요 (같은 폰에서 계정을 바꿔 가며 신고를 채우는 장난 막기)
create or replace function public.report_post(p_post uuid, p_reason text)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  insert into public.reports (post_id, reporter, reason) values (p_post, uid, p_reason)
  on conflict (post_id, reporter) do update set reason = excluded.reason;
  if p_reason <> 'hide'
     and (select count(distinct coalesce((select min(d.device_id) from public.devices d where d.user_id = r.reporter), r.reporter::text))
          from public.reports r where r.post_id = p_post and r.reason <> 'hide') >= 3 then
    update public.posts set hidden = true where id = p_post;
  end if;
end $function$;
