import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BubbleMap } from '../../src/components/BubbleMap';
import { Button, Enter, Icon, IconButton, Sheet, Txt } from '../../src/components/ui';
import { api, FeedPost } from '../../src/api';
import { RegionId, REGIONS, regionBubbles, sumByContinent } from '../../src/data/mock';
import { useApp } from '../../src/state';
import { colors } from '../../src/theme';

// 대륙 확대: 나라별 버블. 버블을 누르면 아래 카드가 그 나라로 바뀌어요.
export default function Region() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rid: RegionId = id && id in REGIONS ? (id as RegionId) : 'asia';
  const region = REGIONS[rid];
  const { width } = useWindowDimensions();
  const w = Math.min(width, 480);
  const app = useApp();
  const counted = regionBubbles(rid, app.counts);
  // 처음엔 정해 둔 나라, 없으면 걱정이 가장 많은 나라를 골라 둬요
  const first = region.focus ?? [...counted].sort((a, b) => b.count - a.count)[0]?.id;
  const [picked, setSelected] = useState<string | undefined>();
  const selected = picked ?? first;

  const bubbles = counted.map((b) => ({ ...b, hot: b.id === selected }));
  const cur = counted.find((b) => b.id === selected);
  const total = sumByContinent(app.counts)[region.continent] ?? 0;

  // 고른 나라에서 공감이 가장 많은 글 하나를 미리 보여 줘요
  // undefined: 불러오는 중, null: 글 없음
  const [sample, setSample] = useState<FeedPost | null | undefined>(undefined);
  useEffect(() => {
    if (!app.ready || !selected) return;
    let live = true;
    setSample(undefined);
    api
      .countryPosts(selected)
      .then((ps) => live && setSample([...ps].sort((a, b) => b.likes - a.likes)[0] ?? null))
      .catch(() => live && setSample(null));
    return () => {
      live = false;
    };
  }, [selected, app.ready]);

  return (
    <View style={styles.root}>
      <View style={{ position: 'absolute', top: 0, alignSelf: 'center' }}>
        <Enter from="zoom">
          <BubbleMap map={rid} width={w} bubbles={bubbles} onPressBubble={(b) => setSelected(b.id)} />
        </Enter>
      </View>

      <SafeAreaView edges={['top']} style={styles.topBar} pointerEvents="box-none">
        <IconButton label="세계 지도로" onPress={() => router.back()} style={styles.pillBtn}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name="back" size={20} />
            <Txt weight="medium" size={14}>
              세계
            </Txt>
          </View>
        </IconButton>
        <View style={styles.titlePill}>
          <Txt weight="title" size={17}>
            {region.title}
          </Txt>
          <Txt weight="bold" color={colors.accent}>
            {total.toLocaleString('ko-KR')}
          </Txt>
        </View>
        <IconButton label="축소해서 세계 보기" onPress={() => router.back()} style={styles.square}>
          <Txt size={22}>−</Txt>
        </IconButton>
      </SafeAreaView>

      <View style={{ flex: 1 }} pointerEvents="none" />
      <Enter from="up">
      <Sheet>
        {!cur ? (
          <>
            <Txt size={14} color={colors.sheetText} style={{ lineHeight: 22 }}>
              아직 {region.title}에서 올라온 걱정이 없어요.
            </Txt>
            <Button label="나도 털어놓기" variant="dark" onPress={() => router.push('/write')} />
          </>
        ) : (
          <>
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.darkBadge}>
              <Txt weight="bold" size={11} color={colors.accent}>
                {cur.id}
              </Txt>
            </View>
            <Txt weight="title" size={22} color={colors.sheetText}>
              {cur.name}
            </Txt>
          </View>
          <Txt size={14} color={colors.sheetMuted}>
            걱정{' '}
            <Txt weight="bold" size={14} color={colors.sheetText}>
              {cur.count.toLocaleString('ko-KR')}
            </Txt>
            개
          </Txt>
        </View>
        <View style={styles.quote}>
          <Txt size={14} color={colors.sheetText} numberOfLines={3} style={{ lineHeight: 22 }}>
            {sample === undefined ? '불러오는 중…' : sample ? `“${sample.body}”` : '아직 미리 볼 글이 없어요.'}
          </Txt>
          {sample && (
            <Txt size={12} color={colors.sheetMuted}>
              {sample.likes > 0 ? `공감 ${sample.likes}` : '아직 공감이 없어요'}
            </Txt>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            label="걱정 보기"
            variant="outlineDark"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/country/[code]', params: { code: cur.id } })}
          />
          <Button label="나도 털어놓기" variant="dark" style={{ flex: 1.3 }} onPress={() => router.push('/write')} />
        </View>
          </>
        )}
      </Sheet>
      </Enter>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
  pillBtn: { width: 'auto', minWidth: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  titlePill: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  square: { borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  darkBadge: { width: 34, height: 24, borderRadius: 6, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  quote: { backgroundColor: colors.sheetQuote, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
});

