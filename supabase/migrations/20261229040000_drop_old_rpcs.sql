-- 보안 점검: 앱이 더는 안 쓰는 옛 함수 정리 (공감은 react, 알림은 3개 인자 set_push 를 써요)
drop function if exists public.toggle_like(uuid);
drop function if exists public.set_push(text, boolean);
