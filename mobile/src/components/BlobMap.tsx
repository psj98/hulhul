import { Animated, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bubble } from '../data/mock';
import { colors } from '../theme';
import { useDive } from './Dive';
import { Mongle } from './Mongle';
import { Txt } from './ui';
import { tr } from '../i18n';

// 세계를 대륙 덩어리로 보여 줘요 (지도 모양 대신 대략적인 자리). 좌표는 340×300 기준.
const SPOT: Record<string, { x: number; y: number; turn: number; color: number }> = {
  NA: { x: 82, y: 88, turn: -8, color: 0 },
  SA: { x: 112, y: 222, turn: 14, color: 1 },
  EU: { x: 178, y: 66, turn: 22, color: 2 },
  AF: { x: 188, y: 188, turn: -16, color: 3 },
  AS: { x: 268, y: 118, turn: 6, color: 4 },
  OC: { x: 288, y: 240, turn: -24, color: 5 },
};
const BLOB = 'M8 40c-6-14 2-34 22-34s30 18 24 32-40 16-46 2z'; // 몽글이와 같은 덩어리 모양 (60×50)

/** 대륙 덩어리 지도. 누르면 그 덩어리 쪽으로 확대되며 들어가요. */
export function BlobMap({ width, bubbles, onOpen }: { width: number; bubbles: Bubble[]; onOpen: (b: Bubble) => void }) {
  const k = width / 340;
  const height = 300 * k;
  const { dive, style } = useDive(width, height);
  const max = Math.max(1, ...bubbles.map((b) => b.count));
  return (
    <Animated.View style={[{ width, height }, style]}>
      {bubbles.map((b) => {
        const s = SPOT[b.id];
        if (!s) return null;
        // 걱정이 많을수록 커져요 (넓이가 개수에 비례하게)
        const r = (30 + 28 * Math.sqrt(b.count / max)) * k;
        const empty = b.count === 0;
        return (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            accessibilityLabel={tr(`${b.name} 걱정 ${b.count}개`, `${b.name}, ${b.count} worries`, `${b.name} 心配${b.count}件`)}
            onPress={() => dive(s.x * k, s.y * k, () => onOpen(b))}
            style={({ pressed }) => ({ position: 'absolute', left: s.x * k - r, top: s.y * k - r * 0.9, width: r * 2, height: r * 1.8, alignItems: 'center', justifyContent: 'center', opacity: empty ? 0.55 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}
          >
            <Svg width={r * 2} height={r * 1.8} viewBox="0 0 60 50" style={{ position: 'absolute', transform: [{ rotate: `${s.turn}deg` }] }}>
              <Path d={BLOB} fill={colors.blobs[s.color]} />
            </Svg>
            <Txt maxFontSizeMultiplier={1.2} size={r > 50 ? 12 : 11} color={colors.label}>
              {b.name}
            </Txt>
            <Txt maxFontSizeMultiplier={1.2} weight="title" size={r > 60 ? 24 : r > 45 ? 19 : 15} color={colors.text}>
              {b.count.toLocaleString('ko-KR')}
            </Txt>
          </Pressable>
        );
      })}
      <View pointerEvents="none" style={{ position: 'absolute', right: 6 * k, bottom: 0 }}>
        <Mongle mood="smile" size={44 * k} />
      </View>
    </Animated.View>
  );
}
