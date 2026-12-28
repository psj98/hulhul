import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPushToken } from './push';
import { api, ensureSignedIn, MyPost } from './api';
import { kv } from './kv';
import { Lang, Topic } from './data/mock';
import { currentPalette, setPalette as applyPalette } from './theme';

// 나라는 따로 고르지 않고 휴대폰의 지역 설정에서 정해요. GPS 위치는 쓰지 않아요.
function detectCountry(): { country: string; lang: Lang } {
  const loc = getLocales()[0];
  const country = (loc?.regionCode ?? 'KR').toUpperCase();
  const code = loc?.languageCode;
  const lang: Lang = code === 'ko' || code === 'ja' ? code : 'en';
  return { country, lang };
}

/** editId 가 있으면 내 글 고치기, 없으면 새 글이에요. expireDays 가 null 이면 계속 남아요. */
export type Draft = { text: string; topic: Topic; expireDays: number | null; editId?: string };
const EMPTY: Draft = { text: '', topic: 'work', expireDays: null };
const DRAFT_KEY = 'draft';

type AppState = {
  country: string;
  lang: Lang;
  ready: boolean; // 익명 로그인이 끝났는지
  error: string | null;
  /** 연결이 안 됐을 때 다시 시도 */
  retry: () => void;
  counts: Record<string, number>;
  refreshCounts: () => Promise<void>;
  draft: Draft;
  setDraft: (d: Draft) => void;
  startEdit: (p: MyPost) => void;
  myPosts: MyPost[];
  refreshMine: () => Promise<void>;
  publishDraft: () => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  toggleResolved: (id: string) => Promise<void>;
  notify: boolean;
  /** 켜면 알림 권한을 받고 서버에 이 기기를 등록해요. 안 되면 원래대로 돌리고 오류를 던져요. */
  setNotify: (v: boolean) => Promise<void>;
  /** 앱 잠금(Face ID·지문·기기 암호) */
  lock: boolean;
  setLock: (v: boolean) => void;
  /** 화면 색. 바꾸면 useApp 을 쓰는 모든 화면이 새 색으로 다시 그려져요. */
  palette: string;
  setPalette: (id: string) => void;
  /** 화면 아래에 잠깐 뜨는 안내 */
  notice: string | null;
  say: (msg: string) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const detected = useMemo(detectCountry, []);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // 쓰던 글은 기기에 남겨 둬서 앱이 꺼져도 다시 이어 쓸 수 있어요 (고치는 중인 글은 빼요)
  const [draft, setDraftState] = useState<Draft>(() => {
    try {
      const saved = kv.get(DRAFT_KEY);
      return saved ? { ...EMPTY, ...JSON.parse(saved), editId: undefined } : EMPTY;
    } catch {
      return EMPTY;
    }
  });
  const setDraft = useCallback((d: Draft) => {
    setDraftState(d);
    if (!d.editId) kv.set(DRAFT_KEY, JSON.stringify({ text: d.text, topic: d.topic, expireDays: d.expireDays }));
  }, []);
  const [myPosts, setMyPosts] = useState<MyPost[]>([]);
  const [notify, setNotifyState] = useState(false);
  const [lock, setLockState] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [palette, setPaletteState] = useState(currentPalette);
  useEffect(() => {
    AsyncStorage.multiGet(['notify', 'lock']).then(([[, n], [, l]]) => {
      setNotifyState(n === '1');
      setLockState(l === '1');
    });
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const refreshCounts = useCallback(async () => setCounts(await api.counts()), []);
  const refreshMine = useCallback(async () => setMyPosts(await api.myPosts()), []);

  const start = useCallback(() => {
    setError(null);
    ensureSignedIn()
      .then(() => setReady(true))
      .then(() => Promise.all([refreshCounts(), refreshMine()]))
      .catch((e: Error) => setError(e.message));
  }, [refreshCounts, refreshMine]);
  useEffect(start, [start]);

  const value: AppState = {
    ...detected,
    ready,
    error,
    retry: start,
    counts,
    refreshCounts,
    draft,
    setDraft,
    startEdit: (p) => setDraft({ text: p.body, topic: p.topic, expireDays: null, editId: p.id }),
    myPosts,
    refreshMine,
    publishDraft: async () => {
      if (draft.editId) await api.updatePost(draft.editId, draft.text, draft.topic);
      else await api.createPost(detected.country, draft.topic, draft.text, detected.lang, draft.expireDays);
      setDraft({ ...EMPTY, topic: draft.topic, expireDays: draft.expireDays });
      await Promise.all([refreshCounts(), refreshMine()]);
    },
    deletePost: async (id) => {
      await api.deletePost(id);
      setMyPosts((ps) => ps.filter((p) => p.id !== id));
      refreshCounts().catch(() => {});
    },
    toggleResolved: async (id) => {
      const p = myPosts.find((x) => x.id === id);
      if (!p) return;
      setMyPosts((ps) => ps.map((x) => (x.id === id ? { ...x, resolved: !x.resolved } : x)));
      await api.setResolved(id, !p.resolved).catch((e) => {
        setMyPosts((ps) => ps.map((x) => (x.id === id ? { ...x, resolved: p.resolved } : x)));
        throw e;
      });
    },
    notify,
    setNotify: async (v) => {
      setNotifyState(v);
      try {
        await api.setPush(v ? await getPushToken() : null, v, detected.lang);
        await AsyncStorage.setItem('notify', v ? '1' : '0');
      } catch (e) {
        setNotifyState(!v);
        throw e;
      }
    },
    lock,
    setLock: (v) => {
      setLockState(v);
      AsyncStorage.setItem('lock', v ? '1' : '0');
    },
    palette,
    setPalette: (id) => {
      applyPalette(id);
      setPaletteState(id);
    },
    notice,
    say: setNotice,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
