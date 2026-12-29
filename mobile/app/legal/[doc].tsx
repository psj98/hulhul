import { Linking, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconButton, Txt } from '../../src/components/ui';
import { LEGAL } from '../../src/legal';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';
import { LANG, tr } from '../../src/i18n';

// 이용약관(/legal/terms)·개인정보처리방침(/legal/privacy)
export default function Legal() {
  useApp();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const L = LEGAL[LANG];
  const d = doc === 'privacy' ? L.privacy : L.terms;
  // 앱스토어에 적은 공개 주소와 같은 글이에요 (docs/ 를 GitHub Pages 로 내보내요)
  const web = `https://psj98.github.io/hulhul/${LANG === 'ko' ? '' : LANG + '/'}${doc === 'privacy' ? 'privacy' : 'terms'}`;
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.top}>
        <IconButton label={tr('뒤로', 'Back', '戻る')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ marginLeft: -12 }}>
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
            {LANG === 'ko' ? `${L.updated} ${L.edited}` : `${L.edited}: ${L.updated}`}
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
        <Txt size={13} color={colors.muted} accessibilityRole="link" onPress={() => Linking.openURL(web)} style={{ textDecorationLine: 'underline' }}>
          {tr('웹에서 보기', 'View on the web', 'Webで見る')}: {web.replace('https://', '')}
        </Txt>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
}));
