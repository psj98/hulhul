import { useCallback, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Button, Chip, CodeBadge, Enter, Icon, IconButton, Txt } from '../../src/components/ui';
import { api, FeedPost, minutesAgo } from '../../src/api';
import { MapShape } from '../../src/components/BubbleMap';
import { countryName, placeCountry, TOPICS } from '../../src/data/mock';
import { useApp } from '../../src/state';
import { colors } from '../../src/theme';

const T = {
  ko: {
    today: (n: string) => `${n}개의 걱정`,
    empty: '아직 이 나라에 올라온 걱정이 없어요.',
    fail: '글을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.',
    most: '가장 많은 건',
    anon: '익명',
    metoo: '나도 그래요',
    share: '나도 털어놓기',
    tabs: ['공감 많은 순', '최신'],
    ago: (m: number) => (m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`),
    report: '신고·숨기기',
    translate: '번역 보기',
  },
  en: {
    today: (n: string) => `${n} worries`,
    empty: 'No worries shared from here yet.',
    fail: 'Could not load posts. Please try again soon.',
    most: 'Most about',
    anon: 'Anonymous',
    metoo: 'Me too',
    share: "Share what's on my mind",
    tabs: ['Most felt', 'Latest'],
    ago: (m: number) => (m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} d ago`),
    report: 'Report or hide',
    translate: 'See translation',
  },
};

// shortcut: 앱 안 번역이 아니라 Google 번역 페이지를 열어요 (글이 Google로 가요). 번역 API 키를 받으면 서버 함수로 바꿔요.
const translateUrl = (text: string, to: string) =>
  `https://translate.google.com/?sl=auto&tl=${to}&text=${encodeURIComponent(text)}&op=translate`;

function HeaderMap({ code }: { code: string }) {
  const b = placeCountry(code);
  if (!b) return <View style={{ height: 120 }} />;
  // 그 나라를 가운데보다 조금 오른쪽에 두고 2배로 확대해 보여 줘요
  const vb = `${b.x - 120} ${b.y - 65} 195 100`;
  return (
    <View style={{ height: 200 }}>
      <Svg width="100%" height={200} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <MapShape map={b.region} fill={colors.mapWarm} stroke={0.6} />
        <Circle cx={b.x} cy={b.y} r={6} fill={colors.accent} fillOpacity={0.4} />
        <Circle cx={b.x} cy={b.y} r={3.2} fill={colors.text} stroke={colors.bg} strokeWidth={1.4} />
      </Svg>
      <Svg width="100%" height={200} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.35" stopColor={colors.bg} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.bg} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#fade)" />
      </Svg>
    </View>
  );
}

// 나라별 걱정 + 공감. ?lang=en 이면 영어 화면(해외 사용자)으로 보여요.
export default function Country() {
  const { code = 'KR', lang: langParam } = useLocalSearchParams<{ code: string; lang?: string }>();
  const app = useApp();
  const lang = (langParam === 'en' || langParam === 'ko' ? langParam : app.lang) as 'ko' | 'en';
  const t = T[lang];
  const [tab, setTab] = useState(0);
  const [topic, setTopic] = useState<string | null>(null);

  const [all, setAll] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'fail'>('loading');
  // 신고하고 돌아오거나 글을 올리고 왔을 때도 새로 받아요
  useFocusEffect(
    useCallback(() => {
      if (!app.ready) return;
      let live = true;
      api
        .countryPosts(code)
        .then((ps) => live && (setAll(ps), setStatus('ok')))
        .catch(() => live && setStatus('fail'));
      return () => {
        live = false;
      };
    }, [code, app.ready]),
  );

  const like = (p: FeedPost) => {
    const flip = (x: FeedPost) => (x.id === p.id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x);
    setAll((ps) => ps.map(flip)); // 먼저 화면에 반영하고, 실패하면 되돌려요
    api.toggleLike(p.id).catch(() => {
      setAll((ps) => ps.map(flip));
      Alert.alert(t.fail);
    });
  };

  const name = countryName(code, lang);
  const total = app.counts[code] ?? all.length;
  const byTopic = all.reduce<Record<string, number>>((m, p) => ((m[p.topic] = (m[p.topic] ?? 0) + 1), m), {});
  const most = Object.entries(byTopic).sort((a, b) => b[1] - a[1])[0]?.[0];
  let posts = topic ? all.filter((p) => p.topic === topic) : all;
  posts = tab === 1 ? posts : [...posts].sort((a, b) => b.likes - a.likes); // 서버가 최신순으로 줘요
  const fmt = (n: number) => n.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US');
  const topicName = (id: string) => TOPICS.find((x) => x.id === id)![lang];

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} stickyHeaderIndices={[]}>
        <Enter from="zoom">
          <HeaderMap code={code} />
        </Enter>
        <View style={styles.head}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CodeBadge code={code} strong />
            <Txt weight="title" size={28} accessibilityRole="header">
              {name}
            </Txt>
          </View>
          <Txt size={14} color={colors.muted}>
            <Txt weight="bold" size={14} color={colors.accent}>
              {t.today(fmt(total))}
            </Txt>
            {most && (
              <>
                {' · '}
                {t.most}{' '}
                <Txt weight="bold" size={14}>
                  {topicName(most)}
                </Txt>
              </>
            )}
          </Txt>
          <View style={styles.chips}>
            {t.tabs.map((label, i) => (
              <Chip key={label} label={label} on={tab === i && !topic} onPress={() => { setTab(i); setTopic(null); }} />
            ))}
            {TOPICS.slice(0, 3).map((tp) => (
              <Chip key={tp.id} label={tp[lang]} on={topic === tp.id} onPress={() => setTopic(topic === tp.id ? null : tp.id)} />
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          {status !== 'ok' && (
            <Txt size={14} color={colors.muted}>
              {status === 'fail' ? t.fail : ' '}
            </Txt>
          )}
          {status === 'ok' && posts.length === 0 && (
            <Txt size={14} color={colors.muted}>
              {t.empty}
            </Txt>
          )}
          {posts.map((p) => {
            const on = p.liked;
            return (
              <View key={p.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.topicTag}>
                    <Txt weight="medium" size={12} color={colors.textSoft}>
                      {topicName(p.topic)}
                    </Txt>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Txt size={12} color={colors.muted}>
                      {t.anon} · {t.ago(minutesAgo(p.created_at))}
                    </Txt>
                    <IconButton
                      label={t.report}
                      onPress={() => router.push({ pathname: '/report', params: { id: p.id } })}
                      style={{ width: 36, height: 32, marginRight: -10 }}
                    >
                      <Icon name="more" size={18} color={colors.muted} />
                    </IconButton>
                  </View>
                </View>
                <Txt size={15} style={{ lineHeight: 25 }}>
                  {p.body}
                </Txt>
                {p.lang !== lang && (
                  <Txt
                    size={13}
                    color={colors.muted}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(translateUrl(p.body, lang))}
                    style={{ textDecorationLine: 'underline', marginTop: -4 }}
                  >
                    {t.translate}
                  </Txt>
                )}
                <Button
                  label={`${t.metoo} · ${fmt(p.likes)}`}
                  variant={on ? 'accent' : 'outline'}
                  onPress={() => like(p)}
                  icon={<Icon name={on ? 'heartFill' : 'heart'} size={18} color={on ? colors.bg : colors.textSoft} />}
                  style={{ alignSelf: 'flex-start', height: 40, borderRadius: 999 }}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SafeAreaView edges={['top']} style={styles.back} pointerEvents="box-none">
        <IconButton label={lang === 'en' ? 'Back to map' : '지도로 돌아가기'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={styles.backBtn}>
          <Icon name="back" />
        </IconButton>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <Button label={t.share} onPress={() => router.push('/write')} icon={<Icon name="plus" size={20} color={colors.bg} />} style={{ height: 56 }} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, marginTop: -40, paddingBottom: 14, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topicTag: { backgroundColor: colors.land, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  back: { position: 'absolute', left: 12, top: 12 },
  backBtn: { borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.line },
});
