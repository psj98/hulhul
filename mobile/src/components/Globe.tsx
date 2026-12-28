import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, PanResponder, Pressable, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { LAND } from '../data/geo';
import { Bubble } from '../data/mock';
import { colors, themed } from '../theme';
import { Txt } from './ui';

/** 대륙 버블을 놓을 곳 (경도, 위도) */
export const CONTINENT_LONLAT: Record<string, [number, number]> = {
  NA: [-100, 44], SA: [-60, -16], EU: [16, 51], AF: [20, 4], AS: [92, 36], OC: [136, -25],
};
const GRATICULE = geoGraticule10();
const NEAR = 3.3; // 다 돌아간 뒤 이 배율까지 다가가요 (지도를 다시 그려서, 가장자리 없이 화면 가득)
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Props = {
  size: number;
  bubbles: Bubble[];
  /** 처음에 가운데 둘 곳 (경도, 위도) */
  start?: [number, number];
  /** 버블을 누르면 그쪽으로 돌아가며 확대된 뒤 불려요 */
  onArrive: (b: Bubble) => void;
};

/** 손가락으로 돌리는 지구본. 대륙을 누르면 그 대륙으로 찾아가요. */
export function Globe({ size, bubbles, start = [127, 30], onArrive }: Props) {
  const [view, setView] = useState({ lon: start[0], lat: Math.max(-50, Math.min(50, start[1])), z: 1 });
  const cur = useRef(view);
  cur.current = view;
  const dragging = useRef(false);
  const flying = useRef(false);
  const reduce = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((r) => (reduce.current = r));
  }, []);

  /** to 까지 ms 동안 부드럽게 움직여요 */
  const animate = useCallback((to: { lon: number; lat: number; z: number }, ms: number, done?: () => void) => {
    const from = cur.current;
    // 짧은 쪽으로 돌아가요
    let dLon = ((to.lon - from.lon + 540) % 360) - 180;
    if (reduce.current) ms = 0;
    const t0 = Date.now();
    const step = () => {
      const t = ms ? Math.min(1, (Date.now() - t0) / ms) : 1;
      const e = ease(t);
      setView({ lon: from.lon + dLon * e, lat: from.lat + (to.lat - from.lat) * e, z: from.z + (to.z - from.z) * e });
      if (t < 1) requestAnimationFrame(step);
      else done?.();
    };
    requestAnimationFrame(step);
  }, []);

  // 다른 화면에서 돌아오면 다시 멀어져요
  useFocusEffect(
    useCallback(() => {
      if (cur.current.z > 1) animate({ ...cur.current, z: 1 }, 520, () => (flying.current = false));
      else flying.current = false;
    }, [animate]),
  );

  // 확대하는 동안은 지구본 칸 밖(화면 전체)까지 그려요. 그래서 지구본 위치를 화면 기준으로 알아 둬요.
  const win = useWindowDimensions();
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });

  // 가만히 두면 천천히 돌아요
  useEffect(() => {
    let id = 0;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      if (!dragging.current && !flying.current && !reduce.current) setView((v) => ({ ...v, lon: v.lon + ((now - last) / 1000) * 4 }));
      last = now;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  const last = useRef({ dx: 0, dy: 0 });
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
        onPanResponderGrant: () => {
          dragging.current = true;
          last.current = { dx: 0, dy: 0 };
        },
        onPanResponderMove: (_, g) => {
          // 손가락이 움직인 만큼 지구 표면이 따라와요 (px → 도)
          const k = 180 / (Math.PI * (size / 2) * 0.94 * cur.current.z);
          const ddx = g.dx - last.current.dx, ddy = g.dy - last.current.dy;
          last.current = { dx: g.dx, dy: g.dy };
          setView((v) => ({ ...v, lon: v.lon - ddx * k, lat: Math.max(-60, Math.min(60, v.lat + ddy * k)) }));
        },
        onPanResponderRelease: () => (dragging.current = false),
        onPanResponderTerminate: () => (dragging.current = false),
      }),
    [size],
  );

  const r = (size / 2) * 0.94;
  const big = view.z > 1;
  const cx = (big ? off.x : 0) + size / 2, cy = (big ? off.y : 0) + size / 2; // 그리는 판 안에서 지구 가운데
  const proj = geoOrthographic()
    .scale(r * view.z)
    .translate([cx, cy])
    .rotate([-view.lon, -view.lat])
    .clipAngle(90);
  const path = geoPath(proj);
  const land = path(LAND as unknown as GeoJSON.MultiPolygon) ?? '';
  const grid = path(GRATICULE) ?? '';

  const fly = (b: Bubble) => {
    const ll = CONTINENT_LONLAT[b.id];
    if (!ll || flying.current) return;
    flying.current = true;
    // 1) 그 대륙이 앞으로 오게 돌리고 2) 가까이 다가가듯 커지면서 다음 화면으로
    box.current?.measureInWindow((x: number, y: number) => setOff({ x, y }));
    const lat = Math.max(-50, Math.min(50, ll[1]));
    animate({ lon: ll[0], lat, z: 1 }, 600, () => {
      if (reduce.current) return onArrive(b);
      animate({ lon: ll[0], lat, z: NEAR }, 650, () => onArrive(b));
    });
  };

  return (
    <View ref={box} collapsable={false} style={{ width: size, height: size, zIndex: 10 }} {...pan.panHandlers}>
      <Svg
        pointerEvents="none"
        width={big ? win.width : size}
        height={big ? win.height : size}
        style={{ position: 'absolute', left: big ? -off.x : 0, top: big ? -off.y : 0 }}
      >
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0.86" stopColor={colors.accent} stopOpacity={0.14} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="sea" cx="38%" cy="32%" r="75%">
            <Stop offset="0" stopColor={colors.card} />
            <Stop offset="1" stopColor={colors.bg} />
          </RadialGradient>
        </Defs>
        {!big && <Circle cx={cx} cy={cy} r={size / 2} fill="url(#glow)" />}
        <Circle cx={cx} cy={cy} r={r * view.z} fill="url(#sea)" stroke={colors.cardBorder} strokeWidth={1} />
        <Path d={grid} fill="none" stroke={colors.cardBorder} strokeWidth={0.5} strokeOpacity={0.6} />
        <Path d={land} fill={colors.land} stroke={colors.border} strokeWidth={0.6} />
      </Svg>
      {bubbles.map((b) => {
        const ll = CONTINENT_LONLAT[b.id];
        if (!ll) return null;
        // 지구 뒤편에 있으면 숨겨요
        const away = geoDistance(ll, [view.lon, view.lat]);
        if (away > 1.35) return null;
        const [px, py] = proj(ll) ?? [0, 0];
        const x = px - (big ? off.x : 0), y = py - (big ? off.y : 0); // 판 좌표 → 지구본 칸 좌표
        const br = b.r * (size / 390) * (0.75 + 0.25 * Math.cos(away)) * Math.min(view.z, 1.4);
        // 뒤편으로 넘어가거나, 가까이 다가갈수록 흐려져요
        const fade = (away > 1.1 ? (1.35 - away) / 0.25 : 1) * Math.max(0, 1 - (view.z - 1) / 2);
        return (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            accessibilityLabel={`${b.name} 걱정 ${b.count.toLocaleString('ko-KR')}개`}
            onPress={() => fly(b)}
            style={[
              styles.bubble,
              { left: x - br, top: y - br, width: br * 2, height: br * 2, borderRadius: br, opacity: (b.count === 0 && !b.hot ? 0.5 : 1) * fade },
              b.hot ? styles.hot : styles.normal,
            ]}
          >
            {br >= 22 && (
              <Txt weight="medium" size={11} color={b.hot ? colors.bg : colors.text}>
                {b.name}
              </Txt>
            )}
            <Txt weight="bold" size={br >= 30 ? 16 : 12} color={b.hot ? colors.bg : colors.text}>
              {b.count.toLocaleString('ko-KR')}
            </Txt>
            {br < 22 && (
              <View pointerEvents="none" style={styles.below}>
                <Txt size={11} color={colors.label} numberOfLines={1}>
                  {b.name}
                </Txt>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => ({
  bubble: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  hot: { backgroundColor: colors.accent, shadowColor: colors.accent, shadowOpacity: 0.55, shadowRadius: 18, shadowOffset: { width: 0, height: 0 } },
  normal: { backgroundColor: colors.accentSoft, borderWidth: 1.5, borderColor: colors.accent },
  below: { position: 'absolute', top: '100%', marginTop: 3, width: 120, alignItems: 'center' },
}));
