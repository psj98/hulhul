-- HULHUL 서버 구조. Supabase 프로젝트 hulhul(qlapudmizxbvltpkktnp)에 적용됨.
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references auth.users(id) on delete cascade,
  country text not null check (country ~ '^[A-Z]{2}$'),
  topic text not null check (topic in ('work','relation','money','health','family','etc')),
  body text not null check (char_length(btrim(body)) between 1 and 500),
  lang text not null check (lang in ('ko','en')),
  resolved boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index posts_country_idx on public.posts (country, created_at desc) where not hidden;
create index posts_author_idx on public.posts (author, created_at desc);

create table public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);
create index likes_user_idx on public.likes (user_id);

create table public.reports (
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('danger','hate','privacy','spam','hide')),
  created_at timestamptz not null default now(),
  primary key (post_id, reporter)
);
create index reports_reporter_idx on public.reports (reporter);

-- 테이블은 RLS로 잠그고 정책을 두지 않아요. 앱은 아래 함수로만 읽고 써요(작성자 id는 밖으로 나가지 않아요).
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;
revoke all on public.posts, public.likes, public.reports from anon, authenticated;

create function public.country_counts()
returns table (country text, n bigint)
language sql stable security definer set search_path = '' as $$
  select p.country, count(*) from public.posts p where not p.hidden group by p.country
$$;

create function public.country_posts(p_country text)
returns table (id uuid, topic text, body text, lang text, created_at timestamptz, likes bigint, liked boolean, mine boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.lang, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id),
    exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()),
    p.author = auth.uid()
  from public.posts p
  where p.country = p_country and not p.hidden
    and not exists (select 1 from public.reports r where r.post_id = p.id and r.reporter = auth.uid())
  order by p.created_at desc
  limit 100
$$;

create function public.my_posts()
returns table (id uuid, topic text, body text, created_at timestamptz, likes bigint, resolved boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.topic, p.body, p.created_at,
    (select count(*) from public.likes l where l.post_id = p.id), p.resolved
  from public.posts p
  where p.author = auth.uid()
  order by p.created_at desc
$$;

create function public.create_post(p_country text, p_topic text, p_body text, p_lang text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.posts where author = uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many posts, try again later';
  end if;
  insert into public.posts (author, country, topic, body, lang)
  values (uid, upper(p_country), p_topic, btrim(p_body), p_lang)
  returning id into new_id;
  return new_id;
end $$;

create function public.toggle_like(p_post uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  delete from public.likes where post_id = p_post and user_id = uid;
  if found then return false; end if;
  if not exists (select 1 from public.posts where id = p_post and not hidden) then raise exception 'post not found'; end if;
  insert into public.likes (post_id, user_id) values (p_post, uid);
  return true;
end $$;

create function public.set_resolved(p_post uuid, p_value boolean)
returns void
language sql security definer set search_path = '' as $$
  update public.posts set resolved = p_value where id = p_post and author = auth.uid()
$$;

-- 서로 다른 3명이 신고하면 글을 모두에게서 숨겨요. 'hide'는 나에게서만 숨겨요.
create function public.report_post(p_post uuid, p_reason text)
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  insert into public.reports (post_id, reporter, reason) values (p_post, uid, p_reason)
  on conflict (post_id, reporter) do update set reason = excluded.reason;
  if p_reason <> 'hide'
     and (select count(*) from public.reports where post_id = p_post and reason <> 'hide') >= 3 then
    update public.posts set hidden = true where id = p_post;
  end if;
end $$;

revoke execute on function public.country_counts(), public.country_posts(text), public.my_posts(),
  public.create_post(text,text,text,text), public.toggle_like(uuid), public.set_resolved(uuid,boolean),
  public.report_post(uuid,text) from public, anon;
grant execute on function public.country_counts(), public.country_posts(text), public.my_posts(),
  public.create_post(text,text,text,text), public.toggle_like(uuid), public.set_resolved(uuid,boolean),
  public.report_post(uuid,text) to authenticated;
