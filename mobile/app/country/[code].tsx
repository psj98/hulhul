import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Button, Chip, CodeBadge, Enter, Icon, IconButton, Txt } from '../../src/components/ui';
import { api, PAGE, FeedPost, Reaction } from '../../src/api';
import { MapShape } from '../../src/components/BubbleMap';
import { applyReaction, PostCard } from '../../src/components/PostCard';
import { countryName, Lang, placeCountry, TOPICS } from '../../src/data/mock';
import { FEED_T, LOCALE } from '../../src/feedText';
import { Offline } from '../../src/components/Mongle';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';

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

// 나라별 걱정 + 공감. ?lang=en 이면 그 언어 화면으로 보여요.
export default function Country() {
  const { code = 'KR', lang: langParam } = useLocalSearchParams<{ code: string; lang?: string }>();
  const app = useApp();
  const lang: Lang = langParam === 'en' || langParam === 'ko' || langParam === 'ja' ? langParam : app.lang;
  const t = FEED_T[lang];
  const [tab, setTab] = useState(0);
  const [topic, setTopic] = useState<string | null>(null);

  const [all, setAll] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'fail'>('loading');
  const [tick, setTick] = useState(0); // 다시 시도
  const [more, setMore] = useState(false); // 30개가 꽉 차게 왔으면 더 있을 수 있어요
  const [moreBusy, setMoreBusy] = useState(false);
  // 신고하고 돌아오거나 글을 올리고 왔을 때도 새로 받아요
  useFocusEffect(
    useCallback(() => {
      if (!app.ready) return;
      let live = true;
      api
        .countryPosts(code)
        .then((ps) => live && (setAll(ps), setMore(ps.length === PAGE), setStatus('ok')))
        .catch(() => live && setStatus('fail'));
      return () => {
        live = false;
      };
    }, [code, app.ready, tick]),
  );

  const loadMore = () => {
    const last = all[all.length - 1];
    if (!last || moreBusy) return;
    setMoreBusy(true);
    api.countryPosts(code, last.created_at)
      .then((ps) => {
        setAll((old) => [...old, ...ps.filter((p) => !old.some((o) => o.id === p.id))]);
        setMore(ps.length === PAGE);
      })
      .catch(() => Alert.alert(t.fail))
      .finally(() => setMoreBusy(false));
  };

  const react = (p: FeedPost, k: Reaction) => {
    setAll((ps) => ps.map((x) => (x.id === p.id ? applyReaction(x, k) : x))); // 먼저 화면에 반영하고, 실패하면 되돌려요
    api.react(p.id, k).catch(() => {
      setAll((ps) => ps.map((x) => (x.id === p.id ? p : x)));
      Alert.alert(t.fail);
    });
  };

  const name = countryName(code, lang);
  const total = app.counts[code] ?? all.length;
  const byTopic = all.reduce<Record<string, number>>((m, p) => ((m[p.topic] = (m[p.topic] ?? 0) + 1), m), {});
  const most = Object.entries(byTopic).sort((a, b) => b[1] - a[1])[0]?.[0];
  let posts = topic ? all.filter((p) => p.topic === topic) : all;
  posts = tab === 1 ? posts : [...posts].sort((a, b) => b.likes - a.likes); // 서버가 최신순으로 줘요
  const fmt = (n: number) => n.toLocaleString(LOCALE[lang]);
  const topicName = (id: string) => TOPICS.find((x) => x.id === id)![lang];

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <Enter from="land">
          <HeaderMap code={code} />
        </Enter>
        <View style={styles.head}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CodeBadge code={code} strong />
            <Txt weight="title" size={28} accessibilityRole="header" style={{ flexShrink: 1 }}>
              {name}
            </Txt>
          </View>
          <Txt size={14} color={colors.muted}>
            <Txt weight="bold" size={14} color={colors.accent}>
              {t.count(fmt(total))}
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
          {status === 'loading' && (
            <Txt size={14} color={colors.muted}>
              {t.loading}
            </Txt>
          )}
          {status === 'fail' && <Offline text={t.fail} retryLabel={t.retry} onRetry={() => (setStatus('loading'), setTick((n) => n + 1))} />}
          {status === 'ok' && posts.length === 0 && (
            <View style={styles.empty}>
              <Icon name="moon" size={28} color={colors.accent} />
              <Txt size={15} color={colors.textSoft} style={{ lineHeight: 24, textAlign: 'center' }}>
                {t.empty}
              </Txt>
            </View>
          )}
          {posts.map((p) => (
            <PostCard key={p.id} p={p} lang={lang} onReact={(k) => react(p, k)} />
          ))}
          {status === 'ok' && more && <Button label={moreBusy ? t.loading : t.more} variant="outline" onPress={loadMore} style={{ height: 48 }} />}
        </View>
      </ScrollView>

      <SafeAreaView edges={['top']} style={styles.back} pointerEvents="box-none">
        <IconButton label={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={styles.backBtn}>
          <Icon name="back" />
        </IconButton>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <Button label={status === 'ok' && all.length === 0 ? t.first : t.share} onPress={() => router.push('/write')} icon={<Icon name="plus" size={20} color={colors.bg} />} style={{ height: 56 }} />
      </SafeAreaView>
    </View>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, marginTop: -40, paddingBottom: 14, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 32, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  back: { position: 'absolute', left: 12, top: 12 },
  backBtn: { borderRadius: 14, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.line },
}));
