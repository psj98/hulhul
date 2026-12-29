import { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminReport, api, minutesAgo, supabase } from '../src/api';
import { Button, Icon, IconButton, Txt, Skeleton } from '../src/components/ui';
import { countryName } from '../src/data/mock';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';

const REASON: Record<string, string> = { danger: '위험해 보임', hate: '혐오·괴롭힘', privacy: '개인정보', spam: '광고·스팸' };
const STATS: [string, string][] = [
  ['posts_today', '오늘 글'],
  ['reactions_today', '오늘 공감'],
  ['writers_week', '이번 주 글쓴이'],
  ['active_week', '이번 주 사용자'],
  ['open_reports', '처리할 신고'],
  ['errors_today', '오늘 오류'],
  ['posts_total', '전체 글'],
  ['resolved_total', '해결된 글'],
];
const ago = (iso: string) => {
  const m = minutesAgo(iso);
  return m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`;
};

// 운영자 화면: 신고된 글을 보고 숨기거나 되살려요. 세계 지도 화면의 HULHUL 글자를 길게 누르면 열려요.
export default function Admin() {
  const [state, setState] = useState<
    { kind: 'loading' } | { kind: 'denied'; myId: string } | { kind: 'error'; msg: string } | { kind: 'ok'; rows: AdminReport[]; feedback: Awaited<ReturnType<typeof api.adminFeedback>>; banned: Awaited<ReturnType<typeof api.adminBanned>>; stats: Record<string, number>; errors: Awaited<ReturnType<typeof api.adminErrors>>; recent: AdminReport[]; byCountry: Awaited<ReturnType<typeof api.adminCountryStats>>; crisis: Awaited<ReturnType<typeof api.adminCrisisStats>> }
  >({ kind: 'loading' });

  const { ready } = useApp();
  const load = useCallback(async () => {
    if (!ready) return; // 익명 로그인이 끝나야 운영자인지 물어볼 수 있어요
    try {
      if (!(await api.isAdmin())) {
        const { data } = await supabase.auth.getUser();
        return setState({ kind: 'denied', myId: data.user?.id ?? '' });
      }
      const [rows, feedback, stats, errors, banned, recent, byCountry, crisis] = await Promise.all([api.adminReports(), api.adminFeedback(), api.adminStats(), api.adminErrors(), api.adminBanned(), api.adminRecentPosts(), api.adminCountryStats(), api.adminCrisisStats()]);
      setState({ kind: 'ok', rows, feedback, stats, errors, banned, recent, byCountry, crisis });
    } catch (e) {
      setState({ kind: 'error', msg: (e as Error).message });
    }
  }, [ready]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const act = async (f: () => Promise<void>) => {
    try {
      await f();
      await load();
    } catch (e) {
      Alert.alert('바꾸지 못했어요', (e as Error).message);
    }
  };
  const unban = (user: string) => {
    const msg = '다시 글을 올릴 수 있게 돼요. 정지 때 숨긴 글은 그대로 숨겨져 있어요.';
    if (Platform.OS === 'web') return window.confirm(msg) && act(() => api.adminUnban(user));
    Alert.alert('정지를 풀까요?', msg, [{ text: '취소', style: 'cancel' }, { text: '풀기', onPress: () => act(() => api.adminUnban(user)) }]);
  };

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

  // 신고된 글과 최근 글이 같은 카드를 써요
  const postCard = (r: AdminReport, meta: string) => (
            <View key={r.id} style={[styles.card, r.hidden && { opacity: 0.6 }]}>
              <Txt size={12} color={colors.muted}>
                {meta}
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
  );

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <IconButton label="뒤로" onPress={() => router.back()} style={{ marginLeft: -12 }}>
          <Icon name="back" />
        </IconButton>
        <Txt weight="title" size={22} accessibilityRole="header">
          운영자
        </Txt>
      </View>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
        {state.kind === 'loading' && <Skeleton />}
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
        {state.kind === 'ok' && (
          <View style={styles.stats}>
            {STATS.map(([k, label]) => (
              <View key={k} style={styles.stat}>
                <Txt size={12} color={colors.muted}>
                  {label}
                </Txt>
                <Txt weight="bold" size={20} color={(k === 'open_reports' || k === 'errors_today') && state.stats[k] > 0 ? colors.accent : colors.text}>
                  {Number(state.stats[k] ?? 0).toLocaleString('ko-KR')}
                </Txt>
              </View>
            ))}
          </View>
        )}
        {state.kind === 'ok' && (
          <View style={styles.card}>
            <Txt weight="bold" size={14}>
              최근 7일 위기 화면
            </Txt>
            <Txt size={14}>
              뜸 {state.crisis.shown ?? 0} · 상담 번호 누름 {state.crisis.called ?? 0} · 글 고침 {state.crisis.edited ?? 0} · 그래도 올림 {state.crisis.posted ?? 0}
            </Txt>
          </View>
        )}
        {state.kind === 'ok' && state.byCountry.length > 0 && (
          <View style={styles.card}>
            <Txt weight="bold" size={14}>
              최근 7일 나라별 글
            </Txt>
            {state.byCountry.map((c) => (
              <Txt key={c.country} size={14} color={c.reports > 0 ? colors.accent : colors.text}>
                {countryName(c.country)} · 글 {c.posts}개{c.reports > 0 ? ` · 신고 ${c.reports}건` : ''}
              </Txt>
            ))}
          </View>
        )}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            신고된 글
          </Txt>
        )}
        {state.kind === 'ok' && state.rows.length === 0 && <Txt color={colors.muted}>신고된 글이 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.rows.map((r) => postCard(r, `${countryName(r.country)} · 신고 ${r.reports}건 · ${r.reasons.map((x) => REASON[x] ?? x).join(', ')} · ${ago(r.last_report)}`))}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            최근 글 (50개)
          </Txt>
        )}
        {state.kind === 'ok' && state.recent.length === 0 && <Txt color={colors.muted}>아직 글이 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.recent.map((r) => postCard(r, `${countryName(r.country)} · ${ago(r.created_at)}${r.reports ? ` · 신고 ${r.reports}건` : ''}${r.hidden ? ' · 숨김' : ''}`))}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            받은 문의
          </Txt>
        )}
        {state.kind === 'ok' && state.feedback.length === 0 && <Txt color={colors.muted}>받은 문의가 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.feedback.map((f) => (
            <View key={f.id} style={[styles.card, f.done && { opacity: 0.55 }]}>
              <Txt size={12} color={colors.muted}>
                {ago(f.created_at)}
                {f.done ? ' · 확인함' : ''}
              </Txt>
              <Txt selectable style={{ lineHeight: 23 }}>
                {f.body}
              </Txt>
              <Button
                label={f.done ? '확인 취소' : '확인함'}
                variant="outline"
                onPress={() => act(() => api.adminFeedbackDone(f.id, !f.done))}
                style={{ alignSelf: 'flex-start', height: 36, borderRadius: 999, paddingHorizontal: 14 }}
              />
            </View>
          ))}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            정지한 사람
          </Txt>
        )}
        {state.kind === 'ok' && state.banned.length === 0 && <Txt color={colors.muted}>정지한 사람이 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.banned.map((b) => (
            <View key={b.user_id} style={styles.card}>
              <Txt size={12} color={colors.muted}>
                {ago(b.created_at)} 정지 · 글 {b.posts}개 (모두 숨김)
              </Txt>
              {b.last_body && (
                <Txt size={14} numberOfLines={2} style={{ lineHeight: 21 }}>
                  {b.last_body}
                </Txt>
              )}
              <Button
                label="정지 풀기"
                variant="outline"
                onPress={() => unban(b.user_id)}
                style={{ alignSelf: 'flex-start', height: 36, borderRadius: 999, paddingHorizontal: 14 }}
              />
            </View>
          ))}
        {state.kind === 'ok' && (
          <Txt weight="title" size={18} style={{ marginTop: 12 }} accessibilityRole="header">
            앱 오류 (최근 14일)
          </Txt>
        )}
        {state.kind === 'ok' && state.errors.length === 0 && <Txt color={colors.muted}>기록된 오류가 없어요.</Txt>}
        {state.kind === 'ok' &&
          state.errors.map((e, i) => (
            <View key={i} style={styles.card}>
              <Txt size={12} color={colors.muted}>
                {e.platform} {e.version} · {e.where_} · {e.n}번 · {ago(e.last_at)}
              </Txt>
              <Txt size={13} selectable style={{ lineHeight: 20 }}>
                {e.message}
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
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { width: '48%', flexGrow: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, gap: 2 },
  code: { fontFamily: 'monospace', backgroundColor: colors.bg, padding: 10, borderRadius: 8, color: colors.text },
}));
