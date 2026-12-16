import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Icon, Txt } from './ui';

const TABS = [
  { key: 'world', label: '지도', icon: 'globe' as const, href: '/world' as const },
  { key: 'write', label: '털어놓기', icon: 'plus' as const, href: '/write' as const },
  { key: 'me', label: '내 걱정', icon: 'heart' as const, href: '/me' as const },
];

export function TabBar({ current }: { current: 'world' | 'me' }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]} accessibilityRole="tablist">
      {TABS.map((t) => {
        const on = t.key === current;
        const color = on ? colors.accent : colors.muted;
        return (
          <Pressable
            key={t.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => (t.key === 'write' ? router.push(t.href) : router.replace(t.href))}
            style={styles.tab}
          >
            <Icon name={t.icon} color={color} />
            <Txt size={11} weight={on ? 'bold' : 'body'} color={color}>
              {t.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#23264A', backgroundColor: colors.bg, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 48 },
});
