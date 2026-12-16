import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BubbleMap } from '../../src/components/BubbleMap';
import { Button, Icon, IconButton, Sheet, Txt } from '../../src/components/ui';
import { POSTS, REGIONS } from '../../src/data/mock';
import { colors } from '../../src/theme';

// 대륙 확대: 나라별 버블. 버블을 누르면 아래 카드가 그 나라로 바뀌어요.
export default function Region() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const region = REGIONS[id === 'europe' ? 'europe' : 'asia'];
  const { width } = useWindowDimensions();
  const w = Math.min(width, 480);
  const [selected, setSelected] = useState(region.focus);

  const bubbles = region.bubbles.map((b) => ({ ...b, hot: b.id === selected }));
  const cur = region.bubbles.find((b) => b.id === selected)!;
  const sample = POSTS[selected]?.[0];

  return (
    <View style={styles.root}>
      <View style={{ position: 'absolute', top: 0, alignSelf: 'center' }}>
        <BubbleMap map={region.map} width={w} bubbles={bubbles} onPressBubble={(b) => setSelected(b.id)} />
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
            {region.total.toLocaleString('ko-KR')}
          </Txt>
        </View>
        <IconButton label="축소해서 세계 보기" onPress={() => router.back()} style={styles.square}>
          <Txt size={22}>−</Txt>
        </IconButton>
      </SafeAreaView>

      <View style={{ flex: 1 }} pointerEvents="none" />
      <Sheet>
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.darkBadge}>
              <Txt weight="bold" size={11} color={colors.accent}>
                {selected}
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
          <Txt size={14} color={colors.sheetText} style={{ lineHeight: 22 }}>
            {sample ? `“${sample.ko}”` : '아직 미리 볼 글이 없어요.'}
          </Txt>
          {sample && (
            <Txt size={12} color={colors.sheetMuted}>
              공감 {sample.count}
              {sample.translatedFrom === 'en' ? ' · 영어에서 자동 번역됨' : ''}
            </Txt>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            label="걱정 보기"
            variant="outlineDark"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/country/[code]', params: { code: selected } })}
          />
          <Button label="나도 털어놓기" variant="dark" style={{ flex: 1.3 }} onPress={() => router.push('/write')} />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
  pillBtn: { width: 'auto', minWidth: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 14, backgroundColor: 'rgba(14,16,36,0.9)', borderWidth: 1, borderColor: colors.border },
  titlePill: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 14, backgroundColor: 'rgba(14,16,36,0.9)', borderWidth: 1, borderColor: colors.border },
  square: { borderRadius: 14, backgroundColor: 'rgba(14,16,36,0.9)', borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  darkBadge: { width: 34, height: 24, borderRadius: 6, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  quote: { backgroundColor: colors.sheetQuote, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
});

