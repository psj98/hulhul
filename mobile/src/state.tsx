import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { getLocales } from 'expo-localization';
import { MY_POSTS, Post, Topic } from './data/mock';

// 나라는 따로 고르지 않고 휴대폰의 지역 설정에서 정해요. GPS 위치는 쓰지 않아요.
function detectCountry(): { country: string; lang: 'ko' | 'en' } {
  const loc = getLocales()[0];
  const country = (loc?.regionCode ?? 'KR').toUpperCase();
  const lang = loc?.languageCode === 'ko' ? 'ko' : 'en';
  return { country, lang };
}

type MyPost = Post & { date: string; resolved?: boolean };

type AppState = {
  country: string;
  lang: 'ko' | 'en';
  liked: Record<string, boolean>;
  toggleLike: (id: string) => void;
  draft: { text: string; topic: Topic };
  setDraft: (d: { text: string; topic: Topic }) => void;
  myPosts: MyPost[];
  publishDraft: () => void;
  toggleResolved: (id: string) => void;
  notify: boolean;
  setNotify: (v: boolean) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const detected = useMemo(detectCountry, []);
  const [liked, setLiked] = useState<Record<string, boolean>>({ kr1: true });
  const [draft, setDraft] = useState<{ text: string; topic: Topic }>({
    text: '회사에서 실수를 한 뒤로 팀장님 눈치를 계속 보게 돼요. 출근길마다 배가 아프고, 그만두고 싶다가도 다음 달 카드값이 떠올라서 그냥 버티고 있어요.',
    topic: 'work',
  });
  const [myPosts, setMyPosts] = useState<MyPost[]>(MY_POSTS.slice(1).map((p, i) => ({ ...p, resolved: i === 1 })));
  const [notify, setNotify] = useState(true);

  const value: AppState = {
    ...detected,
    liked,
    toggleLike: (id) => setLiked((l) => ({ ...l, [id]: !l[id] })),
    draft,
    setDraft,
    myPosts,
    publishDraft: () =>
      setMyPosts((ps) => [{ id: `me-${Date.now()}`, topic: draft.topic, minutesAgo: 0, date: '오늘', count: 0, ko: draft.text, en: '' }, ...ps]),
    toggleResolved: (id) => setMyPosts((ps) => ps.map((p) => (p.id === id ? { ...p, resolved: !p.resolved } : p))),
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
