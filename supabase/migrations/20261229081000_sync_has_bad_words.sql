-- 기록용: 서버에 적용된 has_bad_words 최신판 (한 글자씩 띄어 쓴 욕 "씨 발" 도 잡는 singles 규칙 포함). 다시 실행해도 같아요.
create or replace function public.has_bad_words(p text)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with ok as (select coalesce(string_agg(word, '|'), '') okw from public.ok_words),
  t1 as (select regexp_replace(lower(p), '[0-9[:punct:]·…~]+', ' ', 'g') s),
  t as (select case when okw = '' then s else regexp_replace(s, okw, ' ', 'g') end spaced from t1, ok),
  c as (select spaced,
          regexp_replace(spaced, '\s+', '', 'g') compact,
          regexp_replace(' ' || regexp_replace(spaced, '\s+', ' ', 'g') || ' ', '(?<=\s\S)\s(?=\S\s)', '', 'g') singles
        from t)
  select exists (
    select 1 from public.bad_words w, c
    where position(w.word in c.spaced) > 0
       or position(w.word in c.singles) > 0
       or (position(w.word in c.compact) > 0 and (w.word ~ '^[ㄱ-ㅎ]+$' or w.word = 'fuck' or (char_length(w.word) >= 3 and w.word !~ '^[a-z]{1,4}$')))
  )
$function$;
