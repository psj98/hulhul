import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api, ReportReason } from '../src/api';
import { useApp } from '../src/state';
import { Button, Sheet, Txt } from '../src/components/ui';
import { colors, themed } from '../src/theme';

const REASONS: { id: ReportReason | 'block'; title: string; desc: string }[] = [
  { id: 'danger', title: '작성자가 위험해 보여요', desc: '자해나 극단적인 생각이 걱정돼요' },
  { id: 'hate', title: '혐오·괴롭힘', desc: '누군가를 공격하거나 비하해요' },
  { id: 'privacy', title: '개인정보가 들어 있어요', desc: '이름, 연락처, 학교·회사 등' },
  { id: 'spam', title: '광고·스팸', desc: '걱정과 관계없는 글이에요' },
  { id: 'hide', title: '그냥 안 보고 싶어요', desc: '신고 없이 나에게서만 숨겨요' },
  { id: 'block', title: '이 사람 글은 모두 안 볼래요', desc: '작성자를 차단해요. 설정에서 풀 수 있어요' },
];

// 글 신고·숨기기 (아래에서 올라오는 창)
export default function Report() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pick, setPick] = useState<ReportReason | 'block'>('danger');
  const [sending, setSending] = useState(false);
  const { say } = useApp();
  // 신고하거나 숨긴 글은 나에게서 바로 사라져요. 3명이 신고하면 모두에게서 숨겨져요.
  const done = async () => {
    if (!id || sending) return;
    setSending(true);
    try {
      if (pick === 'block') await api.blockAuthor(id);
      else await api.report(id, pick);
      say(pick === 'block' ? '차단했어요. 이 사람 글은 이제 안 보여요' : pick === 'hide' ? '이 글을 숨겼어요' : '신고했어요. 이 글은 이제 보이지 않아요');
      router.back();
    } catch (e) {
      Alert.alert('보내지 못했어요', (e as Error).message);
      setSending(false);
    }
  };

  return (
    <View style={styles.root}>
      <Pressable style={{ flex: 1 }} accessibilityLabel="닫기" onPress={() => router.back()} />
      <Sheet accessibilityViewIsModal>
        <View style={{ gap: 4 }}>
          <Txt weight="title" size={22} color={colors.sheetText} accessibilityRole="header">
            이 글이 어떤가요?
          </Txt>
          <Txt size={13} color={colors.sheetMuted}>
            신고한 사람은 작성자에게 알려지지 않아요.
          </Txt>
        </View>
        <View style={{ gap: 8 }}>
          {REASONS.map((r) => {
            const on = pick === r.id;
            return (
              <Pressable
                key={r.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setPick(r.id)}
                style={[styles.reason, on && { borderColor: colors.sheetText, backgroundColor: colors.sheetPick }]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" color={colors.sheetText}>
                    {r.title}
                  </Txt>
                  <Txt size={12} color={colors.sheetMuted}>
                    {r.desc}
                  </Txt>
                </View>
                <View style={[styles.radio, on && { borderWidth: 6, borderColor: colors.sheetText }]} />
              </Pressable>
            );
          })}
        </View>
        {pick === 'danger' && (
          <View style={styles.warn}>
            <Txt size={13} color={colors.warnText} style={{ lineHeight: 20 }}>
              신고가 기록되고 이 글은 나에게서 숨겨져요. 3명 이상 신고하면 모두에게서 숨겨져요.
            </Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="취소" variant="outlineDark" style={{ flex: 1 }} onPress={() => router.back()} />
          <Button label={pick === 'block' ? '차단하기' : pick === 'hide' ? '숨기기' : '신고하기'} variant="dark" style={{ flex: 1.3 }} onPress={done} />
        </View>
      </Sheet>
    </View>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.overlay },
  reason: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.sheetLine },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.radio },
  warn: { backgroundColor: colors.warnBg, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 },
}));
