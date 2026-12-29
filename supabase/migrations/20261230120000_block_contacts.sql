-- 글에 연락처·링크 막기: 웹 주소, 이메일, 전화번호, 메신저·SNS 아이디. 익명 앱에서 개인정보가 새거나 광고가 올라오는 걸 막아요
-- 금액(100,000,000원)·날짜·상담 번호(1553)·"인스타 보다가" 같은 평범한 글은 안 막혀요 (아래 시험 참고)
create or replace function public.has_contact(p text) returns boolean language sql immutable set search_path = '' as $$
  select p ~* ('(https?://|www\.|[a-z0-9-]+\.(com|net|org|kr|jp|io|me|ly|co|gg|app|link)(/|\M)|open\.kakao'
    || '|[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}'
    || '|(^|[^0-9])(\+|0)[0-9][0-9 .-]{7,}[0-9]'
    || '|\(?\m[0-9]{3}\)?[ .-]?[0-9]{3}[.-][0-9]{4}\M'
    || '|\m(카톡|카카오톡|오픈채팅|인스타|insta(gram)?|line|라인|텔레그램|telegram|디스코드|discord|snap(chat)?|틱톡|tiktok|twitter|트위터)\s*(아이디|id|계정)?\s*[:：]?\s*@?(?=[a-z0-9_.]*[0-9_])[a-z0-9_.]{4,}'
    || '|\m(인스타|insta(gram)?|트위터|twitter)\s*@[a-z0-9_.]{3,})')
$$;

create or replace function public.create_post(p_country text, p_topic text, p_body text, p_lang text, p_expire_days integer default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if public.is_banned(uid) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  if public.has_contact(p_body) then raise exception 'contact info'; end if;
  if p_expire_days is not null and p_expire_days not between 1 and 30 then raise exception 'bad expiry'; end if;
  if (select count(*) from public.posts where author = uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too many posts, try again later';
  end if;
  if exists (select 1 from public.posts where author = uid and created_at > now() - interval '1 day' and public.squash(body) = public.squash(p_body)) then
    raise exception 'duplicate post';
  end if;
  insert into public.posts (author, country, topic, body, lang, expires_at)
  values (uid, upper(p_country), p_topic, btrim(p_body), p_lang, now() + make_interval(days => p_expire_days))
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.update_post(p_post uuid, p_body text, p_topic text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if public.is_banned(auth.uid()) then raise exception 'banned'; end if;
  if public.has_bad_words(p_body) then raise exception 'bad words'; end if;
  if public.has_contact(p_body) then raise exception 'contact info'; end if;
  update public.posts set body = btrim(p_body), topic = p_topic,
    edit_count = case when edited_at > now() - interval '1 hour' then edit_count + 1 else 1 end, edited_at = now()
  where id = p_post and author = auth.uid() and not (edited_at > now() - interval '1 hour' and edit_count >= 10);
  if not found then
    if exists (select 1 from public.posts where id = p_post and author = auth.uid()) then raise exception 'too many edits, try again later'; end if;
    raise exception 'post not found';
  end if;
end $$;

-- 시험: 막을 것은 모두 true, 평범한 글은 모두 false 여야 해요
do $$ begin
  assert (select bool_and(public.has_contact(s)) from unnest(array['제 번호 010-1234-5678','+82 10 1234 5678','call me (555) 123-4567','abc.def@gmail.com','https://example.com','www.naver.com','open.kakao.com/o/abc','카톡 아이디 hulhul123','인스타 @my.handle','instagram: cool_kid99','line id: abcd12']) s), 'contact not caught';
  assert not (select bool_or(public.has_contact(s)) from unnest(array['연봉이 100,000,000원','2026년 12월 30일','인스타 보다가 우울해졌어요','카톡 답장이 안 와요','1553에 전화해봤어요','점수가 95.5점','I saw it on instagram','e.g. this is hard','line 2 was hard','deadline 2026 is close','카톡 2번 보냈는데','my score was 100 200 3000']) s), 'false positive';
end $$;
