import { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bubble } from '../data/mock';
import { MAPS } from '../data/maps';
import { colors } from '../theme';
import { tr } from '../i18n';
import { isCalm, Squish, Txt } from './ui';

const BLOB = 'M8 40c-6-14 2-34 22-34s30 18 24 32-40 16-46 2z'; // 몽글이 몸 (60×50)
// 대륙 스티커 자리 (세계 지도 520×229 좌표)와 덩어리 색 번호
const STICK: Record<string, { x: number; y: number; color: number }> = {
  NA: { x: 95, y: 62, color: 0 }, SA: { x: 160, y: 158, color: 1 }, EU: { x: 268, y: 45, color: 2 },
  AF: { x: 275, y: 125, color: 3 }, AS: { x: 380, y: 62, color: 4 }, OC: { x: 450, y: 165, color: 5 },
};
const native = Platform.OS !== 'web';

/** 몽글이 모양 지구본. 지도가 천천히 돌고, 밀면 그쪽으로 돌아요. 숫자 스티커는 대륙에 붙어 같이 움직여요. */
export function Globe({ width, bubbles, onOpen }: { width: number; bubbles: Bubble[]; onOpen: (b: Bubble) => void }) {
  const height = width * (5 / 6);
  const mw = width * 1.6; // 지도 한 장 폭: 한 번에 세계의 60%쯤 보여요
  const mh = (mw * MAPS.world.height) / MAPS.world.width;
  const k = mw / MAPS.world.width;
  const spin = useRef(new Animated.Value(0)).current; // 저절로 도는 양
  const drag = useRef(new Animated.Value(0)).current; // 손으로 민 양
  const base = useRef(0);
  const box = useRef<{ measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void }>(null);
  // 몽글이 밖으로 가려진 스티커는 안 눌리게: 누른 자리가 몸(대략 타원) 안일 때만 열어요
  const openIfInside = (b: Bubble, px: number, py: number) =>
    box.current?.measureInWindow((x, y, w, h) => {
      const nx = (px - x) / w - 0.5;
      const ny = (py - y) / h - 0.49;
      if ((nx * nx) / 0.25 + (ny * ny) / 0.24 <= 0.9) onOpen(b);
    });
  useEffect(() => {
    if (isCalm()) return;
    const l = Animated.loop(Animated.timing(spin, { toValue: -mw, duration: 90000, easing: Easing.linear, useNativeDriver: native }));
    l.start();
    return () => l.stop();
  }, [mw]);
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: () => drag.stopAnimation((v) => (base.current = v)),
      onPanResponderMove: (_, g) => drag.setValue(base.current + g.dx),
      onPanResponderRelease: (_, g) => {
        drag.stopAnimation((v) => (base.current = v));
        if (!isCalm()) Animated.decay(drag, { velocity: g.vx, deceleration: 0.995, useNativeDriver: native }).start(() => drag.stopAnimation((v) => (base.current = v)));
      },
    }),
  ).current;
  // 지도 세 장을 이어 붙이고, 한 장 폭만큼 돌면 처음으로 되돌려서 끝없이 돌아요
  const x = Animated.subtract(Animated.modulo(Animated.add(Animated.add(spin, drag), mw * 1000), mw), mw);
  const max = Math.max(1, ...bubbles.map((b) => b.count));
  // 같은 지도를 세 장 그려요. 화면 읽기 프로그램에는 가운데 한 장만 읽혀요
  const sheet = (hide: boolean) => (
    <View aria-hidden={hide} accessibilityElementsHidden={hide} importantForAccessibility={hide ? 'no-hide-descendants' : 'auto'} style={{ width: mw, height: mh }}>
      <Svg width={mw} height={mh} viewBox={`0 0 ${MAPS.world.width} ${MAPS.world.height}`} style={StyleSheet.absoluteFill}>
        <Path d={MAPS.world.d} fill={colors.card} stroke={colors.card} strokeWidth={2} strokeLinejoin="round" />
      </Svg>
      {bubbles.map((b) => {
        const s = STICK[b.id];
        if (!s) return null;
        const r = (b.count === 0 ? 13 : 16 + 10 * Math.sqrt(b.count / max)) * (width / 360);
        return (
          <Squish
            key={b.id}
            accessibilityRole="button"
            accessibilityLabel={tr(`${b.name} 걱정 ${b.count}개`, `${b.name}, ${b.count} worries`, `${b.name} 心配${b.count}件`)}
            onPress={(e) => openIfInside(b, e.nativeEvent.pageX, e.nativeEvent.pageY)}
            style={{ position: 'absolute', left: s.x * k - r, top: s.y * k - r, width: r * 2, height: r * 2 }}
            contentStyle={{ flex: 1, borderRadius: r, borderWidth: 2.5, borderColor: '#FFFFFF', backgroundColor: colors.blobs[s.color], alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${(s.x % 7) - 3}deg` }] }}
          >
            <Txt maxFontSizeMultiplier={1.2} weight="title" size={r > 22 ? 17 : 13} color={colors.sheetText}>
              {b.count.toLocaleString('ko-KR')}
            </Txt>
          </Squish>
        );
      })}
    </View>
  );
  return (
    <View ref={box as never} {...pan.panHandlers} style={{ width, height, overflow: 'hidden' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.blobs[0] }]} />
      <Animated.View style={{ position: 'absolute', top: (height - mh) / 2 + height * 0.04, flexDirection: 'row', transform: [{ translateX: x }] }}>
        {sheet(true)}
        {sheet(false)}
        {sheet(true)}
      </Animated.View>
      {/* 몽글이 바깥을 배경색으로 덮어서 몸 모양만 남겨요 */}
      <Svg pointerEvents="none" width={width} height={height} viewBox="2 5 54 45" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Path d={`M-10 -10H70V60H-10Z${BLOB}`} fillRule="evenodd" fill={colors.bg} />
      </Svg>
    </View>
  );
}
