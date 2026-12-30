import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FRIENDLY, isOnline } from '../src/api';
import { Button, Chip, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName, TOPICS } from '../src/data/mock';
import { looksLikeCrisis } from '../src/safety';
import { useApp } from '../src/state';
import { colors, fonts, themed } from '../src/theme';
import { LANG, tr } from '../src/i18n';

const MAX = 500;
const EXPIRE = [
  { days: null, label: tr('계속 두기', 'Keep it', 'ずっと残す') },
  { days: 1, label: tr('하루 뒤 사라지기', 'Gone in 1 day', '1日後に消す') },
  { days: 7, label: tr('7일 뒤 사라지기', 'Gone in 7 days', '7日後に消す') },
  { days: 30, label: tr('30일 뒤 사라지기', 'Gone in 30 days', '30日後に消す') },
];

// 털어놓기 (익명)
export default function Write() {
  const app = useApp();
  const { draft } = app;
  const { text, topic } = draft;
  const editing = !!draft.editId;
  const country = countryName(app.country);
  const [sending, setSending] = useState(false);
  const [waitNet, setWaitNet] = useState(false); // 인터넷이 끊겨 못 올렸으면, 다시 연결될 때 올릴지 물어봐요

  const submit = async () => {
    if (!text.trim() || sending) return;
    // 힘든 표현이 보이면 올리기 전에 도움받을 곳부터 보여 줘요
    if (looksLikeCrisis(text)) return router.push('/crisis');
    setSending(true);
    try {
      await app.publishDraft();
      if (editing) {
        app.say(tr('고쳤어요', 'Updated', '編集しました'));
        router.back();
      } else router.replace('/posted');
    } catch (e) {
      const msg = (e as Error).message;
      if (msg === FRIENDLY.offline) return setWaitNet(true);
      const banned = msg === FRIENDLY.banned; // 정지됐으면 이의 제기할 곳(문의하기)을 같이 알려 줘요
      // 웹에서는 Alert 가 안 떠서 브라우저 알림으로
      if (Platform.OS === 'web') banned ? window.confirm(msg + tr('\n\n문의하기로 갈까요?', '\n\nGo to Contact?', '\n\nお問い合わせに進みますか？')) && router.push('/contact') : window.alert(msg);
      else Alert.alert(tr('올리지 못했어요', "Couldn't post", '投稿できませんでした'), msg, banned ? [{ text: tr('닫기', 'Close', '閉じる'), style: 'cancel' }, { text: tr('문의하기', 'Contact', 'お問い合わせ'), onPress: () => router.push('/contact') }] : undefined);
    } finally {
      setSending(false);
    }
  };

  const submitRef = useRef(submit);
  submitRef.current = submit;
  useEffect(() => {
    if (!waitNet) return;
    const t = setInterval(async () => {
      if (!(await isOnline())) return;
      clearInterval(t);
      setWaitNet(false);
      const q = tr('다시 연결됐어요. 지금 올릴까요?', "You're back online. Post it now?", 'つながりました。今投稿しますか？');
      if (Platform.OS === 'web') window.confirm(q) && submitRef.current();
      else Alert.alert(q, undefined, [{ text: tr('나중에', 'Later', 'あとで'), style: 'cancel' }, { text: tr('올리기', 'Post', '投稿する'), onPress: () => submitRef.current() }]);
    }, 8000);
    return () => clearInterval(t);
  }, [waitNet]);

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <IconButton
            label={tr('닫기', 'Close', '閉じる')}
            onPress={() => {
              if (editing) app.setDraft({ text: '', topic, expireDays: null }); // 고치다 닫으면 새 글 칸을 비워 둬요
              router.canGoBack() ? router.back() : router.replace('/world');
            }} style={{ marginLeft: -12 }}>
            <Icon name="close" />
          </IconButton>
          <Txt weight="bold" size={16}>
            {editing ? tr('걱정 고치기', 'Edit worry', '心配を編集') : tr('털어놓기', 'Share', '打ち明ける')}
          </Txt>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={{ gap: 20, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          <View style={styles.notice}>
            <Icon name="lock" size={20} color={colors.accent} />
            <Txt size={13} color={colors.textSoft} style={{ flex: 1, lineHeight: 20 }}>
              <Txt weight="bold" size={13} color={colors.textSoft}>
                {country}
              </Txt>
              {tr('에서 올리는 걸로 표시돼요.\n이름·아이디·프로필은 아무에게도 보이지 않아요.', ' will be shown as where you posted from.\nYour name, ID and profile are never shown.', ' から投稿したと表示されます。\n名前・ID・プロフィールは誰にも表示されません。')}
            </Txt>
          </View>

          <View style={{ gap: 8 }}>
            <Txt weight="title" size={23} nativeID="worryLabel" accessibilityRole="header">
              {tr('요즘 무엇이 마음을 무겁게 하나요?', 'What has been weighing on you lately?', '最近、何が心を重くしていますか？')}
            </Txt>
            <TextInput
              accessibilityLabelledBy="worryLabel"
              accessibilityLabel={tr('걱정 입력', 'Your worry', '心配を入力')}
              multiline
              maxLength={MAX}
              value={text}
              onChangeText={(v) => app.setDraft({ ...draft, text: v })}
              placeholder={tr('편하게 적어 보세요', 'Write freely', '気楽に書いてみてください')}
              placeholderTextColor={colors.placeholder}
              maxFontSizeMultiplier={1.6}
              style={styles.input}
              textAlignVertical="top"
            />
            {/* 450자를 넘으면 색을 바꿔 남은 글자 수를 알려 줘요 */}
            <Txt size={12} weight={text.length >= MAX - 50 ? 'bold' : 'body'} color={text.length >= MAX - 50 ? colors.accent : colors.muted} style={{ alignSelf: 'flex-end' }}>
              {text.length >= MAX - 50 ? tr(`${MAX - text.length}자 남았어요 · `, `${MAX - text.length} left · `, `残り${MAX - text.length}文字・`) : ''}
              {text.length} / {MAX}
            </Txt>
          </View>

          <View style={{ gap: 10 }}>
            <Txt weight="bold" size={14}>
              {tr('어떤 걱정인가요? ', 'What kind of worry? ', 'どんな心配ですか？')}
              <Txt size={14} color={colors.muted}>
                {tr('(같은 걱정끼리 모아 보여 줘요)', '(similar worries are shown together)', '（同じ心配どうしでまとめて表示します）')}
              </Txt>
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TOPICS.map((tp) => (
                <Chip key={tp.id} label={tp[LANG]} on={topic === tp.id} onPress={() => app.setDraft({ ...draft, topic: tp.id })} style={{ height: 40 }} />
              ))}
            </View>
            {/* 힘든 표현이 보이면 '마음'으로 올리기를 살짝 권해요 (조용한 카드로 보이고 마음 걱정끼리 모여요) */}
            {topic !== 'mind' && looksLikeCrisis(text) && (
              <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
                {tr('마음이 많이 무거운 이야기라면 ', 'If this feels very heavy, ', 'とても重いお話なら、')}
                <Txt size={13} weight="bold" color={colors.accent} accessibilityRole="button" onPress={() => app.setDraft({ ...draft, topic: 'mind' })}>
                  {tr("'마음'으로 바꾸기", "switch to 'Feelings'", '「心」に変える')}
                </Txt>
              </Txt>
            )}
          </View>
          {!editing && (
            <View style={{ gap: 10 }}>
              <Txt weight="bold" size={14}>
                {tr('털어놓고 잊고 싶다면 ', 'Want to let it go? ', '打ち明けて忘れたいなら')}
                <Txt size={14} color={colors.muted}>
                  {tr('(정한 날이 지나면 지워져요)', '(deleted after the day you choose)', '（決めた日が過ぎると消えます）')}
                </Txt>
              </Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {EXPIRE.map((e) => (
                  <Chip key={e.label} label={e.label} on={draft.expireDays === e.days} onPress={() => app.setDraft({ ...draft, expireDays: e.days })} style={{ height: 40 }} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={{ gap: 10, paddingBottom: 8 }}>
          {waitNet && (
            <Txt size={13} color={colors.accent} style={{ textAlign: 'center', lineHeight: 20 }} accessibilityLiveRegion="polite">
              {FRIENDLY.offline} {tr('다시 연결되면 올릴지 물어볼게요.', "We'll ask to post it when you're back online.", '再びつながったら投稿するかお聞きします。')}
            </Txt>
          )}
          <Button label={sending ? tr('보내는 중…', 'Sending…', '送信中…') : editing ? tr('고치기', 'Save', '保存') : tr('훌훌 털어놓기', 'Let it out', 'そっと打ち明ける')} onPress={submit} disabled={sending || !text.trim()} style={{ height: 56 }} />
          <Txt size={12} color={colors.muted} style={{ textAlign: 'center' }}>
            {tr('힘든 표현이 있으면 올리기 전에 도움받을 곳을 먼저 알려 드려요', 'If it sounds like you are struggling, we show where to get help before posting', 'つらそうな言葉があれば、投稿前に相談先をお知らせします')}
          </Txt>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  top: { height: 52, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 14, padding: 14 },
  input: {
    height: 220,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 16,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
  },
}));
