import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { isCalm } from './ui';

// 자리가 매번 바뀌지 않게 고정된 의사 난수로 점 위치를 정해요 (0~1)
const DOTS = Array.from({ length: 36 }, (_, i) => ({ x: ((i * 73) % 97) / 97, y: ((i * 41 + 17) % 89) / 89, big: i % 5 === 0, slow: i % 3 }));
const dark = () => {
  const h = colors.bg.replace('#', '');
  return parseInt(h.slice(0, 2), 16) + parseInt(h.slice(2, 4), 16) + parseInt(h.slice(4, 6), 16) < 300;
};

/** 화면 뒤 배경: 어두운 색이면 반짝이는 작은 별, 밝은 색이면 종이처럼 옅은 점 */
export function Backdrop() {
  const night = dark();
  const tw = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (!night || isCalm()) return;
    const loops = tw.map((v, i) =>
      Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 1800 + i * 700, useNativeDriver: Platform.OS !== 'web' }), Animated.timing(v, { toValue: 0, duration: 1800 + i * 700, useNativeDriver: Platform.OS !== 'web' })])),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [night]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {DOTS.map((d, i) => {
        const size = d.big ? 3 : 2;
        const style = { position: 'absolute' as const, left: `${d.x * 100}%` as const, top: `${d.y * 100}%` as const, width: size, height: size, borderRadius: size };
        return night ? (
          <Animated.View key={i} style={[style, { backgroundColor: '#FFFFFF', opacity: tw[d.slow].interpolate({ inputRange: [0, 1], outputRange: [0.12, d.big ? 0.6 : 0.35] }) }]} />
        ) : (
          <View key={i} style={[style, { backgroundColor: colors.text, opacity: 0.07 }]} />
        );
      })}
    </View>
  );
}
