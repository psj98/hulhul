import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MyPost, REACTIONS } from '../src/api';
import { TabBar } from '../src/components/TabBar';
import { Button, Icon, IconButton, Skeleton, Txt } from '../src/components/ui';
import { TOPICS } from '../src/data/mock';
import { FEED_T } from '../src/feedText';
import { useApp } from '../src/state';
import { Mongle } from '../src/components/Mongle';
import { kv } from '../src/kv';
import { colors, themed } from '../src/theme';
import { LANG, tr } from '../src/i18n';

/** 웹에서는 Alert 버튼이 안 떠서 브라우저 확인 창을 써요 */
function confirm(title: string, msg: string, ok: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n${msg}`));
  return new Promise((res) =>
    Alert.alert(title, msg, [
      { text: tr('취소', 'Cancel', 'キャンセル'), style: 'cancel', onPress: () => res(false) },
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
      <Animated.View
        style={{
          position: 'absolute',
          opacity: v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: v.interpolate({ inputRange: [0, 0.35, 0.6, 1], outputRange: [0, -64, -48, -58] }) }],
        }}
      >
        <Mongle mood="smile" size={40} />
      </Animated.View>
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

/** 지난번에 본 뒤로 새 공감이 왔으면 몽글이가 폴짝 뛰며 알려 줘요 */
function NewLikes({ n, onClose }: { n: number; onClose: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return v.setValue(1);
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.spring(v, { toValue: 0.6, friction: 3, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    });
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [v, onClose]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={tr(`새 공감 ${n}개가 왔어요. 닫기`, `${n} new reactions. Close`, `新しいリアクションが${n}件届きました。閉じる`)} onPress={onClose} style={styles.newLikes}>
      <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }] }}>
        <Mongle mood="smile" size={44} />
      </Animated.View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt weight="bold">{tr(`새 공감 ${n}개가 왔어요`, `${n} new ${n === 1 ? 'reaction' : 'reactions'}`, `新しいリアクションが${n}件届きました`)}</Txt>
        <Txt size={13} color={colors.muted}>
          {tr('누군가 내 걱정에 마음을 보냈어요', 'Someone sent warmth to your worry', '誰かがあなたの心配に気持ちを送りました')}
        </Txt>
      </View>
    </Pressable>
  );
}

// 내가 털어놓은 걱정 (나만 볼 수 있어요)
export default function Me() {
  const app = useApp();
  const { ready, refreshMine } = app;
  const [loaded, setLoaded] = useState(false); // 서버에서 내 글을 새로 받은 뒤에만 새 공감을 세요
  const [tried, setTried] = useState(false); // 처음 불러오기가 끝나기 전엔 빈 화면 대신 회색 틀을 보여 줘요
  useFocusEffect(useCallback(() => { if (ready) refreshMine().then(() => setLoaded(true), () => {}).finally(() => setTried(true)); }, [ready, refreshMine]));
  const [menu, setMenu] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);

  const total = app.myPosts.reduce((s, p) => s + p.likes, 0);
  const resolvedN = app.myPosts.filter((p) => p.resolved).length;
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    if (!loaded) return;
    const seen = kv.get('seenLikes');
    if (seen !== null && total > Number(seen)) setFresh(total - Number(seen));
    kv.set('seenLikes', String(total));
  }, [loaded, total]);
  const closeFresh = useCallback(() => setFresh(0), []);
  const day = (iso: string) => {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? tr('오늘', 'Today', '今日') : d.toLocaleDateString(tr('ko-KR', 'en-US', 'ja-JP'), { month: 'short', day: 'numeric' });
  };
  const daysLeft = (iso: string) => Math.max(1, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
  const react = FEED_T[LANG].react;

  const edit = (p: MyPost) => {
    setMenu(null);
    app.startEdit(p);
    router.push('/write');
  };
  const remove = async (p: MyPost) => {
    setMenu(null);
    if (!(await confirm(tr('이 걱정을 지울까요?', 'Delete this worry?', 'この心配を削除しますか？'), tr('지우면 되돌릴 수 없어요. 받은 공감도 함께 지워져요.', "This can't be undone. Its reactions are deleted too.", '元に戻せません。届いたリアクションも一緒に削除されます。'), tr('지우기', 'Delete', '削除')))) return;
    app.deletePost(p.id).then(
      () => app.say(tr('지웠어요', 'Deleted', '削除しました')),
      () => Alert.alert(tr('지우지 못했어요. 다시 시도해 주세요.', "Couldn't delete. Please try again.", '削除できませんでした。もう一度お試しください。')),
    );
  };
  const resolve = (p: MyPost) => {
    if (!p.resolved) {
      setBurst({ id: p.id, n: (burst?.n ?? 0) + 1 });
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      app.say(tr('해결됐다니 다행이에요. "해결된 이야기"에 함께 실려요', 'So glad it worked out. It now appears in "Resolved stories"', '解決してよかったです。「解決したお話」に載ります'));
    }
    app.toggleResolved(p.id).catch(() => Alert.alert(tr('저장하지 못했어요. 다시 시도해 주세요.', "Couldn't save. Please try again.", '保存できませんでした。もう一度お試しください。')));
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 12 }}>
          <View style={{ height: 52, justifyContent: 'center' }}>
            <Txt weight="title" size={24} accessibilityRole="header">
              {tr('내가 털어놓은 걱정', 'My worries', '自分の心配')}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={styles.stat}>
              <Txt size={12} color={colors.muted}>
                {tr('털어놓은 걱정', 'Shared', '打ち明けた心配')}
              </Txt>
              <Txt weight="bold" size={24}>
                {app.myPosts.length}
                <Txt size={14} color={colors.muted}>
                  {tr('개', '', '件')}
                </Txt>
              </Txt>
            </View>
            <View style={styles.stat}>
              <Txt size={12} color={colors.muted}>
                {tr('받은 공감', 'Reactions', '届いた共感')}
              </Txt>
              <Txt weight="bold" size={24} color={colors.accent}>
                {total}
                <Txt size={14} color={colors.muted}>
                  {tr('번', '', '回')}
                </Txt>
              </Txt>
            </View>
          </View>
          <Txt size={13} color={colors.muted}>
            {tr('이 화면은 나만 볼 수 있어요.', 'Only you can see this screen.', 'この画面は自分だけが見られます。')}
          </Txt>
          {fresh > 0 && <NewLikes n={fresh} onClose={closeFresh} />}
          {resolvedN > 0 && (
            <View style={styles.recap}>
              <Mongle mood="smile" size={32} />
              <Txt size={14} style={{ flex: 1, lineHeight: 21 }}>
                {tr(`털어놓은 걱정 ${app.myPosts.length}개 중 `, `${resolvedN} of your ${app.myPosts.length} worries `, `打ち明けた心配${app.myPosts.length}件のうち`)}
                <Txt weight="bold" size={14} color={colors.accent}>
                  {tr(`${resolvedN}개`, 'resolved', `${resolvedN}件`)}
                </Txt>
                {tr('가 해결됐어요', '', 'が解決しました')}
              </Txt>
            </View>
          )}
          {!tried && app.myPosts.length === 0 && <Skeleton count={2} />}
          {tried && app.myPosts.length === 0 && (
            <View style={styles.empty}>
              <Mongle mood="sleepy" size={56} />
              <Txt size={15} color={colors.textSoft} style={{ lineHeight: 24, textAlign: 'center' }}>
                {tr('아직 털어놓은 걱정이 없어요.\n마음에 걸리는 게 있다면 가볍게 적어 보세요.', "You haven't shared any worries yet.\nIf something is on your mind, write it down lightly.", 'まだ打ち明けた心配はありません。\n気になることがあれば、気軽に書いてみてください。')}
              </Txt>
              <Button label={tr('털어놓기', 'Share', '打ち明ける')} style={{ height: 44, alignSelf: 'stretch' }} onPress={() => router.push('/write')} />
            </View>
          )}

          {app.myPosts.map((p) => {
            const got = REACTIONS.filter((k) => (p.reactions[k] ?? 0) > 0);
            return (
              <View key={p.id} style={styles.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Txt size={12} color={colors.muted}>
                    {day(p.created_at)} · {TOPICS.find((t) => t.id === p.topic)?.[LANG]}
                    {p.expires_at ? tr(` · ${daysLeft(p.expires_at)}일 뒤 사라져요`, ` · gone in ${daysLeft(p.expires_at)} days`, ` · ${daysLeft(p.expires_at)}日後に消えます`) : ''}
                  </Txt>
                  <IconButton label={tr('글 메뉴', 'Post menu', '投稿メニュー')} onPress={() => setMenu(menu === p.id ? null : p.id)} style={{ width: 40, height: 32, marginRight: -10 }}>
                    <Icon name="more" size={18} color={colors.muted} />
                  </IconButton>
                </View>
                {menu === p.id && (
                  <View style={styles.menu}>
                    <Pressable accessibilityRole="button" onPress={() => edit(p)} style={styles.menuItem}>
                      <Txt weight="medium">{tr('고치기', 'Edit', '編集')}</Txt>
                    </Pressable>
                    <View style={{ width: 1, backgroundColor: colors.cardBorder }} />
                    <Pressable accessibilityRole="button" onPress={() => remove(p)} style={styles.menuItem}>
                      <Txt weight="medium" color={colors.accent}>
                        {tr('지우기', 'Delete', '削除')}
                      </Txt>
                    </Pressable>
                  </View>
                )}
                <Txt style={{ lineHeight: 24 }}>{p.body}</Txt>
                {p.hidden && (
                  <View style={styles.hiddenNote}>
                    <Txt size={13} color={colors.muted} style={{ lineHeight: 19 }}>
                      {tr('신고가 들어와 다른 사람에게는 잠시 가려져 있어요. 운영자가 살펴본 뒤 괜찮으면 다시 보여요.', "This was reported, so it's hidden from others for now. If it's fine after review, it'll be shown again.", '通報があったため、他の人には一時的に非表示になっています。運営者が確認して問題なければ再表示されます。')}
                    </Txt>
                  </View>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                    <Icon name={p.likes > 0 ? 'heartFill' : 'heart'} size={16} color={p.likes > 0 ? colors.accent : colors.muted} />
                    <Txt weight="bold" size={13} color={p.likes > 0 ? colors.accent : colors.muted} style={{ flexShrink: 1 }}>
                      {p.likes > 0 ? got.map((k) => `${react[k]} ${p.reactions[k]}`).join(' · ') : tr('아직 공감이 없어요', 'No reactions yet', 'まだリアクションはありません')}
                    </Txt>
                  </View>
                  <View>
                    {burst?.id === p.id && <Release key={burst.n} />}
                    <Button
                      label={p.resolved ? tr('훌훌 털어냈어요', 'Let it go', '手放しました') : tr('이제 괜찮아요', "I'm okay now", 'もう大丈夫')}
                      variant={p.resolved ? 'accent' : 'outline'}
                      onPress={() => resolve(p)}
                      style={{ height: 36, borderRadius: 999, paddingHorizontal: 12 }}
                    />
                  </View>
                </View>
              </View>
            );
          })}

          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={[styles.card, styles.setting, { marginTop: 8 }]}>
            <Txt weight="medium" style={{ flex: 1 }}>
              {tr('설정 (화면 색·알림·잠금)', 'Settings (colors, notifications, lock)', '設定（画面の色・通知・ロック）')}
            </Txt>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <TabBar current="me" />
    </View>
  );
}

const styles = themed(() => ({
  hiddenNote: { padding: 10, borderRadius: 12, backgroundColor: colors.bg },
  root: { flex: 1, backgroundColor: colors.bg },
  stat: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 10 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 28, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  menu: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder, overflow: 'hidden' },
  menuItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  recap: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14 },
  newLikes: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.accentSoft, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14 },
  release: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', borderRadius: 999, backgroundColor: colors.accent },
}));
