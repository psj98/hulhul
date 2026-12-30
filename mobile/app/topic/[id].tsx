import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, PAGE, FeedPost, Reaction } from '../../src/api';
import { applyReaction, PostCard } from '../../src/components/PostCard';
import { Button, Chip, Icon, IconButton, Txt, Skeleton } from '../../src/components/ui';
import { Topic, TOPICS } from '../../src/data/mock';
import { FEED_T } from '../../src/feedText';
import { Mongle, Offline } from '../../src/components/Mongle';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';

// 같은 주제의 걱정을 나라 상관없이 모아 봐요: "세계 어딘가 나와 같은 사람"
export default function TopicFeed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = (TOPICS.find((x) => x.id === id) ?? TOPICS[0]).id as Topic;
  // id 가 'resolved' 면 주제 대신 "해결된 이야기"를 모아 봐요
  const resolved = id === 'resolved';
  const fetchPage = (before: string | null = null) => (resolved ? api.resolvedPosts(before) : api.topicPosts(topic, before));
  const app = useApp();
  const lang = app.lang;
  const t = FEED_T[lang];
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'fail'>('loading');
  const [tick, setTick] = useState(0); // 다시 시도
  const [more, setMore] = useState(false); // 30개가 꽉 차게 왔으면 더 있을 수 있어요
  const [moreBusy, setMoreBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!app.ready) return;
      let live = true;
      setStatus('loading');
      fetchPage()
        .then((ps) => live && (setPosts(ps), setMore(ps.length === PAGE), setStatus('ok')))
        .catch(() => live && setStatus('fail'));
      return () => {
        live = false;
      };
    }, [topic, resolved, app.ready, tick]),
  );

  const loadMore = () => {
    const last = posts[posts.length - 1];
    if (!last || moreBusy) return;
    setMoreBusy(true);
    fetchPage(last.created_at)
      .then((ps) => {
        setPosts((old) => [...old, ...ps.filter((p) => !old.some((o) => o.id === p.id))]);
        setMore(ps.length === PAGE);
      })
      .catch(() => Alert.alert(t.fail))
      .finally(() => setMoreBusy(false));
  };

  const react = (p: FeedPost, k: Reaction) => {
    setPosts((ps) => ps.map((x) => (x.id === p.id ? applyReaction(x, k) : x)));
    api.react(p.id, k).catch(() => {
      setPosts((ps) => ps.map((x) => (x.id === p.id ? p : x)));
      Alert.alert(t.fail);
    });
  };
  const name = TOPICS.find((x) => x.id === topic)![lang];
  // 주제를 바꾸면 같은 화면이 재사용돼 스크롤 위치가 남아서, 맨 위로 올려요
  const scroll = useRef<{ scrollTo: (o: { y: number; animated: boolean }) => void }>(null);
  useEffect(() => scroll.current?.scrollTo({ y: 0, animated: false }), [id]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView ref={scroll as never} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
        <IconButton label={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={26} accessibilityRole="header">
          {resolved ? t.resolved : t.topicTitle(name)}
        </Txt>
        <Txt size={14} color={colors.muted}>
          {resolved ? t.resolvedSub : t.topicSub}
        </Txt>
        <View style={styles.chips}>
          {TOPICS.map((tp) => (
            <Chip key={tp.id} label={tp[lang]} on={!resolved && tp.id === topic} onPress={() => router.setParams({ id: tp.id })} />
          ))}
          <Chip label={t.resolved} on={resolved} onPress={() => router.setParams({ id: 'resolved' })} />
        </View>
        {status === 'loading' && <Skeleton />}
        {status === 'fail' && <Offline text={t.fail} retryLabel={t.retry} onRetry={() => (setStatus('loading'), setTick((n) => n + 1))} />}
        {status === 'ok' && posts.length === 0 && (
          <View style={{ alignItems: 'center', gap: 12, paddingVertical: 32 }}>
            <Mongle mood="sleepy" size={56} />
            <Txt size={15} color={colors.textSoft} style={{ lineHeight: 24, textAlign: 'center' }}>
              {resolved ? t.resolvedEmpty : t.empty}
            </Txt>
          </View>
        )}
        {posts.map((p) => (
          <PostCard key={p.id} p={p} lang={lang} showCountry onReact={(k) => react(p, k)} />
        ))}
        {status === 'ok' && more && <Button label={moreBusy ? t.loading : t.more} variant="outline" onPress={loadMore} style={{ height: 48 }} />}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <Button
          label={t.share}
          onPress={() => {
            app.setDraft({ ...app.draft, topic, editId: undefined });
            router.push('/write');
          }}
          icon={<Icon name="plus" size={20} color={colors.bg} />}
          style={{ height: 56 }}
        />
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.line },
}));
