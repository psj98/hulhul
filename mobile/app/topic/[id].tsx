import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, FeedPost, Reaction } from '../../src/api';
import { applyReaction, PostCard } from '../../src/components/PostCard';
import { Button, Chip, Icon, IconButton, Txt } from '../../src/components/ui';
import { Topic, TOPICS } from '../../src/data/mock';
import { FEED_T } from '../../src/feedText';
import { Offline } from '../../src/components/Mongle';
import { useApp } from '../../src/state';
import { colors, themed } from '../../src/theme';

// 같은 주제의 걱정을 나라 상관없이 모아 봐요: "세계 어딘가 나와 같은 사람"
export default function TopicFeed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = (TOPICS.find((x) => x.id === id) ?? TOPICS[0]).id as Topic;
  const app = useApp();
  const lang = app.lang;
  const t = FEED_T[lang];
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'fail'>('loading');
  const [tick, setTick] = useState(0); // 다시 시도

  useFocusEffect(
    useCallback(() => {
      if (!app.ready) return;
      let live = true;
      setStatus('loading');
      api
        .topicPosts(topic)
        .then((ps) => live && (setPosts(ps), setStatus('ok')))
        .catch(() => live && setStatus('fail'));
      return () => {
        live = false;
      };
    }, [topic, app.ready, tick]),
  );

  const react = (p: FeedPost, k: Reaction) => {
    setPosts((ps) => ps.map((x) => (x.id === p.id ? applyReaction(x, k) : x)));
    api.react(p.id, k).catch(() => {
      setPosts((ps) => ps.map((x) => (x.id === p.id ? p : x)));
      Alert.alert(t.fail);
    });
  };
  const name = TOPICS.find((x) => x.id === topic)![lang];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
        <IconButton label={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={26} accessibilityRole="header">
          {t.topicTitle(name)}
        </Txt>
        <Txt size={14} color={colors.muted}>
          {t.topicSub}
        </Txt>
        <View style={styles.chips}>
          {TOPICS.map((tp) => (
            <Chip key={tp.id} label={tp[lang]} on={tp.id === topic} onPress={() => router.setParams({ id: tp.id })} />
          ))}
        </View>
        {status === 'loading' && (
          <Txt size={14} color={colors.muted}>
            {t.loading}
          </Txt>
        )}
        {status === 'fail' && <Offline text={t.fail} retryLabel={t.retry} onRetry={() => (setStatus('loading'), setTick((n) => n + 1))} />}
        {status === 'ok' && posts.length === 0 && (
          <Txt size={15} color={colors.textSoft} style={{ lineHeight: 24, textAlign: 'center', paddingVertical: 32 }}>
            {t.empty}
          </Txt>
        )}
        {posts.map((p) => (
          <PostCard key={p.id} p={p} lang={lang} showCountry onReact={(k) => react(p, k)} />
        ))}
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
