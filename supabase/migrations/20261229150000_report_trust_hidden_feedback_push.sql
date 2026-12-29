-- 1. 문의도 운영자 알림  3. 내 글이 가려졌는지 보여 주기  4. 신고 남용 막기

-- 4) 운영자가 다시 보이게 한 글: 자동 숨김을 다시 걸지 않고, 그 글을 신고한 기록은 '기각'으로 남겨요
alter table public.posts add column if not exists cleared boolean not null default false;
alter table public.reports add column if not exists overruled boolean not null default false;

create or replace function public.admin_set_hidden(p_post uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  update public.posts set hidden = p_hidden, cleared = not p_hidden where id = p_post;
  if not p_hidden then
    update public.reports set overruled = true where post_id = p_post and reason <> 'hide';
  end if;
end $$;

-- 같은 기기에서 90일 안에 기각된 신고가 2건 이상이면, 그 기기의 신고는 자동 숨김 판단에 넣지 않아요 (운영자 신고 목록에는 그대로 떠요)
create or replace function public.report_post(p_post uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.reports where reporter = uid and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too many reports';
  end if;
  insert into public.reports (post_id, reporter, reason) values (p_post, uid, p_reason)
  on conflict (post_id, reporter) do update set reason = excluded.reason;
  if p_reason <> 'hide' and not (select cleared from public.posts where id = p_post)
     and (select count(distinct coalesce((select min(d.device_id) from public.devices d where d.user_id = r.reporter), r.reporter::text))
          from public.reports r
          where r.post_id = p_post and r.reason <> 'hide'
            and (select count(*) from public.reports o
                 where o.overruled and o.created_at > now() - interval '90 days'
                   and (o.reporter = r.reporter or o.reporter in (
                     select d2.user_id from public.devices d1 join public.devices d2 on d2.device_id = d1.device_id where d1.user_id = r.reporter))) < 2
         ) >= 3 then
    update public.posts set hidden = true where id = p_post;
  end if;
end $$;

-- 3) 내 글 목록에 가려짐 여부
drop function if exists public.my_posts();
create function public.my_posts()
returns table (id uuid, topic text, body text, created_at timestamptz, likes bigint, resolved boolean, reactions jsonb, expires_at timestamptz, hidden boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id), p.resolved,
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    p.expires_at, p.hidden
  from public.posts p
  where p.author = auth.uid() and (p.expires_at is null or p.expires_at > now())
  order by p.created_at desc
$$;
revoke execute on function public.my_posts() from public, anon;
grant execute on function public.my_posts() to authenticated;

-- 1) 운영자 알림에 새 문의도 함께
create or replace function public.notify_admin_reports() returns integer
language plpgsql security definer set search_path = '' as $$
declare a record; n bigint; danger bigint; fb bigint; sent integer := 0;
begin
  for a in select ad.user_id, ad.last_notified, t.token from public.admins ad join public.push_tokens t on t.user_id = ad.user_id loop
    select count(*), count(*) filter (where reason = 'danger') into n, danger
      from public.reports where reason <> 'hide' and created_at > a.last_notified and created_at <= now();
    select count(*) into fb from public.feedback where created_at > a.last_notified and created_at <= now();
    if n > 0 or fb > 0 then
      perform net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := jsonb_build_object(
          'to', a.token,
          'title', 'HULHUL 운영',
          'body', concat_ws(' · ',
            case when n > 0 then '새 신고 ' || n || '건' || case when danger > 0 then ' (위험해 보이는 글 ' || danger || '건)' else '' end end,
            case when fb > 0 then '새 문의 ' || fb || '건' end),
          'data', jsonb_build_object('url', '/admin')),
        headers := '{"Content-Type": "application/json"}'::jsonb);
      sent := sent + 1;
    end if;
    update public.admins set last_notified = now() where user_id = a.user_id;
  end loop;
  return sent;
end $$;
notify pgrst, 'reload schema';
