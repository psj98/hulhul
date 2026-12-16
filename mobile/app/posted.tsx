import { StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { COUNTRIES, REGIONS, TOPICS } from '../src/data/mock';
import { MAPS } from '../src/data/maps';
import { useApp } from '../src/state';
import { colors } from '../src/theme';

// 털어놓은 직후: 내 나라에 불빛이 하나 더 켜져요.
export default function Posted() {
  const app = useApp();
  const mine = app.myPosts[0];
  const name = COUNTRIES[app.country]?.ko ?? app.country;
  // 내 나라 위치 (예시 데이터에 없는 나라면 대한민국 위치로 보여 줘요)
  const kr = REGIONS.asia.bubbles.find((b) => b.id === app.country) ?? REGIONS.asia.bubbles[0];
  const topic = TOPICS.find((t) => t.id === mine?.topic)?.ko ?? '';

  return (
    <SafeAreaView style={styles.root}>
      <View style={{ alignItems: 'flex-end' }}>
        <IconButton label="닫기" onPress={() => router.replace('/world')} style={{ marginRight: -12 }}>
          <Icon name="close" />
        </IconButton>
      </View>

      <View style={styles.mapBox}>
        <Svg width="100%" height="100%" viewBox={`${kr.x - 171} ${kr.y - 90} 342 180`}>
          <Path d={MAPS.asia.d} fill={colors.land} stroke={colors.bg} strokeWidth={1} />
          <Circle cx={kr.x} cy={kr.y} r={30} fill={colors.accent} fillOpacity={0.16} />
          <Circle cx={kr.x} cy={kr.y} r={18} fill={colors.accent} fillOpacity={0.32} />
          <Circle cx={kr.x} cy={kr.y} r={8} fill={colors.accent} stroke={colors.bg} strokeWidth={2} />
        </Svg>
        <View style={styles.pill}>
          <Txt weight="bold" size={12} color={colors.bg}>
            {name} {(kr.count + 1).toLocaleString('ko-KR')} (+1)
          </Txt>
        </View>
      </View>

      <View style={{ gap: 10, marginTop: 20 }}>
        <Txt weight="title" size={30} style={{ lineHeight: 40 }} accessibilityRole="header">
          훌훌,{'\n'}내려놓았어요
        </Txt>
        <Txt size={15} color={colors.muted} style={{ lineHeight: 24 }}>
          {name}에 불빛이 하나 더 켜졌어요.{'\n'}오늘 같은{' '}
          <Txt weight="bold" size={15}>
            {topic}
          </Txt>{' '}
          걱정을 털어놓은 사람이{' '}
          <Txt weight="bold" size={15} color={colors.accent}>
            128명
          </Txt>{' '}
          더 있어요.
        </Txt>
      </View>

      {mine && (
        <View style={styles.card}>
          <Txt size={12} color={colors.muted}>
            내가 털어놓은 걱정 · 방금
          </Txt>
          <Txt size={14} numberOfLines={2} style={{ lineHeight: 22 }}>
            {mine.ko}
          </Txt>
        </View>
      )}

      <View style={styles.notify}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt weight="medium">공감을 받으면 알려 드릴까요?</Txt>
          <Txt size={13} color={colors.muted}>
            하루에 한 번만 모아서 알려 드려요
          </Txt>
        </View>
        <Switch
          accessibilityLabel="공감 알림"
          value={app.notify}
          onValueChange={app.setNotify}
          trackColor={{ true: colors.accent, false: colors.border }}
          thumbColor={app.notify ? colors.bg : colors.text}
        />
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ gap: 4, paddingBottom: 8 }}>
        <Button label="비슷한 걱정 보러 가기" style={{ height: 56 }} onPress={() => router.replace({ pathname: '/country/[code]', params: { code: app.country } })} />
        <Button label="지도로 돌아가기" variant="ghost" onPress={() => router.replace('/world')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  mapBox: { height: 180, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#23264A' },
  pill: { position: 'absolute', right: 20, top: 40, backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  card: { marginTop: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, gap: 8 },
  notify: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
