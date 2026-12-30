import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { Backdrop } from '../src/components/Backdrop';
import { Globe } from '../src/components/Globe';
import { Mongle, Offline } from '../src/components/Mongle';
import { TabBar } from '../src/components/TabBar';
import { Ticker } from '../src/components/Ticker';
import { Button, Icon, IconButton, Sheet, Squish, Txt } from '../src/components/ui';
import { CONTINENTS, countryName, sumByContinent, Topic, TOPICS, withCounts } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';
import { tr, LANG } from '../src/i18n';

// 세계 지도: 대륙별 버블. 버블이나 + 버튼을 누르면 대륙이 확대돼요.
export default function World() {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 480);
  const app = useApp();
  const { ready, refreshCounts } = app;
  // 화면에 돌아올 때마다 새 숫자를 받아요
  const [week, setWeek] = useState<{ topic: Topic; n: number }[]>([]);
  const [loaded, setLoaded] = useState(false); // 숫자를 받기 전엔 "아직 조용해요"를 띄우지 않아요
  useFocusEffect(
    useCallback(() => {
      if (!ready) return;
      refreshCounts().then(() => setLoaded(true), () => {});
      api.topicWeek().then(setWeek, () => {});
    }, [ready, refreshCounts]),
  );

  const entries = Object.entries(app.counts);
  const total = entries.reduce((s, [, n]) => s + n, 0);
  const top = entries.sort((a, b) => b[1] - a[1]).slice(0, 3);
  const continents = withCounts(CONTINENTS, sumByContinent(app.counts));
  const openContinent = (b: { target?: string }) => b.target && router.push({ pathname: '/region/[id]', params: { id: b.target } });
  const hour = new Date().getHours();
  const night = hour >= 23 || hour < 5; // 밤 11시~새벽 5시

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.header}>
            <View style={styles.row}>
              <Txt weight="logo" size={20} style={{ letterSpacing: 1.2 }} onLongPress={() => api.isAdmin().then((ok) => ok && router.push('/admin'), () => {})}>
                HULHUL
              </Txt>
              <IconButton label={tr('설정', 'Settings', '設定')} onPress={() => router.push('/settings')} style={{ marginRight: -10 }}>
                <Icon name="menu" />
              </IconButton>
            </View>
            <Txt weight="title" size={25} accessibilityRole="header">
              {tr('세계가 털어놓은 걱정', 'Worries the world shared', '世界が打ち明けた心配')}
            </Txt>
            <Txt size={14} color={colors.muted}>
              <Txt weight="bold" size={14} color={colors.accent}>
                {total.toLocaleString()}
              </Txt>
              {tr('개 · ', ' worries · ', '件・')}
              <Txt weight="bold" size={14}>
                {entries.length}
              </Txt>
              {tr('개 나라에서', ' countries', 'か国から')}
            </Txt>
            {night && (
              <Pressable accessibilityRole="button" onPress={() => router.push('/breathe')} style={styles.night}>
                <Icon name="moon" size={22} color={colors.accent} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" size={14}>
                    {tr('잠이 안 오나요?', "Can't sleep?", '眠れませんか？')}
                  </Txt>
                  <Txt size={13} color={colors.muted}>
                    {tr('1분만 같이 천천히 숨 쉬어요', "Let's breathe slowly together for a minute", '1分だけ一緒にゆっくり呼吸しましょう')}
                  </Txt>
                </View>
                <View style={{ transform: [{ rotate: '180deg' }] }}>
                  <Icon name="back" size={18} color={colors.muted} />
                </View>
              </Pressable>
            )}
            {loaded && total === 0 && !app.error && (
              <View style={styles.quiet}>
                <Mongle mood="calm" size={52} />
                <Txt weight="bold" style={{ textAlign: 'center' }}>
                  {tr('아직 세계가 조용해요', 'The world is quiet so far', '世界はまだ静かです')}
                </Txt>
                <Txt size={14} color={colors.muted} style={{ textAlign: 'center', lineHeight: 21 }}>
                  {tr('마음에 걸리는 게 있다면\n첫 번째로 털어놓아 보세요', 'If something is on your mind,\nbe the first to share it', '気になることがあれば、\n最初に打ち明けてみませんか')}
                </Txt>
                <Button label={tr('털어놓기', 'Share', '打ち明ける')} onPress={() => router.push('/write')} style={{ height: 44, alignSelf: 'stretch' }} />
              </View>
            )}
            {app.error && <Offline text={tr('서버에 연결하지 못했어요.\n인터넷 연결을 확인해 주세요.', "Couldn't reach the server.\nPlease check your internet connection.", 'サーバーに接続できませんでした。\nインターネット接続を確認してください。')} onRetry={app.retry} />}
          </View>

          <View style={{ marginTop: 16, alignSelf: 'center', zIndex: 10 }}>
            <Globe width={Math.min(w - 32, 380)} bubbles={continents} onOpen={openContinent} />
          </View>
          <View style={styles.cards}>
            {continents.map((b, i) => (
              <Squish
                key={b.id}
                accessibilityRole="button"
                accessibilityLabel={tr(`${b.name} 걱정 ${b.count}개`, `${b.name}, ${b.count} worries`, `${b.name} 心配${b.count}件`)}
                onPress={() => openContinent(b)}
                style={{ width: '31.5%' }}
                contentStyle={styles.card}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.blobs[i] }} />
                  <Txt size={12} color={colors.label} numberOfLines={1}>
                    {b.name}
                  </Txt>
                </View>
                <Txt weight="title" size={17} color={b.count ? colors.text : colors.muted}>
                  {b.count.toLocaleString('ko-KR')}
                </Txt>
              </Squish>
            ))}
          </View>

          {app.ready && <Ticker refresh={app.counts} />}
          <View style={styles.hint}>
            <Icon name="search" size={14} color={colors.label} />
            <Txt size={12} color={colors.label}>
              {tr('지구본을 밀어 돌리고, 숫자를 누르면 들어가요', 'Swipe to spin, tap a number to look inside', '地球をスワイプで回して、数字をタップ')}
            </Txt>
          </View>

          <Sheet style={{ marginTop: 24, paddingBottom: 120, flexGrow: 1 }}>
            <Txt weight="title" size={19} color={colors.sheetText}>
              {tr('걱정이 많은 나라', 'Countries with the most worries', '心配が多い国')}
            </Txt>
            {top.length === 0 && (
              <Txt size={14} color={colors.sheetMuted}>
                {tr('아직 올라온 걱정이 없어요. 처음으로 털어놓아 보세요.', 'No worries yet. Be the first to share.', 'まだ心配はありません。最初に打ち明けてみましょう。')}
              </Txt>
            )}
            {top.map(([code, count], i) => (
              <Pressable
                key={code}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/country/[code]', params: { code } })}
                style={[styles.rank, i < top.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.sheetLine }]}
              >
                <Txt weight="bold" color={i === 0 ? colors.rankTop : colors.sheetMuted} style={{ width: 24 }}>
                  {i + 1}
                </Txt>
                <Txt weight="medium" color={colors.sheetText} style={{ flex: 1 }}>
                  {countryName(code)}
                </Txt>
                <Txt weight="bold" color={colors.sheetText}>
                  {count.toLocaleString('ko-KR')}
                </Txt>
              </Pressable>
            ))}
            {week.length > 0 && (
              <View style={{ gap: 10, marginBottom: 20 }}>
                <Txt weight="title" size={19} color={colors.sheetText}>
                  {tr('이번 주 세계가 가장 많이 털어놓은 걱정', "This week's most shared worries", '今週世界で一番多かった心配')}
                </Txt>
                {week.slice(0, 3).map((w, i) => {
                  const max = week[0].n;
                  return (
                    <Pressable
                      key={w.topic}
                      accessibilityRole="link"
                      accessibilityLabel={tr(`${i + 1}위 ${TOPICS.find((x) => x.id === w.topic)?.ko} ${w.n}개`, `No. ${i + 1} ${TOPICS.find((x) => x.id === w.topic)?.en}, ${w.n}`, `${i + 1}位 ${TOPICS.find((x) => x.id === w.topic)?.ja} ${w.n}件`)}
                      onPress={() => router.push({ pathname: '/topic/[id]', params: { id: w.topic } })}
                      style={{ gap: 6 }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Txt weight="medium" color={colors.sheetText}>
                          {TOPICS.find((x) => x.id === w.topic)?.[LANG]}
                        </Txt>
                        <Txt size={13} color={colors.sheetMuted}>
                          {w.n.toLocaleString()}{tr('개', '', '件')}
                        </Txt>
                      </View>
                      <View style={styles.barBg}>
                        <View style={[styles.bar, { width: `${Math.max(6, (w.n / max) * 100)}%`, opacity: i === 0 ? 1 : 0.55 }]} />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
            <Txt weight="title" size={19} color={colors.sheetText} style={{ marginTop: 12 }}>
              {tr('같은 걱정 모아 보기', 'Browse by worry', '同じ心配をまとめて見る')}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TOPICS.map((tp) => (
                <Pressable
                  key={tp.id}
                  accessibilityRole="link"
                  onPress={() => router.push({ pathname: '/topic/[id]', params: { id: tp.id } })}
                  style={styles.topic}
                >
                  <Txt weight="medium" size={13} color={colors.sheetText}>
                    {tp[LANG]}
                  </Txt>
                </Pressable>
              ))}
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push({ pathname: '/topic/[id]', params: { id: 'resolved' } })}
                style={[styles.topic, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}
              >
                <Icon name="sun" size={13} color={colors.accent} />
                <Txt weight="medium" size={13} color={colors.sheetText}>
                  {tr('해결된 이야기', 'Resolved stories', '解決したお話')}
                </Txt>
              </Pressable>
            </View>
          </Sheet>
        </ScrollView>
      </SafeAreaView>
      <TabBar current="world" />
    </View>
  );
}

const styles = themed(() => ({
  barBg: { height: 8, borderRadius: 999, backgroundColor: colors.sheetLine, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 999, backgroundColor: colors.accent },
  quiet: { alignItems: 'center', gap: 8, marginTop: 12, paddingVertical: 20, paddingHorizontal: 20, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 10 },
  row: { height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cards: { marginTop: 14, marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  card: { alignItems: 'center', gap: 2, paddingVertical: 8, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  hint: {
    marginTop: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  night: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.accentLine, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 },
  topic: { height: 36, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.sheetLine, backgroundColor: colors.sheetPick, justifyContent: 'center' },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46 },
}));
