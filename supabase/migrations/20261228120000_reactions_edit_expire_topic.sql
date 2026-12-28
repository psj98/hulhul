-- 공감 종류(나도 그래요·힘내요·안아 줄게요), 내 글 고치기·지우기, 같은 주제 모아 보기, 자동 사라짐

-- 1) 공감 종류. 한 사람이 한 글에 하나만 고를 수 있고, 다른 걸 누르면 바뀌어요.
alter table public.likes add column kind text not null default 'metoo' check (kind in ('metoo', 'cheer', 'hug'));

-- 2) 자동 사라짐: 정한 날이 지나면 안 보이고, 매일 밤 지워져요
alter table public.posts add column expires_at timestamptz;
create index posts_expires_idx on public.posts (expires_at) where expires_at is not null;

-- 보이는 글: 숨겨지지 않았고, 사라질 날이 안 지난 글
create function public.visible(p public.posts)
returns boolean
language sql stable set search_path = '' as $$
  select not p.hidden and (p.expires_at is null or p.expires_at > now())
$$;

create or replace function public.country_counts()
returns table (country text, n bigint)
language sql stable security definer set search_path = '' as $$
  select p.country, count(*) from public.posts p where public.visible(p) group by p.country
$$;

-- 공감 수를 종류별로 함께 돌려줘요. likes(합계)·liked 는 예전 앱을 위해 남겨 둬요.
drop function public.country_posts(text);
create function public.country_posts(p_country text)
returns table (id uuid, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean, reactions jsonb, my_reaction text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid(),
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    (select l.kind from public.likes l where l.post_id = p.id and l.user_id = auth.uid())
  from public.posts p
  where p.country = p_country and public.visible(p)
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
  order by p.created_at desc
  limit 100
$$;

-- 같은 주제의 걱정을 나라 상관없이 모아 봐요
create function public.topic_posts(p_topic text)
returns table (id uuid, country text, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean, reactions jsonb, my_reaction text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.country, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid(),
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    (select l.kind from public.likes l where l.post_id = p.id and l.user_id = auth.uid())
  from public.posts p
  where p.topic = p_topic and public.visible(p)
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
  order by p.created_at desc
  limit 100
$$;

drop function public.my_posts();
create function public.my_posts()
returns table (id uuid, topic text, body text, created_at timestamptz, likes bigint, resolved boolean, reactions jsonb, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id), p.resolved,
    coalesce((select jsonb_object_agg(k.kind, k.n) from (select l.kind, count(*) n from public.likes l where l.post_id = p.id group by l.kind) k), '{}'::jsonb),
    p.expires_at
  from public.posts p
  where p.author = auth.uid() and (p.expires_at is null or p.expires_at > now())
  order by p.created_at desc
$$;

-- 공감 고르기: 같은 걸 다시 누르면 취소, 다른 걸 누르면 바꿔요. 지금 고른 종류(없으면 null)를 돌려줘요.
create function public.react(p_post uuid, p_kind text)
returns text
language plpgsql security definer set search_path = '' as $$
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
  insert into public.likes (post_id, user_id, kind) values (p_post, uid, p_kind)
  on conflict (post_id, user_id) do update set kind = excluded.kind;
  return p_kind;
end $$;

-- 글 올리기에 "며칠 뒤 사라지기"를 더해요 (비우면 계속 남아요). 예전 앱의 4개 인자 호출도 그대로 돼요.
drop function public.create_post(text, text, text, text);
create function public.create_post(p_country text, p_topic text, p_body text, p_lang text, p_expire_days integer default null)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_expire_days is not null and p_expire_days not between 1 and 30 then raise exception 'bad expiry'; end if;
  if (select count(*) from public.posts where author = uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many posts, try again later';
  end if;
  insert into public.posts (author, country, topic, body, lang, expires_at)
  values (uid, upper(p_country), p_topic, btrim(p_body), p_lang, now() + make_interval(days => p_expire_days))
  returning id into new_id;
  return new_id;
end $$;

-- 내 글 고치기·지우기 (내 글만)
create function public.update_post(p_post uuid, p_body text, p_topic text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.posts set body = btrim(p_body), topic = p_topic where id = p_post and author = auth.uid();
  if not found then raise exception 'post not found'; end if;
end $$;

create function public.delete_post(p_post uuid)
returns void
language sql security definer set search_path = '' as $$
  delete from public.posts where id = p_post and author = auth.uid()
$$;

-- 매일 04:00 한국 시간(19:00 UTC)에 사라질 날이 지난 글을 지워요
select cron.schedule('purge-expired', '0 19 * * *', 'delete from public.posts where expires_at < now()');

revoke execute on function public.visible(public.posts) from public, anon, authenticated;
revoke execute on function public.country_posts(text), public.topic_posts(text), public.my_posts(), public.react(uuid, text),
  public.create_post(text, text, text, text, integer), public.update_post(uuid, text, text), public.delete_post(uuid) from public, anon;
grant execute on function public.country_posts(text), public.topic_posts(text), public.my_posts(), public.react(uuid, text),
  public.create_post(text, text, text, text, integer), public.update_post(uuid, text, text), public.delete_post(uuid) to authenticated;
