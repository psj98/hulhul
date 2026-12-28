import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BubbleMap } from '../src/components/BubbleMap';
import { TabBar } from '../src/components/TabBar';
import { Icon, IconButton, Sheet, Txt } from '../src/components/ui';
import { CONTINENTS, countryName, sumByContinent, withCounts } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors } from '../src/theme';

// 세계 지도: 대륙별 버블. 버블이나 + 버튼을 누르면 대륙이 확대돼요.
export default function World() {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 480);
  const app = useApp();
  const { ready, refreshCounts } = app;
  // 화면에 돌아올 때마다 새 숫자를 받아요
  useFocusEffect(useCallback(() => { if (ready) refreshCounts().catch(() => {}); }, [ready, refreshCounts]));

  const entries = Object.entries(app.counts);
  const total = entries.reduce((s, [, n]) => s + n, 0);
  const top = entries.sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
          <View style={styles.header}>
            <View style={styles.row}>
              <Txt weight="logo" size={20} style={{ letterSpacing: 1.2 }} onLongPress={() => router.push('/admin')}>
                HULHUL
              </Txt>
              <IconButton label="메뉴" style={{ marginRight: -10 }}>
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
            {app.error && (
              <Txt size={13} color={colors.accent}>
                서버에 연결하지 못했어요: {app.error}
              </Txt>
            )}
          </View>

          <View style={{ marginTop: 56, alignSelf: 'center' }}>
            <BubbleMap
              map="world"
              width={w}
              baseScale={0.75}
              insideLabelMin={29}
              bubbles={withCounts(CONTINENTS, sumByContinent(app.counts))}
              labelSide={{ SA: 'left', AF: 'left', OC: 'left' }}
              onPressBubble={(b) => b.target && router.push({ pathname: '/region/[id]', params: { id: b.target } })}
            />
          </View>

          <View style={styles.hint}>
            <Icon name="search" size={14} color={colors.label} />
            <Txt size={12} color={colors.label}>
              대륙을 누르면 나라별로 보여요
            </Txt>
          </View>

          <Sheet style={{ marginTop: 24, paddingBottom: 16 }}>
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
          </Sheet>
        </ScrollView>
      </SafeAreaView>
      <TabBar current="world" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 10 },
  row: { height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hint: {
    marginTop: 40,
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
  rank: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46 },
});
