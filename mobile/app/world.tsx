import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { BlobMap } from '../src/components/BlobMap';
import { Mongle, Offline } from '../src/components/Mongle';
import { TabBar } from '../src/components/TabBar';
import { Button, Icon, IconButton, Sheet, Txt } from '../src/components/ui';
import { CONTINENTS, countryName, sumByContinent, Topic, TOPICS, withCounts } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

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
  const hour = new Date().getHours();
  const night = hour >= 23 || hour < 5; // 밤 11시~새벽 5시

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.header}>
            <View style={styles.row}>
              <Txt weight="logo" size={20} style={{ letterSpacing: 1.2 }} onLongPress={() => api.isAdmin().then((ok) => ok && router.push('/admin'), () => {})}>
                HULHUL
              </Txt>
              <IconButton label="설정" onPress={() => router.push('/settings')} style={{ marginRight: -10 }}>
                <Icon name="menu" />
              </IconButton>
            </View>
            <Txt weight="title" size={25} accessibilityRole="header">
              세계가 털어놓은 걱정
            </Txt>
            <Txt size={14} color={colors.muted}>
              <Txt weight="bold" size={14} color={colors.accent}>
                {total.toLocaleString('ko-KR')}
              </Txt>
              개 ·{' '}
              <Txt weight="bold" size={14}>
                {entries.length}
              </Txt>
              개 나라에서
            </Txt>
            {night && (
              <Pressable accessibilityRole="button" onPress={() => router.push('/breathe')} style={styles.night}>
                <Icon name="moon" size={22} color={colors.accent} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" size={14}>
                    잠이 안 오나요?
                  </Txt>
                  <Txt size={13} color={colors.muted}>
                    1분만 같이 천천히 숨 쉬어요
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
                  아직 세계가 조용해요
                </Txt>
                <Txt size={14} color={colors.muted} style={{ textAlign: 'center', lineHeight: 21 }}>
                  마음에 걸리는 게 있다면{'\n'}첫 번째로 털어놓아 보세요
                </Txt>
                <Button label="털어놓기" onPress={() => router.push('/write')} style={{ height: 44, alignSelf: 'stretch' }} />
              </View>
            )}
            {app.error && <Offline text={'서버에 연결하지 못했어요.\n인터넷 연결을 확인해 주세요.'} onRetry={app.retry} />}
          </View>

          <View style={{ marginTop: 16, alignSelf: 'center', zIndex: 10 }}>
            <BlobMap
              width={Math.min(w - 32, 380)}
              bubbles={withCounts(CONTINENTS, sumByContinent(app.counts))}
              onOpen={(b) => b.target && router.push({ pathname: '/region/[id]', params: { id: b.target } })}
            />
          </View>

          <View style={styles.hint}>
            <Icon name="search" size={14} color={colors.label} />
            <Txt size={12} color={colors.label}>
              대륙을 누르면 들어가 볼 수 있어요
            </Txt>
          </View>

          <Sheet style={{ marginTop: 24, paddingBottom: 120, flexGrow: 1 }}>
            <Txt weight="title" size={19} color={colors.sheetText}>
              걱정이 많은 나라
            </Txt>
            {top.length === 0 && (
              <Txt size={14} color={colors.sheetMuted}>
                아직 올라온 걱정이 없어요. 처음으로 털어놓아 보세요.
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
                  이번 주 세계가 가장 많이 털어놓은 걱정
                </Txt>
                {week.slice(0, 3).map((w, i) => {
                  const max = week[0].n;
                  return (
                    <Pressable
                      key={w.topic}
                      accessibilityRole="link"
                      accessibilityLabel={`${i + 1}위 ${TOPICS.find((x) => x.id === w.topic)?.ko} ${w.n}개`}
                      onPress={() => router.push({ pathname: '/topic/[id]', params: { id: w.topic } })}
                      style={{ gap: 6 }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Txt weight="medium" color={colors.sheetText}>
                          {TOPICS.find((x) => x.id === w.topic)?.ko}
                        </Txt>
                        <Txt size={13} color={colors.sheetMuted}>
                          {w.n.toLocaleString('ko-KR')}개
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
              같은 걱정 모아 보기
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
                    {tp.ko}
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
                  해결된 이야기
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
