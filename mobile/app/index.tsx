import { Platform, StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { UPDATED } from '../src/legal';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Button, Icon, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

const PROMISES = [
  { icon: 'lock' as const, title: '이름 없이, 나라만', desc: '누가 썼는지 아무도 몰라요' },
  { icon: 'heart' as const, title: '댓글 대신 공감만', desc: '상처 주는 말이 오갈 일이 없어요' },
  { icon: 'phone' as const, title: '많이 힘들 땐 도움 연결', desc: '우리 나라 상담 번호를 바로 알려 드려요' },
];

// 동의한 약관 날짜를 저장해요. 약관이 바뀌면(UPDATED) 다시 보여 줘요.
const AGREED_KEY = 'agreed';
function agreedNow() {
  try {
    return (Platform.OS === 'web' ? localStorage.getItem(AGREED_KEY) : SecureStore.getItem(AGREED_KEY)) === UPDATED;
  } catch {
    return false;
  }
}
function agree() {
  try {
    if (Platform.OS === 'web') localStorage.setItem(AGREED_KEY, UPDATED);
    else SecureStore.setItem(AGREED_KEY, UPDATED);
  } catch {}
  router.replace('/world');
}

// 처음 시작 화면 (한 번 동의하면 바로 지도로)
export default function Onboarding() {
  useApp(); // 색을 바꾸면 다시 그려져요
  if (agreedNow()) return <Redirect href="/world" />;
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <View style={styles.lang}>
          <Icon name="globe" size={18} />
          <Txt size={14}>한국어</Txt>
        </View>
      </View>

      <Svg width="100%" height={220} viewBox="0 0 342 230">
        <Circle cx={171} cy={115} r={96} fill="none" stroke={colors.land} strokeWidth={1.5} />
        <Circle cx={171} cy={115} r={62} fill="none" stroke={colors.land} strokeWidth={1.5} />
        <Circle cx={171} cy={115} r={40} fill="none" stroke={colors.accent} strokeOpacity={0.35} strokeWidth={8} />
        <Circle cx={171} cy={115} r={28} fill={colors.accent} />
        {[[92, 62, 10], [262, 80, 14], [240, 182, 8], [86, 170, 12]].map(([x, y, r]) => (
          <Circle key={`${x}`} cx={x} cy={y} r={r} fill={colors.accent} fillOpacity={0.35} stroke={colors.accent} strokeWidth={1.5} />
        ))}
        {[[300, 140], [44, 112], [160, 18]].map(([x, y]) => (
          <Circle key={`d${x}`} cx={x} cy={y} r={5} fill={colors.accent} fillOpacity={0.6} />
        ))}
      </Svg>

      <View style={{ gap: 10, marginTop: 12 }}>
        <Txt weight="logo" size={15} color={colors.accent} style={{ letterSpacing: 1.2 }}>
          HULHUL
        </Txt>
        <Txt weight="title" size={30} style={{ lineHeight: 40 }} accessibilityRole="header">
          마음속 걱정,{'\n'}여기에 훌훌 내려놓아요
        </Txt>
        <Txt size={15} color={colors.muted} style={{ lineHeight: 24 }}>
          세계 어딘가에도 나와 같은 걱정을 하는 사람이 있어요.
        </Txt>
      </View>

      <View style={{ gap: 14, marginTop: 24 }}>
        {PROMISES.map((p) => (
          <View key={p.title} style={styles.promise}>
            <View style={styles.promiseIcon}>
              <Icon name={p.icon} size={18} color={colors.accent} />
            </View>
            <View style={{ gap: 2, flex: 1 }}>
              <Txt weight="bold">{p.title}</Txt>
              <Txt size={13} color={colors.muted}>
                {p.desc}
              </Txt>
            </View>
          </View>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <Txt size={12} color={colors.muted} style={{ textAlign: 'center', lineHeight: 19, marginBottom: 10 }}>
        시작하면{' '}
        <Txt size={12} weight="bold" color={colors.textSoft} accessibilityRole="link" onPress={() => router.push('/legal/terms')} style={{ textDecorationLine: 'underline' }}>
          이용약관
        </Txt>
        과{' '}
        <Txt size={12} weight="bold" color={colors.textSoft} accessibilityRole="link" onPress={() => router.push('/legal/privacy')} style={{ textDecorationLine: 'underline' }}>
          개인정보처리방침
        </Txt>
        에 동의하게 돼요.{'\n'}욕설·괴롭힘 글은 걸러지고, 어기면 글을 못 올리게 돼요.
      </Txt>
      <Button label="동의하고 시작하기" onPress={agree} style={{ height: 56, marginBottom: 8 }} />
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24, paddingTop: 8 },
  top: { height: 44, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  promise: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  promiseIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, alignItems: 'center', justifyContent: 'center' },
}));
