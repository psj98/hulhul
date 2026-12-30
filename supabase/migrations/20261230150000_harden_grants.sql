-- 보안 한 겹 더: 앱은 표를 직접 읽거나 쓰지 않고 함수(rpc)만 써요.
-- 지금도 RLS 때문에 막혀 있지만, 혹시 RLS 가 꺼져도 열리지 않게 익명·로그인 역할의 표 권한을 모두 거둬요.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
-- 앞으로 만드는 표에도 자동으로 권한이 붙지 않게
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
-- 알림 토큰 길이 제한 (형식 검사는 이미 있어요)
alter table public.push_tokens add constraint push_tokens_token_len check (char_length(token) <= 200);
