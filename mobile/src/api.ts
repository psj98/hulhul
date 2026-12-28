import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import type { Lang, Topic } from './data/mock';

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
export type MyPost = { id: string; topic: Topic; body: string; created_at: string; likes: number; resolved: boolean; reactions: Partial<Record<Reaction, number>>; expires_at: string | null };
export type ReportReason = 'danger' | 'hate' | 'privacy' | 'spam' | 'hide';

const reactQueue = new Map<string, Promise<unknown>>();

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

// 가입 없이 기기마다 익명 계정을 하나 만들어요. 세션은 폰에 저장돼서 다시 켜도 같은 계정이에요.
export async function ensureSignedIn() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(error.message);
}

export const api = {
  counts: async () => {
    const rows = await rpc<{ country: string; n: number }[]>('country_counts');
    return Object.fromEntries(rows.map((r) => [r.country, Number(r.n)])) as Record<string, number>;
  },
  countryPosts: (country: string) => rpc<FeedPost[]>('country_posts', { p_country: country }),
  myPosts: () => rpc<MyPost[]>('my_posts'),
  topicPosts: (topic: Topic) => rpc<FeedPost[]>('topic_posts', { p_topic: topic }),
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
  adminSetHidden: (id: string, hidden: boolean) => rpc<void>('admin_set_hidden', { p_post: id, p_hidden: hidden }),
};

export type AdminReport = { id: string; body: string; country: string; topic: Topic; hidden: boolean; created_at: string; reports: number; reasons: ReportReason[]; last_report: string };

export function minutesAgo(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}
