import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLocales } from 'expo-localization';
import { api, ensureSignedIn, MyPost } from './api';
import { Topic } from './data/mock';

// 나라는 따로 고르지 않고 휴대폰의 지역 설정에서 정해요. GPS 위치는 쓰지 않아요.
function detectCountry(): { country: string; lang: 'ko' | 'en' } {
  const loc = getLocales()[0];
  const country = (loc?.regionCode ?? 'KR').toUpperCase();
  const lang = loc?.languageCode === 'ko' ? 'ko' : 'en';
  return { country, lang };
}

type AppState = {
  country: string;
  lang: 'ko' | 'en';
  ready: boolean; // 익명 로그인이 끝났는지
  error: string | null;
  counts: Record<string, number>;
  refreshCounts: () => Promise<void>;
  draft: { text: string; topic: Topic };
  setDraft: (d: { text: string; topic: Topic }) => void;
  myPosts: MyPost[];
  refreshMine: () => Promise<void>;
  publishDraft: () => Promise<void>;
  toggleResolved: (id: string) => Promise<void>;
  notify: boolean;
  setNotify: (v: boolean) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const detected = useMemo(detectCountry, []);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState<{ text: string; topic: Topic }>({ text: '', topic: 'work' });
  const [myPosts, setMyPosts] = useState<MyPost[]>([]);
  const [notify, setNotify] = useState(true);

  const refreshCounts = useCallback(async () => setCounts(await api.counts()), []);
  const refreshMine = useCallback(async () => setMyPosts(await api.myPosts()), []);

  useEffect(() => {
    ensureSignedIn()
      .then(() => setReady(true))
      .then(() => Promise.all([refreshCounts(), refreshMine()]))
      .catch((e: Error) => setError(e.message));
  }, [refreshCounts, refreshMine]);

  const value: AppState = {
    ...detected,
    ready,
    error,
    counts,
    refreshCounts,
    draft,
    setDraft,
    myPosts,
    refreshMine,
    publishDraft: async () => {
      await api.createPost(detected.country, draft.topic, draft.text, detected.lang);
      setDraft({ text: '', topic: draft.topic });
      await Promise.all([refreshCounts(), refreshMine()]);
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
    setNotify,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
