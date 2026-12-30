import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bubble } from '../data/mock';
import { colors } from '../theme';
import { useDive } from './Dive';
import { isCalm, Squish, Txt } from './ui';
import { tr } from '../i18n';

// 세계를 대륙 덩어리로 보여 줘요 (지도 모양 대신 대략적인 자리). 좌표는 340×300 기준.
const SPOT: Record<string, { x: number; y: number; turn: number; color: number }> = {
  NA: { x: 70, y: 82, turn: -8, color: 0 },
  SA: { x: 100, y: 222, turn: 14, color: 1 },
  EU: { x: 172, y: 58, turn: 22, color: 2 },
  AF: { x: 182, y: 180, turn: -16, color: 3 },
  AS: { x: 270, y: 110, turn: 6, color: 4 },
  OC: { x: 276, y: 240, turn: -24, color: 5 },
};
// 대륙 안 나라 덩어리 자리 (많은 순으로 0번부터). 340×300 기준
const SLOTS = [[170, 150, 0], [62, 70, -10], [170, 48, 16], [278, 70, -6], [58, 196, 12], [282, 196, -18], [120, 250, 8], [222, 250, -14]];
// 둥실거림: 덩어리마다 박자를 어긋나게 (4분의 1씩), 위로 최대 6px
const BOB = [-3, -6, -3, 0];
const BLOB = 'M8 40c-6-14 2-34 22-34s30 18 24 32-40 16-46 2z'; // 몽글이와 같은 덩어리 모양 (60×50)

/** 대륙 덩어리 지도. 누르면 그 덩어리 쪽으로 확대되며 들어가요. */
export function BlobMap({ width, bubbles, onOpen, selected, small }: { width: number; bubbles: Bubble[]; onOpen: (b: Bubble) => void; selected?: string; small?: boolean }) {
  const k = width / 340;
  const height = 300 * k;
  const { dive, style } = useDive(width, height);
  const max = Math.max(1, ...bubbles.map((b) => b.count));
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (isCalm()) return;
    const l = Animated.loop(Animated.timing(bob, { toValue: 1, duration: 3600, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    l.start();
    return () => l.stop();
  }, []);
  return (
    <Animated.View style={[{ width, height }, style]}>
      {bubbles.map((b, i) => {
        const slot = SLOTS[i];
        const s = SPOT[b.id] ?? (slot && { x: slot[0], y: slot[1], turn: slot[2], color: i % 6 });
        if (!s) return null;
        // 걱정이 많을수록 커져요 (넓이가 개수에 비례하게)
        const r = (small ? 34 + 26 * Math.sqrt(b.count / max) : 46 + 20 * Math.sqrt(b.count / max)) * k;
        const empty = b.count === 0;
        return (
          <Squish
            key={b.id}
            accessibilityRole="button"
            accessibilityLabel={tr(`${b.name} 걱정 ${b.count}개`, `${b.name}, ${b.count} worries`, `${b.name} 心配${b.count}件`)}
            onPress={() => (small ? onOpen(b) : dive(s.x * k, s.y * k, () => onOpen(b)))}
            style={{ position: 'absolute', left: s.x * k - r, top: s.y * k - r * 0.9, width: r * 2, height: r * 1.8 }}
            contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: empty || (selected && selected !== b.id) ? 0.55 : 1, transform: [{ translateY: bob.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 1, 2, 3, 4].map((q) => BOB[(q + i) % 4]) }) }] }}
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
          </Squish>
        );
      })}
    </Animated.View>
  );
}
