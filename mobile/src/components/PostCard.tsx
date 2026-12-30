import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { FeedPost, minutesAgo, Reaction, REACTIONS } from '../api';
export { applyReaction } from '../reaction';
import { CodeBadge, Icon, IconButton, Txt } from './ui';
import { Lang, TOPICS } from '../data/mock';
import { FEED_T, LOCALE } from '../feedText';
import { isHeavy } from '../safety';
import { colors, themed } from '../theme';
import { Mongle } from './Mongle';

// shortcut: 앱 안 번역이 아니라 Google 번역 페이지를 열어요 (글이 Google로 가요). 번역 API 키를 받으면 서버 함수로 바꿔요.
const translateUrl = (text: string, to: string) =>
  `https://translate.google.com/?sl=auto&tl=${to}&text=${encodeURIComponent(text)}&op=translate`;

const ICON: Record<Reaction, 'heart' | 'sun' | 'hug'> = { metoo: 'heart', cheer: 'sun', hug: 'hug' };

export function PostCard({ p, lang, onReact, showCountry }: { p: FeedPost; lang: Lang; onReact: (k: Reaction) => void; showCountry?: boolean }) {
  const t = FEED_T[lang];
  const topic = TOPICS.find((x) => x.id === p.topic)!;
  const heavy = isHeavy(p);
  // 무거운 글은 공감을 "곁에 있어요" 하나로만 (hug 로 저장). 나머지 공감 수도 합쳐서 보여 줘요.
  const kinds: Reaction[] = heavy ? ['hug'] : REACTIONS;
  const total = REACTIONS.reduce((a, k) => a + (p.reactions[k] ?? 0), 0);
  return (
    <View style={[styles.card, heavy && styles.heavy]}>
      <View style={styles.top}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {showCountry && p.country && <CodeBadge code={p.country} />}
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t.seeTopic(topic[lang])}
            onPress={() => router.push({ pathname: '/topic/[id]', params: { id: p.topic } })}
            style={styles.tag}
          >
            <Txt weight="medium" size={12} color={colors.textSoft}>
              {topic[lang]}
            </Txt>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Txt size={12} color={colors.muted}>
            {t.anon} · {t.ago(minutesAgo(p.created_at))}
          </Txt>
          <IconButton label={t.report} onPress={() => router.push({ pathname: '/report', params: { id: p.id } })} style={{ width: 36, height: 32, marginRight: -10 }}>
            <Icon name="more" size={18} color={colors.muted} />
          </IconButton>
        </View>
      </View>
      <Txt size={15} style={{ lineHeight: 25 }}>
        {p.body}
      </Txt>
      {p.lang !== lang && (
        <Txt
          size={13}
          color={colors.muted}
          accessibilityRole="link"
          onPress={() => Linking.openURL(translateUrl(p.body, lang))}
          style={{ textDecorationLine: 'underline', marginTop: -4 }}
        >
          {t.translate}
        </Txt>
      )}
      <View style={styles.reacts}>
        {kinds.map((k) => {
          const on = heavy ? !!p.my_reaction : p.my_reaction === k;
          const n = heavy ? total : p.reactions[k] ?? 0;
          const label = heavy ? t.stay : t.react[k];
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              disabled={p.mine}
              accessibilityState={{ selected: on, disabled: p.mine }}
              accessibilityLabel={`${label} ${n}`}
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
                onReact(heavy && p.my_reaction ? p.my_reaction : k);
              }}
              style={({ pressed }) => [styles.react, on && styles.reactOn, p.mine && { opacity: 0.5 }, pressed && { opacity: 0.8 }]}
            >
              {heavy ? <Mongle mood="calm" size={22} /> : <Icon name={ICON[k]} size={15} color={on ? colors.bg : colors.textSoft} />}
              <Txt weight="medium" size={12} color={on ? colors.bg : colors.textSoft}>
                {label}
                {n > 0 ? ` ${n.toLocaleString(LOCALE[lang])}` : ''}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themed(() => ({
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { backgroundColor: colors.land, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  reacts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  react: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  reactOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  heavy: { backgroundColor: colors.sheetQuote, borderColor: colors.sheetQuote },
}));
