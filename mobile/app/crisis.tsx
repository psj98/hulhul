import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, View, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName, HELPLINE_FINDER, HELPLINES } from '../src/data/mock';
import { useApp } from '../src/state';
import { api } from '../src/api';
import { colors, themed } from '../src/theme';
import { tr } from '../src/i18n';

// 위기 글 대응: 내 나라 상담 연락처를 맨 위에 보여 줘요.
export default function Crisis() {
  const app = useApp();
  const lines = HELPLINES[app.country] ?? [];
  const others = Object.entries(HELPLINES).filter(([code]) => code !== app.country);
  const [sending, setSending] = useState(false);
  // 몇 번 떴고 무엇을 눌렀는지 숫자만 세요 (위기 감지가 맞게 잡는지 보려고)
  useEffect(() => void api.logCrisis('shown'), []);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, paddingBottom: 24 }}>
        <IconButton label={tr('뒤로', 'Back', '戻る')} onPress={() => router.back()} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>

        {/* 캐릭터·귀여운 글씨 없이, 차분한 청회색과 보통 글씨만 */}
        <View style={{ gap: 10 }}>
          <Txt weight="bold" size={23} style={{ lineHeight: 34 }} accessibilityRole="header">
            {tr('지금 많이 힘드시군요.\n혼자 견디지 않아도 돼요.', "It sounds like things are really hard right now.\nYou don't have to go through it alone.", '今とてもつらいのですね。\nひとりで耐えなくて大丈夫です。')}
          </Txt>
          <Txt size={14.5} color={colors.muted} style={{ lineHeight: 24 }}>
            {tr('지금 바로 이야기를 들어 줄 사람이 있어요. 전화는 무료이고, 통화 내용은 비밀이 지켜져요.', 'There are people ready to listen right now. Calls are free and confidential.', '今すぐ話を聞いてくれる人がいます。電話は無料で、内容は秘密にされます。')}
          </Txt>
        </View>

        <View style={{ gap: 10 }}>
          <Txt weight="bold" size={13} color={colors.muted}>
            {countryName(app.country)}
          </Txt>
          {lines.length === 0 && (
            <Pressable accessibilityRole="link" onPress={() => (api.logCrisis('called'), Linking.openURL(HELPLINE_FINDER))} style={styles.line}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="bold">{tr('내 나라 상담 전화 찾기', 'Find a helpline in your country', '自分の国の相談窓口を探す')}</Txt>
                <Txt size={13} color={colors.muted}>
                  {tr('findahelpline.com · 지금 위험하다면 그 나라 응급 번호로 전화해요', 'findahelpline.com · if you are in danger now, call your local emergency number', 'findahelpline.com・今危ないなら、その国の緊急番号に電話してください')}
                </Txt>
              </View>
            </Pressable>
          )}
          {lines.map((l, i) => (
            <View key={l.number} style={styles.line}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="bold">{l.name}</Txt>
                <Txt size={13} color={colors.muted}>
                  {l.number} · {l.note}
                </Txt>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tr(`${l.name} ${l.number} 전화하기`, `Call ${l.name} ${l.number}`, `${l.name} ${l.number}に電話`)}
                onPress={() => (api.logCrisis('called'), Linking.openURL(`tel:${l.tel}`))}
                style={[styles.call, { backgroundColor: i === 0 ? colors.calm : colors.land }]}
              >
                <Txt weight="bold" size={15} color={i === 0 ? colors.onCalm : colors.text}>
                  {l.number}
                </Txt>
              </Pressable>
            </View>
          ))}
        </View>

        <View style={{ gap: 6 }}>
          <Txt weight="bold" size={13} color={colors.muted}>
            {tr('다른 나라에 있다면', 'If you are in another country', 'ほかの国にいるなら')}
          </Txt>
          <View style={styles.grid}>
            {others.map(([code, [o]]) => (
              <View key={code} style={styles.mini}>
                <Txt size={13}>
                  <Txt weight="bold" size={13}>
                    {code}
                  </Txt>{' '}
                  · {o.number}
                </Txt>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <Button label={tr('글 고치기', 'Edit post', '投稿を編集')} variant="outline" style={{ flex: 1 }} onPress={() => (api.logCrisis('edited'), router.back())} />
        <Button
          label={sending ? tr('올리는 중…', 'Posting…', '投稿中…') : tr('그래도 올릴게요', 'Post anyway', 'このまま投稿')}
          variant="outline"
          style={{ flex: 1 }}
          onPress={async () => {
            if (sending) return;
            setSending(true);
            const editing = !!app.draft.editId;
            try {
              await app.publishDraft();
              api.logCrisis('posted');
              if (editing) app.say(tr('고쳤어요', 'Updated', '編集しました'));
              router.replace(editing ? '/me' : '/posted');
            } catch (e) {
              // 웹에서는 Alert 가 안 떠서 브라우저 알림으로
              if (Platform.OS === 'web') window.alert((e as Error).message);
              else Alert.alert(tr('올리지 못했어요', "Couldn't post", '投稿できませんでした'), (e as Error).message);
            } finally {
              setSending(false);
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  actions: { flexDirection: 'row', gap: 10, paddingTop: 12, paddingBottom: 8, borderTopWidth: 1, borderTopColor: colors.line },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16 },
  call: { height: 44, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mini: { width: '48%', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 },
}));
