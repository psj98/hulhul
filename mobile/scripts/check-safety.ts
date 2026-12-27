// 위기 글 감지 확인: node --experimental-strip-types scripts/check-safety.ts
import assert from 'node:assert/strict';
import { looksLikeCrisis } from '../src/safety.ts';

for (const t of ['요즘 너무 죽고 싶어요', '죽.고.싶.다', '그냥 사라지고 싶다', '살기 싫어', 'I want to   die', 'thinking about SUICIDE', 'I might kill-myself', 'もう死にたい']) {
  assert.ok(looksLikeCrisis(t), `잡아야 해요: ${t}`);
}
for (const t of ['회사 일이 너무 많아요', '시험 망해서 죽겠다', 'I am dying to see the game', '오늘 날씨가 좋네요']) {
  assert.ok(!looksLikeCrisis(t), `안 잡아야 해요: ${t}`);
}
console.log('safety ok');
