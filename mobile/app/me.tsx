import { useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TabBar } from '../src/components/TabBar';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { TOPICS } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors } from '../src/theme';

// 내가 털어놓은 걱정 (나만 볼 수 있어요)
export default function Me() {
  const app = useApp();
  const { ready, refreshMine } = app;
  useFocusEffect(useCallback(() => { if (ready) refreshMine().catch(() => {}); }, [ready, refreshMine]));
  const total = app.myPosts.reduce((s, p) => s + p.likes, 0);
  const day = (iso: string) => {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? '오늘' : `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }}>
          <View style={{ height: 52, justifyContent: 'center' }}>
            <Txt weight="title" size={24} accessibilityRole="header">
              내가 털어놓은 걱정
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={styles.stat}>
              <Txt size={12} color={colors.muted}>
                털어놓은 걱정
              </Txt>
              <Txt weight="bold" size={24}>
                {app.myPosts.length}
                <Txt size={14} color={colors.muted}>
                  개
                </Txt>
              </Txt>
            </View>
            <View style={styles.stat}>
              <Txt size={12} color={colors.muted}>
                받은 공감
              </Txt>
              <Txt weight="bold" size={24} color={colors.accent}>
                {total}
                <Txt size={14} color={colors.muted}>
                  번
                </Txt>
              </Txt>
            </View>
          </View>
          <Txt size={13} color={colors.muted}>
            이 화면은 나만 볼 수 있어요.
          </Txt>
          {app.myPosts.length === 0 && (
            <Txt size={14} color={colors.muted}>
              아직 털어놓은 걱정이 없어요.
            </Txt>
          )}

          {app.myPosts.map((p) => (
            <View key={p.id} style={styles.card}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Txt size={12} color={colors.muted}>
                  {day(p.created_at)} · {TOPICS.find((t) => t.id === p.topic)?.ko}
                </Txt>
                <IconButton label="글 메뉴" style={{ width: 40, height: 32, marginRight: -10 }}>
                  <Icon name="more" size={18} color={colors.muted} />
                </IconButton>
              </View>
              <Txt style={{ lineHeight: 24 }}>{p.body}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="heartFill" size={16} color={colors.accent} />
                  <Txt weight="bold" size={13} color={colors.accent}>
                    {p.likes}명이 공감했어요
                  </Txt>
                </View>
                <Button
                  label={p.resolved ? '훌훌 털어냈어요' : '이제 괜찮아요'}
                  variant={p.resolved ? 'accent' : 'outline'}
                  onPress={() => app.toggleResolved(p.id).catch(() => Alert.alert('저장하지 못했어요. 다시 시도해 주세요.'))}
                  style={{ height: 36, borderRadius: 999, paddingHorizontal: 12 }}
                />
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
      <TabBar current="me" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  stat: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 10 },
});
