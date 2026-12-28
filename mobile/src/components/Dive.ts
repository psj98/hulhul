import { useCallback, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';

const ZOOM = 3; // 들어갈 때 3배까지 확대돼요
const native = Platform.OS !== 'web';

/**
 * 지도에서 고른 곳으로 "찾아 들어가는" 확대. 고른 점이 가운데로 오면서 커지고, 다 커지면 다음 화면으로 넘어가요.
 * 돌아오면 다시 원래 크기로 줄어들어요. width·height 는 확대할 지도 View 의 크기예요.
 */
export function useDive(width: number, height: number) {
  const z = useRef(new Animated.Value(0)).current;
  const dx = useRef(new Animated.Value(0)).current;
  const dy = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);

  useFocusEffect(
    useCallback(() => {
      busy.current = false;
      Animated.timing(z, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
    }, [z]),
  );

  /** (x, y): 지도 View 안의 점(px) */
  const dive = (x: number, y: number, go: () => void) => {
    if (busy.current) return;
    busy.current = true;
    dx.setValue(width / 2 - x);
    dy.setValue(height / 2 - y);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return go();
      Animated.timing(z, { toValue: 1, duration: 560, easing: Easing.inOut(Easing.cubic), useNativeDriver: native }).start(go);
    });
  };

  // 점 p 가 가운데로 가려면: 이동 = (가운데 − p) × 배율 × 진행 정도
  const s = z.interpolate({ inputRange: [0, 1], outputRange: [1, ZOOM] });
  const style = {
    opacity: z.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0.15] }),
    transform: [{ translateX: Animated.multiply(Animated.multiply(z, s), dx) }, { translateY: Animated.multiply(Animated.multiply(z, s), dy) }, { scale: s }],
  };
  return { dive, style };
}
