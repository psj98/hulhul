import { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mongle } from '../src/components/Mongle';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName, TOPICS } from '../src/data/mock';
import { isHeavy } from '../src/safety';
import { api } from '../src/api';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

// 털어놓은 직후. 가벼운 걱정이면 몽글이가 웃으며 날려 보내고, 무거운 걱정이면 눈 감고 조용히 곁에 있어요.
export default function Posted() {
  const app = useApp();
  const mine = app.myPosts[0];
  const name = countryName(app.country);
  const heavy = !!mine && isHeavy(mine);
  // 올리고 나면 톡 한 번 (무거운 글은 더 살살). 폰의 진동 설정을 따라요.
  useEffect(() => {
    if (Platform.OS !== 'web') Haptics.impactAsync(heavy ? Haptics.ImpactFeedbackStyle.Soft : Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [heavy]);
  // 오늘 같은 걱정을 한 사람 수 (못 받으면 문구를 안 보여요)
  const [others, setOthers] = useState(0);
  useEffect(() => {
    if (mine) api.topicToday(mine.topic).then(setOthers, () => {});
  }, [mine?.topic]);
  const topic = TOPICS.find((t) => t.id === mine?.topic)?.ko ?? '';

  return (
    <SafeAreaView style={styles.root}>
      <View style={{ alignItems: 'flex-end' }}>
        <IconButton label="닫기" onPress={() => router.replace('/world')} style={{ marginRight: -12 }}>
          <Icon name="close" />
        </IconButton>
      </View>

      <View style={styles.hero}>
        <Mongle mood={heavy ? 'calm' : 'smile'} size={heavy ? 104 : 132} />
        {!heavy && (
          <View style={styles.bubble}>
            <Txt weight="title" size={14}>
              훌훌 날려 보내자!
            </Txt>
          </View>
        )}
      </View>

      <View style={{ gap: 10, marginTop: 8, alignItems: 'center' }}>
        <Txt weight="title" size={28} accessibilityRole="header">
          {heavy ? '잘 털어놨어요' : '훌훌 털어놨어요'}
        </Txt>
        <Txt size={14.5} color={colors.muted} style={{ lineHeight: 24, textAlign: 'center' }}>
          {heavy ? (
            <>말하기 쉽지 않았을 텐데,{'\n'}여기 내려놓아 줘서 고마워요.{'\n'}오늘은 조금 쉬어도 괜찮아요.</>
          ) : (
            <>
              {name}에 <Txt weight="bold" size={14.5}>{topic}</Txt> 걱정을 하나 내려놓았어요.
              {others > 0 && `\n오늘 ${others.toLocaleString('ko-KR')}명이 비슷한 걱정을 했어요`}
            </>
          )}
        </Txt>
      </View>

      {mine && (
        <View style={styles.card}>
          <Txt size={12} color={colors.muted}>
            내가 털어놓은 걱정 · 방금
          </Txt>
          <Txt size={14} numberOfLines={2} style={{ lineHeight: 22 }}>
            {mine.body}
          </Txt>
        </View>
      )}

      <View style={styles.notify}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt weight="medium">공감을 받으면 알려 드릴까요?</Txt>
          <Txt size={13} color={colors.muted}>
            하루에 한 번만 모아서 알려 드려요
          </Txt>
        </View>
        <Switch
          accessibilityLabel="공감 알림"
          value={app.notify}
          onValueChange={(v) => app.setNotify(v).catch((e: Error) => Alert.alert('알림을 바꾸지 못했어요', e.message))}
          trackColor={{ true: colors.accent, false: colors.border }}
          thumbColor={app.notify ? colors.bg : colors.text}
        />
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ gap: 8, paddingBottom: 8 }}>
        {heavy ? (
          <>
            <Button label="숨 고르기 1분" variant="outline" style={{ height: 54 }} onPress={() => router.replace('/breathe')} />
            <Button label="내 걱정 보러 가기" variant="dark" style={{ height: 56 }} onPress={() => router.replace('/me')} />
          </>
        ) : (
          <>
            <Button label="비슷한 걱정 보러 가기" style={{ height: 56 }} onPress={() => router.replace({ pathname: '/topic/[id]', params: { id: mine?.topic ?? 'etc' } })} />
            <Button label="지도로 돌아가기" variant="ghost" onPress={() => router.replace('/world')} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  hero: { height: 190, alignItems: 'center', justifyContent: 'center' },
  bubble: { position: 'absolute', top: 18, right: 20, backgroundColor: colors.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: colors.cardBorder },
  card: { marginTop: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, gap: 8 },
  notify: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
}));
