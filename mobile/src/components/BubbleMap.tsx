import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bubble } from '../data/mock';
import { MAPS, MapId } from '../data/maps';
import { colors } from '../theme';
import { Txt } from './ui';

type Props = {
  map: MapId;
  bubbles: Bubble[];
  /** 지도를 그릴 화면 폭(px). 버블 좌표는 390 폭 기준이라 이 값에 맞춰 늘리거나 줄여요. */
  width: number;
  /** 지도 원본 폭에서 390 폭 좌표로 바꾸는 비율 (세계 지도는 520→390이라 0.75) */
  baseScale?: number;
  /** 큰 버블(이 반지름 이상)은 이름을 버블 안에 써요 */
  insideLabelMin?: number;
  /** 작은 버블 이름을 어디에 쓸지 */
  labelSide?: Record<string, 'left' | 'below'>;
  onPressBubble?: (b: Bubble) => void;
};

export function BubbleMap({ map, bubbles, width, baseScale = 1, insideLabelMin = 23, labelSide = {}, onPressBubble }: Props) {
  const m = MAPS[map];
  const k = width / 390; // 390 기준 좌표 → 실제 화면
  const mapW = m.width * baseScale * k;
  const mapH = m.height * baseScale * k;

  return (
    <View style={{ width, height: mapH }}>
      <Svg width={mapW} height={mapH} viewBox={`0 0 ${m.width} ${m.height}`} style={StyleSheet.absoluteFill}>
        <Path d={m.d} fill={colors.land} stroke={colors.bg} strokeWidth={map === 'world' ? 0.4 : 1} />
      </Svg>
      {bubbles.map((b) => {
        const r = b.r * k;
        const big = b.r >= insideLabelMin;
        const side = labelSide[b.id] ?? 'below';
        const numSize = b.r >= 40 ? 17 : b.r >= 29 ? 14 : b.r >= 19 ? 12 : 10;
        return (
          <View key={b.id} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${b.name} 걱정 ${b.count.toLocaleString('ko-KR')}개`}
              onPress={() => onPressBubble?.(b)}
              style={[
                styles.bubble,
                { left: b.x * k - r, top: b.y * k - r, width: r * 2, height: r * 2, borderRadius: r },
                b.hot ? styles.hot : styles.normal,
              ]}
            >
              {big && (
                <Txt weight="medium" size={11} color={b.hot ? colors.bg : colors.text}>
                  {b.name}
                </Txt>
              )}
              <Txt weight="bold" size={numSize} color={b.hot ? colors.bg : colors.text}>
                {b.count.toLocaleString('ko-KR')}
              </Txt>
            </Pressable>
            {!big && (
              <View
                pointerEvents="none"
                style={
                  side === 'left'
                    ? { position: 'absolute', right: width - (b.x * k - r - 6), top: b.y * k - 9 }
                    : { position: 'absolute', left: b.x * k - 50, width: 100, top: b.y * k + r + 3, alignItems: 'center' }
                }
              >
                <Txt size={11} color={colors.label}>
                  {b.name}
                </Txt>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  hot: {
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  normal: { backgroundColor: colors.accentSoft, borderWidth: 1.5, borderColor: colors.accent },
});
