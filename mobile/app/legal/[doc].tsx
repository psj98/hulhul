import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconButton, Txt } from '../../src/components/ui';
import { PRIVACY, TERMS, UPDATED } from '../../src/legal';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';

// 이용약관(/legal/terms)·개인정보처리방침(/legal/privacy)
export default function Legal() {
  useApp();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = doc === 'privacy' ? PRIVACY : TERMS;
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.top}>
        <IconButton label="뒤로" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={22} accessibilityRole="header">
          {d.title}
        </Txt>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 48, gap: 20 }}>
        <View style={{ gap: 6 }}>
          <Txt style={{ lineHeight: 24 }}>{d.intro}</Txt>
          <Txt size={12} color={colors.muted}>
            {UPDATED} 고침
          </Txt>
        </View>
        {d.sections.map((s) => (
          <View key={s.h} style={{ gap: 8 }}>
            <Txt weight="bold" accessibilityRole="header">
              {s.h}
            </Txt>
            {s.p.map((line) => (
              <Txt key={line} size={14} color={colors.textSoft} style={{ lineHeight: 22 }}>
                · {line}
              </Txt>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
}));
