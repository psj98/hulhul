import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, View, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName, HELPLINE_FINDER, HELPLINES } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

// 위기 글 대응: 내 나라 상담 연락처를 맨 위에 보여 줘요.
export default function Crisis() {
  const app = useApp();
  const lines = HELPLINES[app.country] ?? [];
  const others = Object.entries(HELPLINES).filter(([code]) => code !== app.country);
  const [sending, setSending] = useState(false);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, paddingBottom: 24 }}>
        <IconButton label="뒤로" onPress={() => router.back()} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>

        <View style={{ gap: 10 }}>
          <View style={styles.heart}>
            <Icon name="heart" size={26} color={colors.bg} />
          </View>
          <Txt weight="title" size={27} style={{ lineHeight: 38 }} accessibilityRole="header">
            혼자 견디지 않아도 돼요
          </Txt>
          <Txt size={15} color={colors.muted} style={{ lineHeight: 24 }}>
            많이 힘드신 것 같아요. 지금 바로 이야기를 들어 줄 사람이 있어요. 전화는 무료이고 24시간 열려 있어요.
          </Txt>
        </View>

        <View style={{ gap: 10 }}>
          <Txt weight="bold" size={13} color={colors.muted}>
            {countryName(app.country)}
          </Txt>
          {lines.length === 0 && (
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(HELPLINE_FINDER)} style={styles.line}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="bold">내 나라 상담 전화 찾기</Txt>
                <Txt size={13} color={colors.muted}>
                  findahelpline.com · 지금 위험하다면 그 나라 응급 번호로 전화해요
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
                accessibilityLabel={`${l.name} ${l.number} 전화하기`}
                onPress={() => Linking.openURL(`tel:${l.tel}`)}
                style={[styles.call, { backgroundColor: i === 0 ? colors.accent : colors.land }]}
              >
                <Txt weight="bold" size={14} color={i === 0 ? colors.bg : colors.text}>
                  전화하기
                </Txt>
              </Pressable>
            </View>
          ))}
        </View>

        <View style={{ gap: 6 }}>
          <Txt weight="bold" size={13} color={colors.muted}>
            다른 나라에 있다면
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
        <Button label="글 고치기" variant="outline" style={{ flex: 1 }} onPress={() => router.back()} />
        <Button
          label={sending ? '올리는 중…' : '그래도 올리기'}
          style={{ flex: 1 }}
          onPress={async () => {
            if (sending) return;
            setSending(true);
            const editing = !!app.draft.editId;
            try {
              await app.publishDraft();
              if (editing) app.say('고쳤어요');
              router.replace(editing ? '/me' : '/posted');
            } catch (e) {
              // 웹에서는 Alert 가 안 떠서 브라우저 알림으로
      if (Platform.OS === 'web') window.alert((e as Error).message);
      else Alert.alert('올리지 못했어요', (e as Error).message);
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
  heart: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16 },
  call: { height: 44, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mini: { width: '48%', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 },
}));
