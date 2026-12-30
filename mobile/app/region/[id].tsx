import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from '../../src/components/Backdrop';
import { BlobMap } from '../../src/components/BlobMap';
import { Mongle } from '../../src/components/Mongle';
import { Button, Chip, Enter, Icon, IconButton, Sheet, Txt } from '../../src/components/ui';
import { api, FeedPost } from '../../src/api';
import { RegionId, REGIONS, regionCount, regionCountries } from '../../src/data/mock';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';
import { tr } from '../../src/i18n';

// 대륙 안: 글이 많은 나라 8곳을 몽글 덩어리로, 나머지는 아래 목록으로. 덩어리를 누르면 아래 카드가 그 나라로 바뀌어요.
export default function Region() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rid: RegionId = id && id in REGIONS ? (id as RegionId) : 'asia';
  const region = REGIONS[rid];
  const { width } = useWindowDimensions();
  const w = Math.min(width, 480);
  const app = useApp();
  const counted = regionCountries(rid, app.counts);
  const shown = counted.slice(0, 8);
  const [picked, setSelected] = useState<string | undefined>();
  const selected = picked ?? counted[0]?.id;
  const cur = counted.find((b) => b.id === selected);
  const total = regionCount(rid, app.counts);
  const openCountry = (code: string) => router.push({ pathname: '/country/[code]', params: { code } });
  const back = region.parent ? REGIONS[region.parent].title : tr('세계', 'World', '世界');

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
      <Backdrop />
      <SafeAreaView edges={['top']} style={styles.topBar} pointerEvents="box-none">
        <IconButton label={tr(`${back}로 돌아가기`, `Back to ${back}`, `${back}に戻る`)} onPress={() => router.back()} style={styles.pillBtn}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name="back" size={20} />
            <Txt weight="medium" size={14}>
              {back}
            </Txt>
          </View>
        </IconButton>
        <View style={styles.titlePill}>
          <Txt weight="title" size={17} accessibilityRole="header">
            {region.title}
          </Txt>
          <Txt weight="bold" color={colors.accent}>
            {total.toLocaleString('ko-KR')}
          </Txt>
        </View>
        <IconButton label={tr('축소해서 보기', 'Zoom out', '縮小して見る')} onPress={() => router.back()} style={styles.square}>
          <Txt size={22}>−</Txt>
        </IconButton>
      </SafeAreaView>

      <Enter from="land">
        <View style={{ alignSelf: 'center', marginTop: 12 }}>
          {shown.length ? (
            <BlobMap small width={Math.min(w - 32, 380)} bubbles={shown} selected={selected} onOpen={(b) => setSelected(b.id)} />
          ) : (
            <View style={{ alignItems: 'center', gap: 10, paddingTop: 140 }}>
              <Mongle mood="sleepy" size={64} />
              <Txt size={14} color={colors.muted}>
                {tr('아직 조용해요', 'All quiet here', 'まだ静かです')}
              </Txt>
            </View>
          )}
        </View>
      </Enter>
      <View style={{ flex: 1 }} pointerEvents="none" />
      <Enter from="up">
      <Sheet>
        {!cur ? (
          <>
            <Txt size={14} color={colors.sheetText} style={{ lineHeight: 22 }}>
              {tr(`아직 ${region.title}에서 올라온 걱정이 없어요.`, `No worries from ${region.title} yet.`, `${region.title}からの心配はまだありません。`)}
            </Txt>
            <Button label={tr('나도 털어놓기', 'Share mine too', '私も打ち明ける')} variant="dark" onPress={() => router.push('/write')} />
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
            {tr('걱정 ', '', '心配')}
            <Txt weight="bold" size={14} color={colors.sheetText}>
              {cur.count.toLocaleString()}
            </Txt>
            {tr('개', ' worries', '件')}
          </Txt>
        </View>
        <View style={styles.quote}>
          <Txt size={14} color={colors.sheetText} numberOfLines={3} style={{ lineHeight: 22 }}>
            {sample === undefined ? tr('불러오는 중…', 'Loading…', '読み込み中…') : sample ? `“${sample.body}”` : tr('아직 미리 볼 글이 없어요.', 'Nothing to preview yet.', 'まだプレビューできる投稿がありません。')}
          </Txt>
          {sample && (
            <Txt size={12} color={colors.sheetMuted}>
              {sample.likes > 0 ? tr(`공감 ${sample.likes}`, `${sample.likes} reactions`, `共感 ${sample.likes}`) : tr('아직 공감이 없어요', 'No reactions yet', 'まだリアクションはありません')}
            </Txt>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            label={tr('걱정 보기', 'See worries', '心配を見る')}
            variant="outlineDark"
            style={{ flex: 1 }}
            onPress={() => openCountry(cur.id)}
          />
          <Button label={tr('나도 털어놓기', 'Share mine too', '私も打ち明ける')} variant="dark" style={{ flex: 1.3 }} onPress={() => router.push('/write')} />
        </View>
        {counted.length > 8 && (
          <>
            <Txt size={13} color={colors.sheetMuted}>
              {tr('그 밖의 나라', 'Other countries', 'その他の国')}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {counted.slice(8).map((b) => (
                <Chip key={b.id} label={`${b.name} ${b.count}`} on={b.id === selected} onPress={() => setSelected(b.id)} />
              ))}
            </View>
          </>
        )}
          </>
        )}
      </Sheet>
      </Enter>
    </View>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
  pillBtn: { width: 'auto', minWidth: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  titlePill: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  square: { borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  darkBadge: { width: 34, height: 24, borderRadius: 6, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  quote: { backgroundColor: colors.sheetQuote, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
}));

