import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import type { Topic } from './data/mock';

// 공개해도 되는 키예요. 데이터는 서버의 RLS와 함수 권한(supabase/migrations)이 지켜요.
const URL = 'https://qlapudmizxbvltpkktnp.supabase.co';
const KEY = 'sb_publishable_7l5RbmLqEIYJcvGj_x1rOw__F32mibY';

export const supabase = createClient(URL, KEY, {
  auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export type FeedPost = { id: string; topic: Topic; body: string; lang: 'ko' | 'en'; created_at: string; likes: number; liked: boolean; mine: boolean };
export type MyPost = { id: string; topic: Topic; body: string; created_at: string; likes: number; resolved: boolean };
export type ReportReason = 'danger' | 'hate' | 'privacy' | 'spam' | 'hide';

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
  createPost: (country: string, topic: Topic, body: string, lang: 'ko' | 'en') =>
    rpc<string>('create_post', { p_country: country, p_topic: topic, p_body: body, p_lang: lang }),
  toggleLike: (id: string) => rpc<boolean>('toggle_like', { p_post: id }),
  setResolved: (id: string, value: boolean) => rpc<void>('set_resolved', { p_post: id, p_value: value }),
  report: (id: string, reason: ReportReason) => rpc<void>('report_post', { p_post: id, p_reason: reason }),
  /** token 이 null 이면 켜기/끄기만 바꿔요 */
  setPush: (token: string | null, enabled: boolean) => rpc<void>('set_push', { p_token: token, p_enabled: enabled }),
  isAdmin: () => rpc<boolean>('is_admin'),
  adminReports: () => rpc<AdminReport[]>('admin_reports'),
  adminSetHidden: (id: string, hidden: boolean) => rpc<void>('admin_set_hidden', { p_post: id, p_hidden: hidden }),
};

export type AdminReport = { id: string; body: string; country: string; topic: Topic; hidden: boolean; created_at: string; reports: number; reasons: ReportReason[]; last_report: string };

export function minutesAgo(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}
