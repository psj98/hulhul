-- 걱정 종류에 '마음'(mind) 추가. 마음 글은 앱에서 조용한 모습(공감 "곁에 있어요" 하나)으로 보여요.
alter table public.posts drop constraint posts_topic_check, add constraint posts_topic_check check (topic in ('work','relation','money','health','family','mind','etc'));
