import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Lang, Topic } from './data/mock';
import { tr } from './i18n';

// 공개해도 되는 키예요. 데이터는 서버의 RLS와 함수 권한(supabase/migrations)이 지켜요.
const URL = 'https://qlapudmizxbvltpkktnp.supabase.co';
const KEY = 'sb_publishable_7l5RbmLqEIYJcvGj_x1rOw__F32mibY';

export const supabase = createClient(URL, KEY, {
  auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export type Reaction = 'metoo' | 'cheer' | 'hug';
export const REACTIONS: Reaction[] = ['metoo', 'cheer', 'hug'];
export type FeedPost = {
  id: string; country?: string; topic: Topic; body: string; lang: Lang; created_at: string;
  likes: number; liked: boolean; mine: boolean; reactions: Partial<Record<Reaction, number>>; my_reaction: Reaction | null;
};
export type MyPost = { id: string; topic: Topic; body: string; created_at: string; likes: number; resolved: boolean; reactions: Partial<Record<Reaction, number>>; expires_at: string | null; hidden: boolean };
export type ReportReason = 'danger' | 'hate' | 'privacy' | 'spam' | 'hide';

/** 서버가 한 번에 주는 글 수 (이만큼 왔으면 더 있을 수 있어요) */
export const PAGE = 30;

const reactQueue = new Map<string, Promise<unknown>>();

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(FRIENDLY[error.message] ?? (NO_NET.test(error.message) ? FRIENDLY.offline : error.message));
  return data as T;
}

// 인터넷이 끊겼을 때 나는 오류 (웹: Failed to fetch, iOS·안드로이드: Network request failed)
const NO_NET = /Failed to fetch|Network request failed|NetworkError|Load failed/i;
/** 서버에 닿는지만 봐요 (어떤 응답이든 오면 연결된 거예요) */
export const isOnline = () => fetch(URL + '/rest/v1/', { method: 'HEAD' }).then(() => true, () => false);

// 서버가 막은 이유를 사람 말로
export const FRIENDLY: Record<string, string> = {
  offline: tr('인터넷이 끊긴 것 같아요. 쓴 글은 폰에 저장돼 있어요.', 'You seem to be offline. Your writing is saved on your phone.', 'インターネットにつながっていないようです。書いた内容は端末に保存されています。'),
  'duplicate post': tr('방금 올린 글과 같은 글이에요. 한 번만 올려도 충분히 전해져요.', 'You just posted the same thing. Once is enough to be heard.', 'さっきと同じ投稿です。一度で十分伝わります。'),
  'bad words': tr('다른 사람을 공격하거나 비하하는 표현은 올릴 수 없어요. 표현을 바꿔 주세요.', 'Words that attack or demean others can\'t be posted. Please rephrase.', '他の人を攻撃したり見下したりする言葉は投稿できません。言い方を変えてください。'),
  banned: tr('운영 정책에 어긋나는 글이 있어 이 기기에서는 글쓰기가 멈췄어요. 잘못된 것 같으면 문의해 주세요.', 'Posting is paused on this device because of a post that broke our rules. If you think this is a mistake, please contact us.', 'ルールに反する投稿があったため、この端末からの投稿は停止されています。間違いだと思う場合はお問い合わせください。'),
  'too many posts, try again later': tr('잠깐 쉬었다가 다시 올려 주세요. (1시간에 10개까지)', 'Take a short break and try again. (Up to 10 posts an hour)', '少し休んでからもう一度投稿してください。（1時間に10件まで）'),
  'own post': tr('내 글에는 공감할 수 없어요.', "You can't react to your own post.", '自分の投稿にはリアクションできません。'),
  'too many reactions': tr('공감을 너무 빨리 보내고 있어요. 잠깐 쉬었다가 다시 보내 주세요.', 'You\'re reacting very fast. Take a short break and try again.', 'リアクションが速すぎます。少し休んでからもう一度どうぞ。'),
  'too many edits, try again later': tr('글은 1시간에 10번까지 고칠 수 있어요. 잠깐 뒤에 다시 고쳐 주세요.', 'You can edit a post up to 10 times an hour. Try again a bit later.', '投稿の編集は1時間に10回までです。少し時間をおいてからどうぞ。'),
  'contact info': tr('전화번호·이메일·링크·SNS 아이디는 올릴 수 없어요. 익명을 지키고 광고를 막기 위해서예요.', "Phone numbers, emails, links and social media IDs can't be posted. This keeps everyone anonymous and stops spam.", '電話番号・メール・リンク・SNSのIDは投稿できません。匿名を守り、広告を防ぐためです。'),
  'too many reports': tr('신고는 1시간에 20번까지 할 수 있어요.', 'You can report up to 20 times an hour.', '通報は1時間に20回までです。'),
  'too many messages': tr('문의는 1시간에 5번까지 보낼 수 있어요.', 'You can send up to 5 messages an hour.', 'お問い合わせは1時間に5回までです。'),
};

// 기기 번호: 앱을 지웠다 깔아도 남는 키체인에 둬요. 운영자가 정지한 사람이 새 익명 계정으로 다시 올리는 걸 막는 데 써요.
async function deviceId() {
  const KEY = 'device_id';
  const make = () => Array.from({ length: 24 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  if (Platform.OS === 'web') {
    const v = localStorage.getItem(KEY) ?? make();
    localStorage.setItem(KEY, v);
    return v;
  }
  let v = await SecureStore.getItemAsync(KEY);
  if (!v) {
    v = make();
    await SecureStore.setItemAsync(KEY, v, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
  }
  return v;
}

// 가입 없이 기기마다 익명 계정을 하나 만들어요. 세션은 폰에 저장돼서 다시 켜도 같은 계정이에요.
export async function ensureSignedIn() {
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    // 예전에 가입한 기기도 기기 번호를 한 번 남겨요 (이미 있으면 서버가 무시해요)
    deviceId().then((d) => supabase.rpc('set_device', { p_device: d, p_tz: tz() })).catch(() => {});
    return;
  }
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(error.message);
  await deviceId().then((d) => supabase.rpc('set_device', { p_device: d, p_tz: tz() })).catch(() => {});
}

// 알림을 현지 저녁에 보내려고 기기 시간대 이름만 남겨요 (예: Asia/Seoul)
const tz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
  } catch {
    return null;
  }
};

export const api = {
  counts: async () => {
    const rows = await rpc<{ country: string; n: number }[]>('country_counts');
    return Object.fromEntries(rows.map((r) => [r.country, Number(r.n)])) as Record<string, number>;
  },
  /** 30개씩. before 를 주면 그보다 오래된 글 (더 보기) */
  countryPosts: (country: string, before: string | null = null) => rpc<FeedPost[]>('country_posts', { p_country: country, p_before: before }),
  myPosts: () => rpc<MyPost[]>('my_posts'),
  /** 작성자가 "해결됐어요"로 표시한 글 */
  resolvedPosts: (before: string | null = null) => rpc<FeedPost[]>('resolved_posts', { p_before: before }),
  topicPosts: (topic: Topic, before: string | null = null) => rpc<FeedPost[]>('topic_posts', { p_topic: topic, p_before: before }),
  /** 최근 24시간 같은 주제로 글을 쓴 다른 사람 수 */
  /** 최근 7일 주제별 글 수 (많은 순) */
  topicWeek: () => rpc<{ topic: Topic; n: number }[]>('topic_week').then((rows) => rows.map((r) => ({ ...r, n: Number(r.n) }))),
  topicToday: (topic: Topic) => rpc<number>('topic_today', { p_topic: topic }).then(Number),
  /** expireDays 가 null 이면 계속 남아요 */
  createPost: (country: string, topic: Topic, body: string, lang: Lang, expireDays: number | null) =>
    rpc<string>('create_post', { p_country: country, p_topic: topic, p_body: body, p_lang: lang, p_expire_days: expireDays }),
  updatePost: (id: string, body: string, topic: Topic) => rpc<void>('update_post', { p_post: id, p_body: body, p_topic: topic }),
  deletePost: (id: string) => rpc<void>('delete_post', { p_post: id }),
  /** 같은 걸 다시 누르면 취소돼요. 지금 고른 공감(없으면 null)을 돌려줘요. */
  react: (id: string, kind: Reaction) => {
    // 빠르게 여러 번 눌러도 누른 순서대로 서버에 반영되게 글마다 한 줄로 보내요
    const next = (reactQueue.get(id) ?? Promise.resolve()).catch(() => {}).then(() => rpc<Reaction | null>('react', { p_post: id, p_kind: kind }));
    reactQueue.set(id, next);
    return next;
  },
  setResolved: (id: string, value: boolean) => rpc<void>('set_resolved', { p_post: id, p_value: value }),
  report: (id: string, reason: ReportReason) => rpc<void>('report_post', { p_post: id, p_reason: reason }),
  /** token 이 null 이면 켜기/끄기만 바꿔요 */
  setPush: (token: string | null, enabled: boolean, lang: Lang) => rpc<void>('set_push', { p_token: token, p_enabled: enabled, p_lang: lang }),
  isAdmin: () => rpc<boolean>('is_admin'),
  adminReports: () => rpc<AdminReport[]>('admin_reports'),
  adminRecentPosts: () => rpc<AdminReport[]>('admin_recent_posts'),
  logCrisis: (kind: 'shown' | 'called' | 'posted' | 'edited') => rpc('log_crisis', { p_kind: kind }).catch(() => {}),
  adminCrisisStats: () => rpc<Partial<Record<'shown' | 'called' | 'posted' | 'edited', number>>>('admin_crisis_stats'),
  adminCountryStats: () => rpc<{ country: string; posts: number; reports: number }[]>('admin_country_stats'),
  adminSetHidden: (id: string, hidden: boolean) => rpc<void>('admin_set_hidden', { p_post: id, p_hidden: hidden }),
  /** 이 글을 쓴 사람의 글을 나에게서 모두 안 보이게 해요 */
  blockAuthor: (postId: string) => rpc<void>('block_author', { p_post: postId }),
  clearBlocks: () => rpc<number>('clear_blocks'),
  myBlockCount: () => rpc<number>('my_block_count'),
  sendFeedback: (body: string) => rpc<void>('send_feedback', { p_body: body }),
  /** 익명 계정과 내 글·공감·신고·차단·알림·문의를 모두 지우고 로그아웃해요 */
  deleteMyData: async () => {
    await rpc<void>('delete_my_data');
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  },
  /** 운영자: 작성자를 정지하고 그 사람 글을 모두 숨겨요. 숨긴 글 수를 돌려줘요. */
  adminBanAuthor: (postId: string) => rpc<number>('admin_ban_author', { p_post: postId }),
  adminStats: () => rpc<Record<string, number>>('admin_stats'),
  adminErrors: () => rpc<{ message: string; where_: string; platform: string; version: string; n: number; last_at: string }[]>('admin_errors'),
  logError: (message: string, where: string, platform: string, version: string) =>
    rpc<void>('log_error', { p_message: message, p_where: where, p_platform: platform, p_version: version }),
  adminFeedback: () => rpc<{ id: string; body: string; created_at: string; done: boolean }[]>('admin_feedback'),
  adminFeedbackDone: (id: string, done: boolean) => rpc<void>('admin_feedback_done', { p_id: id, p_done: done }),
  adminBanned: () => rpc<{ user_id: string; created_at: string; posts: number; last_body: string | null }[]>('admin_banned'),
  adminUnban: (user: string) => rpc<void>('admin_unban', { p_user: user }),
  /** 다른 사람이 최근에 올린 글 12개 (본문 앞 80자) */
  recentPosts: () => rpc<{ id: string; country: string; topic: Topic; body: string; created_at: string }[]>('recent_posts'),
  appVersion: () => rpc<{ min: string; latest: string; url: string | null }>('app_version'),
};

export type AdminReport = { id: string; body: string; country: string; topic: Topic; hidden: boolean; created_at: string; reports: number; reasons: ReportReason[]; last_report: string };

export function minutesAgo(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}
