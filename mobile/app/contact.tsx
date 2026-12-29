import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';
import { tr } from '../src/i18n';

// 문의하기: 익명이라 답장은 못 받아요. 운영자 화면에서 읽어요.
export default function Contact() {
  const { say } = useApp();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await api.sendFeedback(text);
      say(tr('보냈어요. 고마워요', 'Sent. Thank you', '送信しました。ありがとうございます'));
      router.back();
    } catch (e) {
      Alert.alert(tr('보내지 못했어요', "Couldn't send", '送信できませんでした'), (e as Error).message);
      setSending(false);
    }
  };
  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1, gap: 12 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <IconButton label={tr('뒤로', 'Back', '戻る')} onPress={() => router.back()} style={{ marginLeft: -12 }}>
            <Icon name="back" />
          </IconButton>
          <Txt weight="title" size={22} accessibilityRole="header">
            {tr('문의하기', 'Contact', 'お問い合わせ')}
          </Txt>
        </View>
        <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
          {tr('익명이라 답장은 드릴 수 없어요. 고친 내용은 앱 업데이트로 알려 드릴게요.', "Since you're anonymous, we can't reply. Fixes will come in app updates.", '匿名のため返信はできません。改善はアプリのアップデートでお知らせします。')}
        </Txt>
        <TextInput
          accessibilityLabel={tr('문의 내용', 'Message', 'お問い合わせ内容')}
          value={text}
          onChangeText={setText}
          maxLength={2000}
          multiline
          placeholder={tr('불편한 점, 바라는 점, 정지 해제 요청…', 'Problems, ideas, suspension appeals…', 'ご不便な点、ご要望、停止解除の依頼…')}
          placeholderTextColor={colors.placeholder}
          style={styles.input}
        />
        <Button label={sending ? tr('보내는 중…', 'Sending…', '送信中…') : tr('보내기', 'Send', '送信')} variant="accent" onPress={send} style={!text.trim() ? { opacity: 0.5 } : undefined} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, paddingBottom: 16 },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, padding: 16, color: colors.text, fontSize: 16, textAlignVertical: 'top' },
}));
