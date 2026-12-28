import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { MyPost, REACTIONS } from '../src/api';
import { TabBar } from '../src/components/TabBar';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { TOPICS } from '../src/data/mock';
import { FEED_T } from '../src/feedText';
import { useApp } from '../src/state';
import { colors } from '../src/theme';

/** 웹에서는 Alert 버튼이 안 떠서 브라우저 확인 창을 써요 */
function confirm(title: string, msg: string, ok: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n${msg}`));
  return new Promise((res) =>
    Alert.alert(title, msg, [
      { text: '취소', style: 'cancel', onPress: () => res(false) },
      { text: ok, style: 'destructive', onPress: () => res(true) },
    ]),
  );
}

/** "훌훌 털어냈어요"를 누르면 불빛 몇 개가 위로 날아가요 */
function Release() {
  const v = useRef(new Animated.Value(0)).current;
  const [show, setShow] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) =>
      reduce
        ? setShow(false)
        : Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(() => setShow(false)),
    );
  }, [v]);
  if (!show) return null;
  return (
    <View pointerEvents="none" style={styles.release}>
      {[-34, -14, 4, 22, 40].map((dx, i) => (
        <Animated.View
          key={dx}
          style={[
            styles.spark,
            {
              width: 6 + (i % 2) * 4,
              height: 6 + (i % 2) * 4,
              opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70 - i * 12] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

// 내가 털어놓은 걱정 (나만 볼 수 있어요)
export default function Me() {
  const app = useApp();
  const { ready, refreshMine } = app;
  useFocusEffect(useCallback(() => { if (ready) refreshMine().catch(() => {}); }, [ready, refreshMine]));
  const [menu, setMenu] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);
  const [canLock, setCanLock] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(([h, e]) => setCanLock(h && e));
  }, []);

  const total = app.myPosts.reduce((s, p) => s + p.likes, 0);
  const day = (iso: string) => {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? '오늘' : `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };
  const daysLeft = (iso: string) => Math.max(1, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
  const react = FEED_T.ko.react;

  const edit = (p: MyPost) => {
    setMenu(null);
    app.startEdit(p);
    router.push('/write');
  };
  const remove = async (p: MyPost) => {
    setMenu(null);
    if (!(await confirm('이 걱정을 지울까요?', '지우면 되돌릴 수 없어요. 받은 공감도 함께 지워져요.', '지우기'))) return;
    app.deletePost(p.id).then(
      () => app.say('지웠어요'),
      () => Alert.alert('지우지 못했어요. 다시 시도해 주세요.'),
    );
  };
  const resolve = (p: MyPost) => {
    if (!p.resolved) setBurst({ id: p.id, n: (burst?.n ?? 0) + 1 });
    app.toggleResolved(p.id).catch(() => Alert.alert('저장하지 못했어요. 다시 시도해 주세요.'));
  };
  const toggleLock = async (v: boolean) => {
    if (v) {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: '앱 잠금을 켜요' });
      if (!r.success) return;
    }
    app.setLock(v);
    app.say(v ? '앱 잠금을 켰어요' : '앱 잠금을 껐어요');
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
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
            <View style={styles.empty}>
              <Icon name="moon" size={28} color={colors.accent} />
              <Txt size={15} color={colors.textSoft} style={{ lineHeight: 24, textAlign: 'center' }}>
                아직 털어놓은 걱정이 없어요.{'\n'}마음에 걸리는 게 있다면 가볍게 적어 보세요.
              </Txt>
              <Button label="털어놓기" style={{ height: 44, alignSelf: 'stretch' }} onPress={() => router.push('/write')} />
            </View>
          )}

          {app.myPosts.map((p) => {
            const got = REACTIONS.filter((k) => (p.reactions[k] ?? 0) > 0);
            return (
              <View key={p.id} style={styles.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Txt size={12} color={colors.muted}>
                    {day(p.created_at)} · {TOPICS.find((t) => t.id === p.topic)?.ko}
                    {p.expires_at ? ` · ${daysLeft(p.expires_at)}일 뒤 사라져요` : ''}
                  </Txt>
                  <IconButton label="글 메뉴" onPress={() => setMenu(menu === p.id ? null : p.id)} style={{ width: 40, height: 32, marginRight: -10 }}>
                    <Icon name="more" size={18} color={colors.muted} />
                  </IconButton>
                </View>
                {menu === p.id && (
                  <View style={styles.menu}>
                    <Pressable accessibilityRole="button" onPress={() => edit(p)} style={styles.menuItem}>
                      <Txt weight="medium">고치기</Txt>
                    </Pressable>
                    <View style={{ width: 1, backgroundColor: colors.cardBorder }} />
                    <Pressable accessibilityRole="button" onPress={() => remove(p)} style={styles.menuItem}>
                      <Txt weight="medium" color={colors.accent}>
                        지우기
                      </Txt>
                    </Pressable>
                  </View>
                )}
                <Txt style={{ lineHeight: 24 }}>{p.body}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                    <Icon name={p.likes > 0 ? 'heartFill' : 'heart'} size={16} color={p.likes > 0 ? colors.accent : colors.muted} />
                    <Txt weight="bold" size={13} color={p.likes > 0 ? colors.accent : colors.muted} style={{ flexShrink: 1 }}>
                      {p.likes > 0 ? got.map((k) => `${react[k]} ${p.reactions[k]}`).join(' · ') : '아직 공감이 없어요'}
                    </Txt>
                  </View>
                  <View>
                    {burst?.id === p.id && <Release key={burst.n} />}
                    <Button
                      label={p.resolved ? '훌훌 털어냈어요' : '이제 괜찮아요'}
                      variant={p.resolved ? 'accent' : 'outline'}
                      onPress={() => resolve(p)}
                      style={{ height: 36, borderRadius: 999, paddingHorizontal: 12 }}
                    />
                  </View>
                </View>
              </View>
            );
          })}

          <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
            설정
          </Txt>
          <View style={styles.card}>
            <View style={styles.setting}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="medium">공감 알림</Txt>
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
            {canLock && (
              <View style={styles.setting}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="medium">앱 잠금</Txt>
                  <Txt size={13} color={colors.muted}>
                    열 때마다 Face ID·지문·기기 암호를 물어요
                  </Txt>
                </View>
                <Switch
                  accessibilityLabel="앱 잠금"
                  value={app.lock}
                  onValueChange={toggleLock}
                  trackColor={{ true: colors.accent, false: colors.border }}
                  thumbColor={app.lock ? colors.bg : colors.text}
                />
              </View>
            )}
          </View>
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
  empty: { alignItems: 'center', gap: 12, paddingVertical: 28, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  menu: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, overflow: 'hidden' },
  menuItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  release: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', borderRadius: 999, backgroundColor: colors.accent },
});
