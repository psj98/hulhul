import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api, ReportReason } from '../src/api';
import { useApp } from '../src/state';
import { Button, Sheet, Txt } from '../src/components/ui';
import { colors, themed } from '../src/theme';
import { tr } from '../src/i18n';

const REASONS: { id: ReportReason | 'block'; title: string; desc: string }[] = [
  { id: 'danger', title: tr('작성자가 위험해 보여요', 'The writer seems at risk', '投稿者が危険な状態に見える'), desc: tr('자해나 극단적인 생각이 걱정돼요', "I'm worried about self-harm or suicidal thoughts", '自傷や極端な考えが心配です') },
  { id: 'hate', title: tr('혐오·괴롭힘', 'Hate or harassment', 'ヘイト・嫌がらせ'), desc: tr('누군가를 공격하거나 비하해요', 'Attacks or demeans someone', '誰かを攻撃したり見下したりしています') },
  { id: 'privacy', title: tr('개인정보가 들어 있어요', 'Contains personal info', '個人情報が含まれている'), desc: tr('이름, 연락처, 학교·회사 등', 'Names, contact details, school or workplace', '名前、連絡先、学校・会社など') },
  { id: 'spam', title: tr('광고·스팸', 'Ads or spam', '広告・スパム'), desc: tr('걱정과 관계없는 글이에요', 'Not about a worry', '心配と関係のない投稿です') },
  { id: 'hide', title: tr('그냥 안 보고 싶어요', "I just don't want to see it", 'ただ見たくない'), desc: tr('신고 없이 나에게서만 숨겨요', 'Hide it just for me, without reporting', '通報せず自分にだけ非表示にします') },
  { id: 'block', title: tr('이 사람 글은 모두 안 볼래요', 'Hide all posts from this person', 'この人の投稿はすべて見ない'), desc: tr('작성자를 차단해요. 설정에서 풀 수 있어요', 'Blocks the writer. You can undo this in Settings', '投稿者をブロックします。設定で解除できます') },
];

// 글 신고·숨기기 (아래에서 올라오는 창)
export default function Report() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pick, setPick] = useState<ReportReason | 'block' | null>(null); // 미리 골라 두면 그냥 눌러도 '위험' 신고가 돼서, 직접 고르게 해요
  const [sending, setSending] = useState(false);
  const { say } = useApp();
  // 신고하거나 숨긴 글은 나에게서 바로 사라져요. 3명이 신고하면 모두에게서 숨겨져요.
  const done = async () => {
    if (!id || sending || !pick) return;
    setSending(true);
    try {
      if (pick === 'block') await api.blockAuthor(id);
      else await api.report(id, pick);
      say(pick === 'block' ? tr('차단했어요. 이 사람 글은 이제 안 보여요', "Blocked. You won't see their posts now", 'ブロックしました。この人の投稿はもう表示されません') : pick === 'hide' ? tr('이 글을 숨겼어요', 'Post hidden', 'この投稿を非表示にしました') : tr('신고했어요. 이 글은 이제 보이지 않아요', "Reported. You won't see this post now", '通報しました。この投稿はもう表示されません'));
      router.back();
    } catch (e) {
      Alert.alert(tr('보내지 못했어요', "Couldn't send", '送信できませんでした'), (e as Error).message);
      setSending(false);
    }
  };

  return (
    <View style={styles.root}>
      <Pressable style={{ flex: 1 }} accessibilityLabel={tr('닫기', 'Close', '閉じる')} onPress={() => router.back()} />
      <Sheet accessibilityViewIsModal>
        <View style={{ gap: 4 }}>
          <Txt weight="title" size={22} color={colors.sheetText} accessibilityRole="header">
            {tr('이 글이 어떤가요?', "What's wrong with this post?", 'この投稿について')}
          </Txt>
          <Txt size={13} color={colors.sheetMuted}>
            {tr('신고한 사람은 작성자에게 알려지지 않아요.', "The writer won't know who reported.", '通報した人が投稿者に知られることはありません。')}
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
        {pick && pick !== 'hide' && pick !== 'block' && (
          <View style={styles.warn}>
            <Txt size={13} color={colors.warnText} style={{ lineHeight: 20 }}>
              {tr('신고가 기록되고 이 글은 나에게서 숨겨져요. 여러 사람이 신고하면 운영자가 확인하기 전까지 모두에게서 숨겨져요.', 'Your report is recorded and the post is hidden for you. If several people report it, it is hidden from everyone until reviewed.', '通報が記録され、この投稿はあなたに非表示になります。複数の人が通報すると、運営者が確認するまで全員に非表示になります。')}
            </Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label={tr('취소', 'Cancel', 'キャンセル')} variant="outlineDark" style={{ flex: 1 }} onPress={() => router.back()} />
          <Button label={pick === 'block' ? tr('차단하기', 'Block', 'ブロック') : pick === 'hide' ? tr('숨기기', 'Hide', '非表示') : tr('신고하기', 'Report', '通報する')} variant="dark" style={[{ flex: 1.3 }, !pick && { opacity: 0.4 }]} onPress={done} />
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
