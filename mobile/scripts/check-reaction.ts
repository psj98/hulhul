import assert from 'node:assert/strict';
import { applyReaction } from '../src/reaction.ts';

const base = { id: '1', topic: 'etc', body: '', lang: 'ko', created_at: '', likes: 2, liked: false, mine: false, reactions: { metoo: 2 }, my_reaction: null } as const;
let p = applyReaction(base as any, 'hug');
assert.deepEqual([p.reactions, p.my_reaction, p.likes, p.liked], [{ metoo: 2, hug: 1 }, 'hug', 3, true]);
p = applyReaction(p, 'metoo'); // 바꾸기: 합계는 그대로
assert.deepEqual([p.reactions, p.my_reaction, p.likes], [{ metoo: 3, hug: 0 }, 'metoo', 3]);
p = applyReaction(p, 'metoo'); // 같은 걸 다시: 취소
assert.deepEqual([p.reactions.metoo, p.my_reaction, p.likes, p.liked], [2, null, 2, false]);
console.log('reaction ok');
