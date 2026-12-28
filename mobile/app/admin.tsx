import { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminReport, api, minutesAgo, supabase } from '../src/api';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { countryName } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

const REASON: Record<string, string> = { danger: '위험해 보임', hate: '혐오·괴롭힘', privacy: '개인정보', spam: '광고·스팸' };
const ago = (iso: string) => {
  const m = minutesAgo(iso);
  return m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`;
};

// 운영자 화면: 신고된 글을 보고 숨기거나 되살려요. 세계 지도 화면의 HULHUL 글자를 길게 누르면 열려요.
export default function Admin() {
  const [state, setState] = useState<
    { kind: 'loading' } | { kind: 'denied'; myId: string } | { kind: 'error'; msg: string } | { kind: 'ok'; rows: AdminReport[]; feedback: { id: string; body: string; created_at: string }[] }
  >({ kind: 'loading' });

  const { ready } = useApp();
  const load = useCallback(async () => {
    if (!ready) return; // 익명 로그인이 끝나야 운영자인지 물어볼 수 있어요
    try {
      if (!(await api.isAdmin())) {
        const { data } = await supabase.auth.getUser();
        return setState({ kind: 'denied', myId: data.user?.id ?? '' });
      }
      const [rows, feedback] = await Promise.all([api.adminReports(), api.adminFeedback()]);
      setState({ kind: 'ok', rows, feedback });
    } catch (e) {
      setState({ kind: 'error', msg: (e as Error).message });
    }
  }, [ready]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggle = async (r: AdminReport) => {
    try {
      await api.adminSetHidden(r.id, !r.hidden);
      await load();
    } catch (e) {
      Alert.alert('바꾸지 못했어요', (e as Error).message);
    }
  };

  const ban = (r: AdminReport) => {
    const go = async () => {
      try {
        const n = await api.adminBanAuthor(r.id);
        Alert.alert('정지했어요', `이 사람은 더 글을 못 올리고, 글 ${n}개를 숨겼어요.`);
        await load();
      } catch (e) {
        Alert.alert('정지하지 못했어요', (e as Error).message);
      }
    };
    const msg = '이 글을 쓴 사람이 더는 글을 못 올리고, 그 사람 글이 모두 숨겨져요.';
    if (Platform.OS === 'web') return window.confirm(msg) && go();
    Alert.alert('작성자를 정지할까요?', msg, [{ text: '취소', style: 'cancel' }, { text: '정지', style: 'destructive', onPress: go }]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <IconButton label="뒤로" onPress={() => router.back()} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={22} accessibilityRole="header">
          신고된 글
        </Txt>
      </View>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
        {state.kind === 'loading' && <Txt color={colors.muted}>불러오는 중…</Txt>}
        {state.kind === 'error' && <Txt color={colors.accent}>불러오지 못했어요: {state.msg}</Txt>}
        {state.kind === 'denied' && (
          <View style={styles.card}>
            <Txt weight="bold">운영자만 볼 수 있어요</Txt>
            <Txt size={13} color={colors.muted} style={{ lineHeight: 20 }}>
              이 기기를 운영자로 등록하려면 Supabase SQL 편집기에서 아래를 실행해요.
            </Txt>
            <Txt size={12} selectable style={styles.code}>
              insert into public.admins values ('{state.myId}');
            </Txt>
          </View>
        )}
        {state.kind === 'ok' && state.rows.length === 0 && <Txt color={colors.muted}>신고된 글이 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.rows.map((r) => (
            <View key={r.id} style={[styles.card, r.hidden && { opacity: 0.6 }]}>
              <Txt size={12} color={colors.muted}>
                {countryName(r.country)} · 신고 {r.reports}건 · {r.reasons.map((x) => REASON[x] ?? x).join(', ')} · {ago(r.last_report)}
              </Txt>
              <Txt style={{ lineHeight: 23 }}>{r.body}</Txt>
              <Button
                label={r.hidden ? '숨김 풀기' : '모두에게서 숨기기'}
                variant={r.hidden ? 'outline' : 'accent'}
                onPress={() => toggle(r)}
                style={{ alignSelf: 'flex-start', height: 38, borderRadius: 999, paddingHorizontal: 14 }}
              />
              <Button label="작성자 정지" variant="outline" onPress={() => ban(r)} style={{ alignSelf: 'flex-start', height: 38, borderRadius: 999, paddingHorizontal: 14 }} />
            </View>
          ))}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            받은 문의
          </Txt>
        )}
        {state.kind === 'ok' && state.feedback.length === 0 && <Txt color={colors.muted}>받은 문의가 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.feedback.map((f) => (
            <View key={f.id} style={styles.card}>
              <Txt size={12} color={colors.muted}>
                {ago(f.created_at)}
              </Txt>
              <Txt selectable style={{ lineHeight: 23 }}>
                {f.body}
              </Txt>
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 16, padding: 16, gap: 10 },
  code: { fontFamily: 'monospace', backgroundColor: colors.bg, padding: 10, borderRadius: 8, color: colors.text },
}));
