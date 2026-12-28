-- 내 데이터 모두 지우기: 익명 계정과 그 계정의 글·공감·신고·알림 토큰·차단·문의를 지워요.
-- 정지된 사람은 다시 올리는 걸 막아야 해서 정지 기록과 기기 번호는 남겨요 (개인정보처리방침에 적었어요).
create or replace function public.delete_my_data() returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  delete from public.blocks where user_id = uid or blocked = uid;
  delete from public.feedback where user_id = uid;
  if not public.is_banned(uid) then delete from public.devices where user_id = uid; end if;
  delete from auth.users where id = uid; -- posts, likes, reports, push_tokens 는 on delete cascade
end $$;
revoke all on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
