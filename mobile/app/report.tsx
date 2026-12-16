import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Sheet, Txt } from '../src/components/ui';
import { colors } from '../src/theme';

const REASONS = [
  { id: 'danger', title: '작성자가 위험해 보여요', desc: '자해나 극단적인 생각이 걱정돼요' },
  { id: 'hate', title: '혐오·괴롭힘', desc: '누군가를 공격하거나 비하해요' },
  { id: 'privacy', title: '개인정보가 들어 있어요', desc: '이름, 연락처, 학교·회사 등' },
  { id: 'spam', title: '광고·스팸', desc: '걱정과 관계없는 글이에요' },
  { id: 'hide', title: '그냥 안 보고 싶어요', desc: '신고 없이 나에게서만 숨겨요' },
];

// 글 신고·숨기기 (아래에서 올라오는 창)
export default function Report() {
  const [pick, setPick] = useState('danger');
  // TODO: 서버가 생기면 신고 내용을 보내요. 지금은 창만 닫아요.
  const done = () => router.back();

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
                style={[styles.reason, on && { borderColor: colors.sheetText, backgroundColor: '#FFFFFF' }]}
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
              작성자에게 상담 연락처를 한 번 더 보여 주고, 운영팀이 먼저 확인해요.
            </Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="취소" variant="outlineDark" style={{ flex: 1 }} onPress={() => router.back()} />
          <Button label={pick === 'hide' ? '숨기기' : '신고하기'} variant="dark" style={{ flex: 1.3 }} onPress={done} />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'rgba(6,7,18,0.6)' },
  reason: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.sheetLine },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#A9A396' },
  warn: { backgroundColor: colors.warnBg, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 },
});
