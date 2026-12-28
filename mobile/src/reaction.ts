import type { FeedPost, Reaction } from './api';

/** 공감을 바꾼 결과를 먼저 화면에 반영해요 (서버가 실패하면 원래 글로 되돌리면 돼요) */
export function applyReaction(p: FeedPost, kind: Reaction): FeedPost {
  const r = { ...p.reactions };
  if (p.my_reaction) r[p.my_reaction] = Math.max(0, (r[p.my_reaction] ?? 0) - 1);
  const next = p.my_reaction === kind ? null : kind;
  if (next) r[next] = (r[next] ?? 0) + 1;
  const likes = p.likes + (next ? 1 : 0) - (p.my_reaction ? 1 : 0);
  return { ...p, reactions: r, my_reaction: next, liked: !!next, likes };
}
