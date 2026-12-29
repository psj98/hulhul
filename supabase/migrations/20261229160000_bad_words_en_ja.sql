-- 영어·일본어 화면을 열면서 남을 향한 말 추가. 털어놓는 욕(fuck my life, くそ)과 자기 얘기(消えたい)는 그대로 둬요.
-- 넣지 않은 것: chink ("a chink in my plan"), drop dead ("I could drop dead") 처럼 평범한 문장에 걸리는 말
insert into public.bad_words (word) values
  ('motherfucker'), ('wetback'), ('tranny'), ('kike'), ('gook'), ('hangyourself'), ('endyourself'), ('neckyourself'),
  ('消えろ'), ('きえろ'), ('くたばれ'), ('キチガイ'), ('きちがい'), ('基地外'), ('支那人'), ('ゴミ人間')
on conflict do nothing;
