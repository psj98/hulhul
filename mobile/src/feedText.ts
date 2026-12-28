import type { Reaction } from './api';
import type { Lang } from './data/mock';

// 글 목록 화면(나라·주제)의 글자. 글을 읽는 화면은 해외 사용자도 많이 봐서 3개 언어로 보여요.
export const FEED_T: Record<
  Lang,
  {
    count: (n: string) => string;
    empty: string;
    fail: string;
    retry: string;
    more: string;
    loading: string;
    most: string;
    anon: string;
    share: string;
    first: string;
    tabs: [string, string];
    ago: (m: number) => string;
    report: string;
    translate: string;
    back: string;
    react: Record<Reaction, string>;
    /** 무거운 글의 하나뿐인 공감 (hug 로 저장돼요) */
    stay: string;
    topicTitle: (t: string) => string;
    topicSub: string;
    /** 해결된 이야기 모아 보기 */
    resolved: string;
    resolvedSub: string;
    resolvedEmpty: string;
    seeTopic: (t: string) => string;
  }
> = {
  ko: {
    count: (n) => `${n}개의 걱정`,
    empty: '아직 여기엔 털어놓은 걱정이 없어요.\n처음으로 마음을 내려놓아 볼래요?',
    fail: '글을 불러오지 못했어요.\n인터넷 연결을 확인해 주세요.',
    retry: '다시 시도',
    more: '더 보기',
    loading: '걱정을 불러오는 중…',
    most: '가장 많은 건',
    anon: '익명',
    share: '나도 털어놓기',
    first: '첫 걱정 털어놓기',
    tabs: ['공감 많은 순', '최신'],
    ago: (m) => (m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`),
    report: '신고·숨기기',
    translate: '번역 보기',
    back: '뒤로',
    react: { metoo: '나도 그래요', cheer: '힘내요', hug: '토닥토닥' },
    stay: '곁에 있어요',
    topicTitle: (t) => `'${t}' 걱정`,
    topicSub: '세계 곳곳에서 같은 걱정을 털어놓았어요',
    resolved: '해결된 이야기',
    resolvedSub: '털어놓은 걱정이 해결됐다고 알려 준 글이에요',
    resolvedEmpty: '아직 해결된 이야기가 없어요.\n내 걱정이 괜찮아지면 "내 걱정"에서 알려 주세요.',
    seeTopic: (t) => `세계의 '${t}' 걱정 모아 보기`,
  },
  en: {
    count: (n) => `${n} worries`,
    empty: 'No worries shared here yet.\nWant to be the first to let one go?',
    fail: 'Could not load posts.\nPlease check your connection.',
    retry: 'Try again',
    more: 'Load more',
    loading: 'Loading worries…',
    most: 'Most about',
    anon: 'Anonymous',
    share: "Share what's on my mind",
    first: 'Share the first worry',
    tabs: ['Most felt', 'Latest'],
    ago: (m) => (m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} d ago`),
    report: 'Report or hide',
    translate: 'See translation',
    back: 'Back',
    react: { metoo: 'Me too', cheer: 'Cheering', hug: 'Hugs' },
    stay: "I'm here",
    topicTitle: (t) => `Worries about ${t.toLowerCase()}`,
    topicSub: 'People around the world shared the same worry',
    resolved: 'Worries that worked out',
    resolvedSub: 'People marked these worries as resolved',
    resolvedEmpty: 'No resolved worries yet.\nWhen yours works out, mark it in "My worries".',
    seeTopic: (t) => `See ${t.toLowerCase()} worries worldwide`,
  },
  ja: {
    count: (n) => `${n}件の心配`,
    empty: 'まだここには心配が投稿されていません。\n最初に気持ちを手放してみませんか？',
    fail: '読み込めませんでした。\n接続を確認してください。',
    retry: 'もう一度',
    more: 'もっと見る',
    loading: '読み込み中…',
    most: 'いちばん多いのは',
    anon: '匿名',
    share: '私も打ち明ける',
    first: '最初の心配を打ち明ける',
    tabs: ['共感が多い順', '新着'],
    ago: (m) => (m < 1 ? 'たった今' : m < 60 ? `${m}分前` : m < 1440 ? `${Math.round(m / 60)}時間前` : `${Math.round(m / 1440)}日前`),
    report: '報告・非表示',
    translate: '翻訳を見る',
    back: '戻る',
    react: { metoo: 'わかる', cheer: 'がんばって', hug: 'ぎゅっ' },
    stay: 'そばにいるよ',
    topicTitle: (t) => `「${t}」の心配`,
    topicSub: '世界中で同じ心配が打ち明けられています',
    resolved: '解決したお話',
    resolvedSub: '打ち明けた心配が解決したと教えてくれた投稿です',
    resolvedEmpty: 'まだ解決したお話はありません。\n心配が解決したら「わたしの心配」で教えてください。',
    seeTopic: (t) => `世界の「${t}」の心配を見る`,
  },
};

export const LOCALE: Record<Lang, string> = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP' };
