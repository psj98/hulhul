import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../state';
import { colors, themed } from '../theme';
import { Icon, Txt } from './ui';
import { tr } from '../i18n';

const TABS = [
  { key: 'world', label: tr('지도', 'Map', 'マップ'), icon: 'globe' as const, href: '/world' as const },
  { key: 'write', label: tr('털어놓기', 'Share', '打ち明ける'), icon: 'plus' as const, href: '/write' as const },
  { key: 'me', label: tr('내 걱정', 'My worries', '自分の心配'), icon: 'heart' as const, href: '/me' as const },
];

// 탭 화면마다 탭 막대가 새로 생겨서, 직전 탭 위치를 기억해 두고 거기서부터 물방울이 옮겨 가요
let lastIndex = 0;

export function TabBar({ current }: { current: 'world' | 'me' }) {
  const insets = useSafeAreaInsets();
  const app = useApp();
  const go = (t: (typeof TABS)[number]) => {
    if (t.key !== 'write') return router.replace(t.href);
    if (app.draft.editId) app.setDraft({ text: '', topic: app.draft.topic, expireDays: null }); // 고치던 글 대신 새 글로 열어요
    router.push(t.href);
  };
  const index = TABS.findIndex((t) => t.key === current);
  const from = useRef(lastIndex).current;
  const x = useRef(new Animated.Value(from)).current;
  const [tabW, setTabW] = useState(0);

  useEffect(() => {
    lastIndex = index;
    if (from === index) return;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) =>
      reduce
        ? x.setValue(index)
        : Animated.spring(x, { toValue: index, damping: 16, stiffness: 170, mass: 0.9, useNativeDriver: Platform.OS !== 'web' }).start(),
    );
  }, [from, index, x]);

  // 옮겨 가는 동안 가로로 늘어나고 세로로 납작해져서 물방울처럼 보여요
  const mid = (from + index) / 2;
  const range = from === index ? [index - 1, index, index + 1] : [Math.min(from, index), mid, Math.max(from, index)];
  const scaleX = x.interpolate({ inputRange: range, outputRange: from === index ? [1, 1, 1] : [1, 1.7, 1], extrapolate: 'clamp' });
  const scaleY = x.interpolate({ inputRange: range, outputRange: from === index ? [1, 1, 1] : [1, 0.82, 1], extrapolate: 'clamp' });

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar} accessibilityRole="tablist" onLayout={(e) => setTabW((e.nativeEvent.layout.width - 12) / TABS.length)}>
        {tabW > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[styles.blob, { width: tabW, transform: [{ translateX: Animated.multiply(x, tabW) }, { scaleX }, { scaleY }] }]}
          />
        )}
        {TABS.map((t) => {
          const on = t.key === current;
          const color = on ? colors.accent : colors.muted;
          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.label}
              onPress={() => (on ? undefined : go(t))}
              style={styles.tab}
            >
              <Icon name={t.icon} color={color} />
              <Txt size={11} weight={on ? 'bold' : 'body'} color={color} maxFontSizeMultiplier={1.3}>
                {t.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themed(() => ({
  wrap: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: colors.bg },
  bar: {
    flexDirection: 'row',
    padding: 6,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  blob: { position: 'absolute', left: 6, top: 6, bottom: 6, borderRadius: 999, backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentLine },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 50 },
}));
