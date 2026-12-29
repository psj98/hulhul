import { useEffect, useState } from 'react';
import { Alert, DevSettings, Platform, Pressable, ScrollView, Switch, View } from 'react-native';
import * as Updates from 'expo-updates';
import * as SecureStore from 'expo-secure-store';
import { AGREED_KEY } from '../src/legal';
import { kv } from '../src/kv';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { Icon, IconButton, Txt } from '../src/components/ui';
import { api } from '../src/api';
import { useApp } from '../src/state';
import { colors, DEFAULT_PALETTE, PALETTES, themed } from '../src/theme';

const ORDER = ['mong', 'moon', 'night', 'candle', 'sea', 'plum'] as const;

/** 그 색의 바탕·카드·강조·시트 색을 작게 보여 줘요 */
function Swatches({ id }: { id: string }) {
  const p = PALETTES[id];
  return (
    <View style={styles.swatches}>
      {[p.bg, p.card, p.accent, p.sheet].map((c, i) => (
        <View key={i} style={[styles.swatch, { backgroundColor: c, borderColor: p.border }]} />
      ))}
    </View>
  );
}

export default function Settings() {
  const app = useApp();
  const [canLock, setCanLock] = useState(false);
  const [open, setOpen] = useState(false);
  const pick = (id: string) => {
    setOpen(false);
    if (id !== app.palette) app.setPalette(id);
  };
  const [blocked, setBlocked] = useState(0);
  useEffect(() => {
    if (app.ready) api.myBlockCount().then(setBlocked).catch(() => {});
  }, [app.ready]);
  const unblock = () => {
    const go = () =>
      api.clearBlocks().then(() => {
        setBlocked(0);
        app.say('차단을 모두 풀었어요');
      }, (e: Error) => Alert.alert('풀지 못했어요', e.message));
    if (Platform.OS === 'web') return window.confirm(`차단한 ${blocked}명을 모두 풀까요?`) && go();
    Alert.alert('차단을 모두 풀까요?', `${blocked}명의 글이 다시 보여요.`, [{ text: '취소', style: 'cancel' }, { text: '풀기', onPress: go }]);
  };
  const wipe = () => {
    const go = async () => {
      try {
        await api.deleteMyData();
      } catch (e) {
        return Alert.alert('지우지 못했어요', (e as Error).message);
      }
      // 새 익명 계정으로 처음부터 다시 시작해요 (시작 안내와 약관 동의부터). 쓰던 글·본 공감 수도 지워요
      ['draft', 'seenLikes'].forEach(kv.remove);
      if (Platform.OS === 'web') {
        localStorage.removeItem(AGREED_KEY);
        return window.location.replace('/');
      }
      await SecureStore.deleteItemAsync(AGREED_KEY).catch(() => {});
      await Updates.reloadAsync().catch(() => DevSettings.reload());
    };
    const msg = '내 글, 공감, 신고, 차단, 알림, 문의와 익명 계정이 모두 지워져요. 되돌릴 수 없어요.';
    if (Platform.OS === 'web') return window.confirm(msg) && go();
    Alert.alert('내 데이터를 모두 지울까요?', msg, [{ text: '취소', style: 'cancel' }, { text: '모두 지우기', style: 'destructive', onPress: go }]);
  };
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(([h, e]) => setCanLock(h && e));
  }, []);

  const toggleLock = async (v: boolean) => {
    if (v) {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: '앱 잠금을 켜요' });
      if (!r.success) return;
    }
    app.setLock(v);
    app.say(v ? '앱 잠금을 켰어요' : '앱 잠금을 껐어요');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 12 }}>
        <View style={styles.top}>
          <IconButton label="뒤로" onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginLeft: -12 }}>
            <Icon name="back" />
          </IconButton>
          <Txt weight="title" size={22} accessibilityRole="header">
            설정
          </Txt>
        </View>

        <Txt weight="bold" size={13} color={colors.muted}>
          화면 색
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`화면 색: ${PALETTES[app.palette].name}. 바꾸려면 누르세요`}
          onPress={() => setOpen(!open)}
          style={[styles.select, open && { borderColor: colors.accent }]}
        >
          <Swatches id={app.palette} />
          <Txt weight="bold" style={{ flex: 1 }}>
            {PALETTES[app.palette].name}
          </Txt>
          <View style={{ transform: [{ rotate: open ? '90deg' : '-90deg' }] }}>
            <Icon name="back" size={18} color={colors.muted} />
          </View>
        </Pressable>
        {open && (
          <View style={styles.menu} accessibilityRole="radiogroup">
            {ORDER.map((id, i) => {
              const on = id === app.palette;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${PALETTES[id].name}${id === DEFAULT_PALETTE ? ', 기본' : ''}`}
                  onPress={() => pick(id)}
                  style={({ pressed }) => [styles.option, i > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder }, pressed && { opacity: 0.7 }]}
                >
                  <Swatches id={id} />
                  <Txt weight={on ? 'bold' : 'medium'} style={{ flex: 1 }}>
                    {PALETTES[id].name}
                    <Txt size={12} color={colors.muted}>
                      {id === DEFAULT_PALETTE ? '  기본' : ''}
                    </Txt>
                  </Txt>
                  {on && <Txt weight="bold" color={colors.accent}>✓</Txt>}
                </Pressable>
              );
            })}
          </View>
        )}

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          알림·잠금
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

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          차단·문의
        </Txt>
        <View style={styles.card}>
          <View style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">차단한 사람</Txt>
              <Txt size={13} color={colors.muted}>
                {blocked ? `${blocked}명 · 이 사람들 글은 안 보여요` : '없어요. 글의 ⋯ 신고 창에서 차단할 수 있어요'}
              </Txt>
            </View>
            {blocked > 0 && (
              <Pressable accessibilityRole="button" onPress={unblock} hitSlop={10}>
                <Txt weight="bold" color={colors.accent}>
                  모두 풀기
                </Txt>
              </Pressable>
            )}
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/contact')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">문의하기</Txt>
              <Txt size={13} color={colors.muted}>
                불편한 점, 정지 해제 요청 등을 운영자에게 보내요
              </Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
        </View>

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          약관·개인정보
        </Txt>
        <View style={styles.card}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/legal/terms')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">이용약관</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/legal/privacy')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">개인정보처리방침</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/about')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">앱 정보</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={wipe} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium" color={colors.accent}>내 데이터 모두 지우기</Txt>
              <Txt size={13} color={colors.muted}>
                익명 계정과 내 글·공감·기록을 서버에서 지워요
              </Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, borderColor: colors.cardBorder, backgroundColor: colors.card },
  menu: { borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, backgroundColor: colors.card, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 14 },
  swatches: { flexDirection: 'row', gap: 3 },
  swatch: { width: 12, height: 26, borderRadius: 4, borderWidth: 1 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 10 },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
}));
