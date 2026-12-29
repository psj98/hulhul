import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FRIENDLY } from '../src/api';
import { Button, Chip, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName, TOPICS } from '../src/data/mock';
import { looksLikeCrisis } from '../src/safety';
import { useApp } from '../src/state';
import { colors, fonts, themed } from '../src/theme';

const MAX = 500;
const EXPIRE = [
  { days: null, label: '계속 두기' },
  { days: 1, label: '하루 뒤' },
  { days: 7, label: '7일 뒤' },
  { days: 30, label: '30일 뒤' },
];

// 털어놓기 (익명)
export default function Write() {
  const app = useApp();
  const { draft } = app;
  const { text, topic } = draft;
  const editing = !!draft.editId;
  const country = countryName(app.country);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!text.trim() || sending) return;
    // 힘든 표현이 보이면 올리기 전에 도움받을 곳부터 보여 줘요
    if (looksLikeCrisis(text)) return router.push('/crisis');
    setSending(true);
    try {
      await app.publishDraft();
      if (editing) {
        app.say('고쳤어요');
        router.back();
      } else router.replace('/posted');
    } catch (e) {
      const msg = (e as Error).message;
      const banned = msg === FRIENDLY.banned; // 정지됐으면 이의 제기할 곳(문의하기)을 같이 알려 줘요
      // 웹에서는 Alert 가 안 떠서 브라우저 알림으로
      if (Platform.OS === 'web') banned ? window.confirm(msg + '\n\n문의하기로 갈까요?') && router.push('/contact') : window.alert(msg);
      else Alert.alert('올리지 못했어요', msg, banned ? [{ text: '닫기', style: 'cancel' }, { text: '문의하기', onPress: () => router.push('/contact') }] : undefined);
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <IconButton
            label="닫기"
            onPress={() => {
              if (editing) app.setDraft({ text: '', topic, expireDays: null }); // 고치다 닫으면 새 글 칸을 비워 둬요
              router.canGoBack() ? router.back() : router.replace('/world');
            }} style={{ marginLeft: -12 }}>
            <Icon name="close" />
          </IconButton>
          <Txt weight="bold" size={16}>
            {editing ? '걱정 고치기' : '털어놓기'}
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
              에서 올리는 걸로 표시돼요.{'\n'}이름·아이디·프로필은 아무에게도 보이지 않아요.
            </Txt>
          </View>

          <View style={{ gap: 8 }}>
            <Txt weight="title" size={23} nativeID="worryLabel" accessibilityRole="header">
              요즘 무엇이 마음을 무겁게 하나요?
            </Txt>
            <TextInput
              accessibilityLabelledBy="worryLabel"
              accessibilityLabel="걱정 입력"
              multiline
              maxLength={MAX}
              value={text}
              onChangeText={(v) => app.setDraft({ ...draft, text: v })}
              placeholder="편하게 적어 보세요"
              placeholderTextColor={colors.placeholder}
              maxFontSizeMultiplier={1.6}
              style={styles.input}
              textAlignVertical="top"
            />
            {/* 450자를 넘으면 색을 바꿔 남은 글자 수를 알려 줘요 */}
            <Txt size={12} weight={text.length >= MAX - 50 ? 'bold' : 'body'} color={text.length >= MAX - 50 ? colors.accent : colors.muted} style={{ alignSelf: 'flex-end' }}>
              {text.length >= MAX - 50 ? `${MAX - text.length}자 남았어요 · ` : ''}
              {text.length} / {MAX}
            </Txt>
          </View>

          <View style={{ gap: 10 }}>
            <Txt weight="bold" size={14}>
              어떤 걱정인가요?{' '}
              <Txt size={14} color={colors.muted}>
                (같은 걱정끼리 모아 보여 줘요)
              </Txt>
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TOPICS.map((tp) => (
                <Chip key={tp.id} label={tp.ko} on={topic === tp.id} onPress={() => app.setDraft({ ...draft, topic: tp.id })} style={{ height: 40 }} />
              ))}
            </View>
            {/* 힘든 표현이 보이면 '마음'으로 올리기를 살짝 권해요 (조용한 카드로 보이고 마음 걱정끼리 모여요) */}
            {topic !== 'mind' && looksLikeCrisis(text) && (
              <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
                마음이 많이 무거운 이야기라면{' '}
                <Txt size={13} weight="bold" color={colors.accent} accessibilityRole="button" onPress={() => app.setDraft({ ...draft, topic: 'mind' })}>
                  '마음'으로 바꾸기
                </Txt>
              </Txt>
            )}
          </View>
          {!editing && (
            <View style={{ gap: 10 }}>
              <Txt weight="bold" size={14}>
                털어놓고 잊고 싶다면{' '}
                <Txt size={14} color={colors.muted}>
                  (정한 날이 지나면 지워져요)
                </Txt>
              </Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {EXPIRE.map((e) => (
                  <Chip key={e.label} label={e.days ? `${e.label} 사라지기` : e.label} on={draft.expireDays === e.days} onPress={() => app.setDraft({ ...draft, expireDays: e.days })} style={{ height: 40 }} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={{ gap: 10, paddingBottom: 8 }}>
          <Button label={sending ? '보내는 중…' : editing ? '고치기' : '훌훌 털어놓기'} onPress={submit} style={{ height: 56, opacity: sending || !text.trim() ? 0.6 : 1 }} />
          <Txt size={12} color={colors.muted} style={{ textAlign: 'center' }}>
            힘든 표현이 있으면 올리기 전에 도움받을 곳을 먼저 알려 드려요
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
