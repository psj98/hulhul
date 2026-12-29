import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { AGREED_KEY, UPDATED } from '../src/legal';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Button, Icon, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';
import { LANG, switchLang, tr } from '../src/i18n';

const PROMISES = [
  { icon: 'lock' as const, title: tr('이름 없이, 나라만', 'No name, just your country', '名前なし、国だけ'), desc: tr('누가 썼는지 아무도 몰라요', 'No one knows who wrote it', '誰が書いたか誰にも分かりません') },
  { icon: 'heart' as const, title: tr('댓글 대신 공감만', 'Reactions, not comments', 'コメントではなく共感だけ'), desc: tr('상처 주는 말이 오갈 일이 없어요', 'No hurtful words back and forth', '傷つける言葉が行き交うことはありません') },
  { icon: 'phone' as const, title: tr('많이 힘들 땐 도움 연결', 'Help when it gets hard', 'つらいときは助けにつなぎます'), desc: tr('우리 나라 상담 번호를 바로 알려 드려요', 'We show helplines for your country right away', 'あなたの国の相談窓口をすぐにお知らせします') },
];

// 동의한 약관 날짜를 저장해요. 약관이 바뀌면(UPDATED) 다시 보여 줘요.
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
        {/* 누를 때마다 한국어 → English → 日本語 순서로 바뀌어요 */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr('언어 바꾸기, 지금 한국어', 'Change language, now English', '言語を変える、今は日本語')}
          onPress={() => switchLang(LANG === 'ko' ? 'en' : LANG === 'en' ? 'ja' : 'ko')}
          style={styles.lang}
        >
          <Icon name="globe" size={18} />
          <Txt size={14}>{tr('한국어', 'English', '日本語')}</Txt>
        </Pressable>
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
          {tr('마음속 걱정,\n여기에 훌훌 내려놓아요', 'Set your worries\ndown here, lightly', '心の中の心配、\nここでそっと下ろしましょう')}
        </Txt>
        <Txt size={15} color={colors.muted} style={{ lineHeight: 24 }}>
          {tr('세계 어딘가에도 나와 같은 걱정을 하는 사람이 있어요.', 'Somewhere in the world, someone has the same worry as you.', '世界のどこかに、あなたと同じ心配をしている人がいます。')}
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
        {tr('시작하면 ', 'By starting, you agree to the ', '始めると、')}
        <Txt size={12} weight="bold" color={colors.textSoft} accessibilityRole="link" onPress={() => router.push('/legal/terms')} style={{ textDecorationLine: 'underline' }}>
          {tr('이용약관', 'Terms of Use', '利用規約')}
        </Txt>
        {tr('과 ', ' and the ', 'と')}
        <Txt size={12} weight="bold" color={colors.textSoft} accessibilityRole="link" onPress={() => router.push('/legal/privacy')} style={{ textDecorationLine: 'underline' }}>
          {tr('개인정보처리방침', 'Privacy Policy', 'プライバシーポリシー')}
        </Txt>
        {tr('에 동의하게 돼요.\n남을 공격·비하하는 글은 걸러지고, 어기면 글을 못 올리게 돼요.', '.\nPosts that attack or demean others are filtered, and breaking the rules stops you from posting.', 'に同意したことになります。\n他の人を攻撃・見下す投稿は除かれ、違反すると投稿できなくなります。')}
      </Txt>
      <Button label={tr('동의하고 시작하기', 'Agree and start', '同意してはじめる')} onPress={agree} style={{ height: 56, marginBottom: 8 }} />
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
