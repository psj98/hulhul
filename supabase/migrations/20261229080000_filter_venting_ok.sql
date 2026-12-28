-- 욕 필터 B: 혼잣말 하소연 욕은 허용, 남을 깎아내리는 말·비하·남을 향한 공격은 계속 막아요 (2026-12-29 결정)
delete from public.bad_words where word in ('씨발', '시발', '씨바', 'ㅅㅂ', 'ㅆㅂ', '존나', 'ㅈㄴ', '좆', '지랄', 'ㅈㄹ', 'fuck', 'fuk', 'shit', 'くそ');
-- 남을 향한 말 (붙여 쓴 형태로 비교돼요. "죽어라 공부" 같은 관용구는 안 걸리게 앞말까지 넣어요)
insert into public.bad_words (word) values
  ('너같은건죽'), ('너는죽어'), ('넌죽어'), ('니가죽어'), ('죽어버려라'), ('자살해라'), ('나가죽어'), ('꺼져라'), ('뒤져버려'),
  ('youshoulddie'), ('hopeyoudie')
on conflict do nothing;
