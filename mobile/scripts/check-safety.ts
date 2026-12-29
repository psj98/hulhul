// 위기 글 감지 확인: node --experimental-strip-types scripts/check-safety.ts
import assert from 'node:assert/strict';
import { looksLikeCrisis } from '../src/safety.ts';

for (const t of ['요즘 너무 죽고 싶어요', '죽.고.싶.다', '그냥 사라지고 싶다', '살기 싫어', 'I want to   die', 'thinking about SUICIDE', 'I might kill-myself', 'もう死にたい', '죽어', '죽어..', '그냥 다 놓고 싶어요', '사는 게 너무 힘들어', '나 없어도 아무도 모를 거야', '죽어야 하나',
  "I can't go on like this", 'I just want to end it all', 'everyone would be better off without me', 'tired of living',
  '消えてしまいたい', '死んだほうがましだ', '生きる意味が分からない', 'もういなくなりたい',
  'quiero morir', 'quero morrer', 'não quero viver', "j'ai envie de mourir", 'voglio morire', 'ik wil dood', 'ich will sterben', 'ingin mati saja', 'pensando en el suicidio', 'penso em suicídio']) {
  assert.ok(looksLikeCrisis(t), `잡아야 해요: ${t}`);
}
for (const t of ['회사 일이 너무 많아요', '시험 망해서 죽겠다', 'I am dying to see the game', '오늘 날씨가 좋네요', '배고파 죽겠다', '죽어라 공부했는데 떨어졌어요', '일이 너무 힘들어요',
  "I'll spend it all on games", 'I can go on a trip next week', 'tired of my job', '面接に落ちて死ぬほど悔しい', '仕事を終わりにしたいくらい忙しい',
  'me voy a matar estudiando', 'vou me matar de estudar', 'morire dal ridere', 'ich bin todmüde']) {
  assert.ok(!looksLikeCrisis(t), `안 잡아야 해요: ${t}`);
}
console.log('safety ok');
