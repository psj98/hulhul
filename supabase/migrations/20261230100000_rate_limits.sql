-- 요청 횟수 제한 보강: 글 고치기는 글마다 1시간에 10번, 기기 번호는 계정마다 5개까지
alter table public.posts add column if not exists edited_at timestamptz, add column if not exists edit_count int not null default 0;

create or replace function public.update_post(p_post uuid, p_body text, p_topic text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if public.is_banned(auth.uid()) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  update public.posts set body = btrim(p_body), topic = p_topic,
    edit_count = case when edited_at > now() - interval '1 hour' then edit_count + 1 else 1 end, edited_at = now()
  where id = p_post and author = auth.uid() and not (edited_at > now() - interval '1 hour' and edit_count >= 10);
  if not found then
    if exists (select 1 from public.posts where id = p_post and author = auth.uid()) then raise exception 'too many edits, try again later'; end if;
    raise exception 'post not found';
  end if;
end $$;

create or replace function public.set_device(p_device text, p_tz text default null) returns void language sql security definer set search_path = public as $$
  insert into public.devices (user_id, device_id, tz)
  select auth.uid(), left(p_device, 100), (select name from pg_timezone_names where name = p_tz limit 1)
  where auth.uid() is not null and length(p_device) between 8 and 100
    and ((select count(*) from public.devices where user_id = auth.uid()) < 5
         or exists (select 1 from public.devices where user_id = auth.uid() and device_id = left(p_device, 100)))
  on conflict (user_id, device_id) do update set last_seen = now(), tz = coalesce(excluded.tz, devices.tz)
$$;
