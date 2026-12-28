import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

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
      say('보냈어요. 고마워요');
      router.back();
    } catch (e) {
      Alert.alert('보내지 못했어요', (e as Error).message);
      setSending(false);
    }
  };
  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1, gap: 12 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <IconButton label="뒤로" onPress={() => router.back()} style={{ marginLeft: -12 }}>
            <Icon name="back" />
          </IconButton>
          <Txt weight="title" size={22} accessibilityRole="header">
            문의하기
          </Txt>
        </View>
        <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
          익명이라 답장은 드릴 수 없어요. 고친 내용은 앱 업데이트로 알려 드릴게요.
        </Txt>
        <TextInput
          accessibilityLabel="문의 내용"
          value={text}
          onChangeText={setText}
          maxLength={2000}
          multiline
          placeholder="불편한 점, 바라는 점, 정지 해제 요청…"
          placeholderTextColor={colors.placeholder}
          style={styles.input}
        />
        <Button label={sending ? '보내는 중…' : '보내기'} variant="accent" onPress={send} style={!text.trim() ? { opacity: 0.5 } : undefined} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, paddingBottom: 16 },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, padding: 16, color: colors.text, fontSize: 16, textAlignVertical: 'top' },
}));
