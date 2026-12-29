import { ScrollView, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mongle } from '../src/components/Mongle';
import { Icon, IconButton, Txt } from '../src/components/ui';
import { LICENSES } from '../src/data/licenses';
import { colors, themed } from '../src/theme';
import { tr } from '../src/i18n';

// 앱 정보: 버전과 앱에 들어간 오픈소스 라이선스
export default function About() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.top}>
        <IconButton label={tr('뒤로', 'Back', '戻る')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={22} accessibilityRole="header">
          {tr('앱 정보', 'About', 'アプリ情報')}
        </Txt>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 48, gap: 20 }}>
        <View style={{ alignItems: 'center', gap: 6, paddingVertical: 12 }}>
          <Mongle mood="smile" size={64} />
          <Txt weight="logo" size={22} style={{ letterSpacing: 1.2 }}>
            HULHUL
          </Txt>
          <Txt size={13} color={colors.muted}>
            {tr('버전', 'Version', 'バージョン')} {Constants.expoConfig?.version ?? '1.0.0'}
          </Txt>
        </View>
        <View style={{ gap: 8 }}>
          <Txt weight="bold" accessibilityRole="header">
            {tr('오픈소스 라이선스', 'Open source licenses', 'オープンソースライセンス')}
          </Txt>
          <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
            {tr('훌훌은 아래 오픈소스 소프트웨어로 만들었어요. 각 라이선스 전문은 패키지 이름으로 npmjs.com 에서 볼 수 있어요.', 'HULHUL is built with the open source software below. You can read each full license on npmjs.com by package name.', 'HULHULは以下のオープンソースソフトウェアで作られています。各ライセンスの全文はパッケージ名でnpmjs.comから確認できます。')}
          </Txt>
          {LICENSES.map((l) => (
            <View key={l.name} style={styles.row}>
              <Txt size={14} style={{ flex: 1 }}>
                {l.name} <Txt size={12} color={colors.muted}>{l.version}</Txt>
              </Txt>
              <Txt size={12} color={colors.muted}>
                {l.license}
              </Txt>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 56 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.cardBorder },
}));
