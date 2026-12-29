-- 보안 점검 정리: 앱은 이제 30개씩 나눠 받는 2개짜리 함수만 써요. 옛 1개짜리는 지워요.
drop function if exists public.country_posts(text);
drop function if exists public.topic_posts(text);
-- 성능 점검: 계정을 지울 때 오류 기록을 빨리 찾게
create index if not exists client_errors_user_idx on public.client_errors (user_id);
