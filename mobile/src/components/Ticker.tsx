import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable } from 'react-native';
import { router } from 'expo-router';
import { api, minutesAgo } from '../api';
import { countryName } from '../data/mock';
import { isHeavy } from '../safety';
import { colors, themed } from '../theme';
import { tr } from '../i18n';
import { Mongle } from './Mongle';
import { Txt } from './ui';

type Recent = Awaited<ReturnType<typeof api.recentPosts>>[number];

/** 세계 화면: 방금 올라온 걱정 한 줄이 몇 초마다 바뀌어요. 무거운 글은 빼요. 글이 없으면 아무것도 안 그려요. */
export function Ticker({ refresh }: { refresh: unknown }) {
  const [items, setItems] = useState<Recent[]>([]);
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    api.recentPosts().then((ps) => setItems(ps.filter((p) => !isHeavy(p))), () => {});
  }, [refresh]);
  useEffect(() => {
    if (items.length < 2) return;
    let reduce = false;
    AccessibilityInfo.isReduceMotionEnabled().then((r) => (reduce = r));
    const t = setInterval(() => {
      if (reduce) return setI((n) => n + 1);
      Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
        setI((n) => n + 1);
        Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      });
    }, 4500);
    return () => clearInterval(t);
  }, [items.length]);
  const p = items[i % Math.max(1, items.length)];
  if (!p) return null;
  const m = minutesAgo(p.created_at);
  const when = m < 1 ? tr('방금', 'just now', 'たった今') : m < 60 ? tr(`${m}분 전`, `${m}m ago`, `${m}分前`) : m < 1440 ? tr(`${Math.floor(m / 60)}시간 전`, `${Math.floor(m / 60)}h ago`, `${Math.floor(m / 60)}時間前`) : tr('최근', 'recently', '最近');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tr(`${when} ${countryName(p.country)}에서: ${p.body}`, `${when} from ${countryName(p.country)}: ${p.body}`, `${when} ${countryName(p.country)}から: ${p.body}`)}
      onPress={() => router.push({ pathname: '/country/[code]', params: { code: p.country } })}
      style={styles.box}
    >
      <Mongle mood="smile" size={26} />
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <Txt size={12} color={colors.muted}>
          {when} · {countryName(p.country)}
        </Txt>
        <Txt size={14} numberOfLines={1}>
          {p.body}
        </Txt>
      </Animated.View>
    </Pressable>
  );
}

const styles = themed(() => ({
  box: { marginTop: 16, marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
}));
