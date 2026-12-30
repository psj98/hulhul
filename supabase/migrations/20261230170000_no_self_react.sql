-- 내 글에는 공감할 수 없어요 (취소는 허용)
create or replace function public.react(p_post uuid, p_kind text)
 returns text
 language plpgsql
 security definer
 set search_path to ''
as $function$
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
  if exists (select 1 from public.posts p where p.id = p_post and p.author = uid) then raise exception 'own post'; end if;
  if cur is null and (select count(*) from public.likes where user_id = uid and created_at > now() - interval '1 hour') >= 120 then
    raise exception 'too many reactions';
  end if;
  insert into public.likes (post_id, user_id, kind) values (p_post, uid, p_kind)
  on conflict (post_id, user_id) do update set kind = excluded.kind;
  return p_kind;
end $function$;

delete from public.likes l using public.posts p where p.id = l.post_id and p.author = l.user_id;
