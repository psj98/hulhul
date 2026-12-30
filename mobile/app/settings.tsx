import { useEffect, useState } from 'react';
import { Alert, DevSettings, Platform, Pressable, ScrollView, Share, Switch, View } from 'react-native';
import * as Updates from 'expo-updates';
import * as SecureStore from 'expo-secure-store';
import { AGREED_KEY } from '../src/legal';
import { kv } from '../src/kv';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { Chip, Icon, IconButton, Txt } from '../src/components/ui';
import { api } from '../src/api';
import { useApp } from '../src/state';
import { colors, DEFAULT_PALETTE, PALETTES, themed } from '../src/theme';
import { TOPICS } from '../src/data/mock';
import { LANG, LANG_KEY, switchLang, tr } from '../src/i18n';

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
        app.say(tr('차단을 모두 풀었어요', 'Unblocked everyone', 'すべてのブロックを解除しました'));
      }, (e: Error) => Alert.alert(tr('풀지 못했어요', "Couldn't unblock", '解除できませんでした'), e.message));
    if (Platform.OS === 'web') return window.confirm(tr(`차단한 ${blocked}명을 모두 풀까요?`, `Unblock all ${blocked} people?`, `ブロックした${blocked}人をすべて解除しますか？`)) && go();
    Alert.alert(tr('차단을 모두 풀까요?', 'Unblock everyone?', 'すべてのブロックを解除しますか？'), tr(`${blocked}명의 글이 다시 보여요.`, `Posts from ${blocked} people will show again.`, `${blocked}人の投稿が再び表示されます。`), [{ text: tr('취소', 'Cancel', 'キャンセル'), style: 'cancel' }, { text: tr('풀기', 'Unblock', '解除'), onPress: go }]);
  };
  // 언어를 바꾸면 알림 언어도 맞추고 앱을 다시 열어요 (화면 글자는 앱을 열 때 정해져요)
  const chosen = kv.get(LANG_KEY);
  const pickLang = async (l: string | null) => {
    if (l === chosen) return;
    if (app.notify) await api.setPush(null, true, (l ?? LANG) as typeof LANG).catch(() => {});
    await switchLang(l as typeof LANG | null);
  };
  // 내 글 내보내기 (내 데이터 받을 권리): 글자로 만들어 공유 창(폰) 또는 파일 받기(웹)로 줘요
  const exportPosts = async () => {
    try {
      const posts = await api.myPosts();
      const text = [
        tr('훌훌 - 내가 쓴 걱정', 'HULHUL - My worries', 'フルフル - 自分の心配') + ` (${new Date().toLocaleDateString()})`,
        ...posts.map((p) =>
          [
            `${new Date(p.created_at).toLocaleString()} · ${TOPICS.find((t) => t.id === p.topic)?.[LANG] ?? p.topic}${p.resolved ? ' · ' + tr('해결됨', 'Resolved', '解決済み') : ''}`,
            p.body,
            `${tr('공감', 'Reactions', 'リアクション')} ${p.likes}`,
          ].join('\n'),
        ),
      ].join('\n\n');
      const none = tr('아직 쓴 글이 없어요', "You haven't posted yet", 'まだ投稿がありません');
      if (!posts.length) return Platform.OS === 'web' ? window.alert(none) : Alert.alert(none);
      if (Platform.OS === 'web') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
        a.download = 'hulhul-my-posts.txt';
        return a.click();
      }
      await Share.share({ message: text });
    } catch (e) {
      Alert.alert(tr('불러오지 못했어요', "Couldn't load", '読み込めませんでした'), (e as Error).message);
    }
  };
  const wipe = () => {
    const go = async () => {
      try {
        await api.deleteMyData();
      } catch (e) {
        return Alert.alert(tr('지우지 못했어요', "Couldn't delete", '削除できませんでした'), (e as Error).message);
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
    const msg = tr('내 글, 공감, 신고, 차단, 알림, 문의와 익명 계정이 모두 지워져요. 되돌릴 수 없어요.', "Your posts, reactions, reports, blocks, notifications, messages and anonymous account will all be deleted. This can't be undone.", '投稿、リアクション、通報、ブロック、通知、お問い合わせと匿名アカウントがすべて削除されます。元に戻せません。');
    if (Platform.OS === 'web') return window.confirm(msg) && go();
    Alert.alert(tr('내 데이터를 모두 지울까요?', 'Delete all your data?', 'データをすべて削除しますか？'), msg, [{ text: tr('취소', 'Cancel', 'キャンセル'), style: 'cancel' }, { text: tr('모두 지우기', 'Delete all', 'すべて削除'), style: 'destructive', onPress: go }]);
  };
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(([h, e]) => setCanLock(h && e));
  }, []);

  const toggleLock = async (v: boolean) => {
    if (v) {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: tr('앱 잠금을 켜요', 'Turn on app lock', 'アプリのロックをオンにします') });
      if (!r.success) return;
    }
    app.setLock(v);
    app.say(v ? tr('앱 잠금을 켰어요', 'App lock on', 'アプリのロックをオンにしました') : tr('앱 잠금을 껐어요', 'App lock off', 'アプリのロックをオフにしました'));
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 12 }}>
        <View style={styles.top}>
          <IconButton label={tr('뒤로', 'Back', '戻る')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginLeft: -12 }}>
            <Icon name="back" />
          </IconButton>
          <Txt weight="title" size={22} accessibilityRole="header">
            {tr('설정', 'Settings', '設定')}
          </Txt>
        </View>

        <Txt weight="bold" size={13} color={colors.muted}>
          {tr('화면 색', 'Colors', '画面の色')}
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={tr(`화면 색: ${PALETTES[app.palette].name}. 바꾸려면 누르세요`, `Colors: ${PALETTES[app.palette].name}. Tap to change`, `画面の色：${PALETTES[app.palette].name}。タップで変更`)}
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
                  accessibilityLabel={`${PALETTES[id].name}${id === DEFAULT_PALETTE ? tr(', 기본', ', default', '、標準') : ''}`}
                  onPress={() => pick(id)}
                  style={({ pressed }) => [styles.option, i > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder }, pressed && { opacity: 0.7 }]}
                >
                  <Swatches id={id} />
                  <Txt weight={on ? 'bold' : 'medium'} style={{ flex: 1 }}>
                    {PALETTES[id].name}
                    <Txt size={12} color={colors.muted}>
                      {id === DEFAULT_PALETTE ? tr('  기본', '  default', '  標準') : ''}
                    </Txt>
                  </Txt>
                  {on && <Txt weight="bold" color={colors.accent}>✓</Txt>}
                </Pressable>
              );
            })}
          </View>
        )}

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          {tr('언어', 'Language', '言語')}
        </Txt>
        <View style={[styles.card, { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 14 }]}>
          {([[null, tr('폰 설정 따르기', 'Phone setting', '端末の設定')], ['ko', '한국어'], ['en', 'English'], ['ja', '日本語']] as const).map(([l, label]) => (
            <Chip key={label} label={label} on={chosen === l} onPress={() => pickLang(l)} />
          ))}
        </View>

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          {tr('알림·잠금', 'Notifications & lock', '通知・ロック')}
        </Txt>
        <View style={styles.card}>
          <View style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('공감 알림', 'Reaction notifications', 'リアクション通知')}</Txt>
              <Txt size={13} color={colors.muted}>
                {tr('공감은 하루에 한 번 모아서, 오래 안 오면 안부를 한 번만 물어요', 'Reactions once a day, plus one check-in if you have been away', 'リアクションは1日1回まとめて、しばらく来ないときは一度だけ様子を伺います')}
              </Txt>
            </View>
            <Switch
              accessibilityLabel={tr('공감 알림', 'Reaction notifications', 'リアクション通知')}
              value={app.notify}
              onValueChange={(v) => app.setNotify(v).catch((e: Error) => (Platform.OS === 'web' ? window.alert(e.message) : Alert.alert(tr('알림을 바꾸지 못했어요', "Couldn't change notifications", '通知を変更できませんでした'), e.message)))}
              trackColor={{ true: colors.accent, false: colors.border }}
              thumbColor={app.notify ? colors.bg : colors.text}
            />
          </View>
          {canLock && (
            <View style={styles.setting}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="medium">{tr('앱 잠금', 'App lock', 'アプリのロック')}</Txt>
                <Txt size={13} color={colors.muted}>
                  {tr('열 때마다 Face ID·지문·기기 암호를 물어요', 'Asks for Face ID, fingerprint or passcode each time you open it', '開くたびにFace ID・指紋・パスコードを確認します')}
                </Txt>
              </View>
              <Switch
                accessibilityLabel={tr('앱 잠금', 'App lock', 'アプリのロック')}
                value={app.lock}
                onValueChange={toggleLock}
                trackColor={{ true: colors.accent, false: colors.border }}
                thumbColor={app.lock ? colors.bg : colors.text}
              />
            </View>
          )}
        </View>

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          {tr('차단·문의', 'Blocks & contact', 'ブロック・お問い合わせ')}
        </Txt>
        <View style={styles.card}>
          <View style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('차단한 사람', 'Blocked people', 'ブロックした人')}</Txt>
              <Txt size={13} color={colors.muted}>
                {blocked ? tr(`${blocked}명 · 이 사람들 글은 안 보여요`, `${blocked} · their posts are hidden from you`, `${blocked}人・この人たちの投稿は表示されません`) : tr('없어요. 글의 ⋯ 신고 창에서 차단할 수 있어요', 'None. You can block from a post’s ⋯ report menu', 'いません。投稿の⋯通報画面からブロックできます')}
              </Txt>
            </View>
            {blocked > 0 && (
              <Pressable accessibilityRole="button" onPress={unblock} hitSlop={10}>
                <Txt weight="bold" color={colors.accent}>
                  {tr('모두 풀기', 'Unblock all', 'すべて解除')}
                </Txt>
              </Pressable>
            )}
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/contact')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('문의하기', 'Contact', 'お問い合わせ')}</Txt>
              <Txt size={13} color={colors.muted}>
                {tr('불편한 점, 정지 해제 요청 등을 운영자에게 보내요', 'Send problems, suspension appeals and more to the operator', 'ご不便な点や停止解除の依頼などを運営者に送ります')}
              </Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
        </View>

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          {tr('약관·개인정보', 'Terms & privacy', '規約・プライバシー')}
        </Txt>
        <View style={styles.card}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/legal/terms')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('이용약관', 'Terms of Use', '利用規約')}</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/legal/privacy')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('개인정보처리방침', 'Privacy Policy', 'プライバシーポリシー')}</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/about')} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('앱 정보', 'About', 'アプリ情報')}</Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={exportPosts} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">{tr('내 글 내보내기', 'Export my posts', '自分の投稿を書き出す')}</Txt>
              <Txt size={13} color={colors.muted}>
                {tr('내가 쓴 걱정을 글자 파일로 받아요', 'Get the worries you wrote as a text file', '書いた心配をテキストで受け取ります')}
              </Txt>
            </View>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.muted} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={wipe} style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium" color={colors.accent}>{tr('내 데이터 모두 지우기', 'Delete all my data', 'データをすべて削除')}</Txt>
              <Txt size={13} color={colors.muted}>
                {tr('익명 계정과 내 글·공감·기록을 서버에서 지워요', 'Deletes your anonymous account, posts, reactions and records from the server', '匿名アカウントと投稿・リアクション・記録をサーバーから削除します')}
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
