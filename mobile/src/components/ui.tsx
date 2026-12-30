import { ReactNode, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, DimensionValue, Easing, Platform, Pressable, PressableProps, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewProps, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, fonts, themed } from '../theme';
import { tr } from '../i18n';

type TxtProps = TextProps & { weight?: 'body' | 'medium' | 'bold' | 'title' | 'logo'; size?: number; color?: string };

// 한글이 단어 중간에서 줄바꿈되지 않게 해요 (iOS: hangul-word, 웹: keep-all). 한글이 없는 글(일본어 등)엔 안 걸어요: 웹에서 。에서만 줄이 바뀌어요
const keepWords = Platform.OS === 'web' ? ({ wordBreak: 'keep-all' } as unknown as TextStyle) : null;

export function Txt({ weight = 'body', size = 15, color = colors.text, style, ...rest }: TxtProps) {
  return <Text lineBreakStrategyIOS="hangul-word" maxFontSizeMultiplier={1.6} {...rest} style={[{ fontFamily: fonts[weight], fontSize: size, color }, typeof rest.children === 'string' && !/[가-힣]/.test(rest.children) ? null : keepWords, style]} />;
}

type BtnProps = {
  label: string;
  /** 흐리게 보이고 눌리지 않아요. 화면 읽기에도 '사용할 수 없음'으로 알려요 */
  disabled?: boolean;
  onPress?: () => void;
  variant?: 'accent' | 'dark' | 'outline' | 'ghost' | 'outlineDark';
  style?: StyleProp<ViewStyle>;
  icon?: ReactNode;
  accessibilityLabel?: string;
};

export function Button({ label, onPress, variant = 'accent', style, icon, accessibilityLabel, disabled }: BtnProps) {
  const v = buttonVariants()[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, v.box, pressed && { opacity: 0.85 }, style, disabled && { opacity: 0.45 }]}
    >
      {icon}
      {/* 버튼 높이가 정해져 있어서, 큰 글씨 설정에서도 한 줄에 맞게 줄여요 */}
      <Txt weight="bold" size={16} color={v.text} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
        {label}
      </Txt>
    </Pressable>
  );
}

// 함수라서 색을 바꾸면 바로 새 색이 들어가요
const buttonVariants = (): Record<NonNullable<BtnProps['variant']>, { box: ViewStyle; text: string }> => ({
  accent: { box: { backgroundColor: colors.accent }, text: colors.bg },
  dark: { box: { backgroundColor: colors.ink }, text: colors.onInk },
  outline: { box: { borderWidth: 1, borderColor: colors.border }, text: colors.text },
  outlineDark: { box: { borderWidth: 1.5, borderColor: colors.sheetText }, text: colors.sheetText },
  ghost: { box: {}, text: colors.text },
});

export function IconButton({ onPress, label, children, style }: { onPress?: () => void; label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={[styles.iconBtn, style]}>
      {children}
    </Pressable>
  );
}

let calm = false; // 움직임 줄이기 설정
AccessibilityInfo.isReduceMotionEnabled().then((r) => (calm = r), () => {});
export const isCalm = () => calm;

/** 누르면 말랑하게 눌렸다가 통 튀어 올라요. style 은 누르는 자리, contentStyle 은 줄었다 커지는 내용 */
export function Squish({ style, contentStyle, children, ...rest }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; contentStyle?: StyleProp<ViewStyle>; children: ReactNode }) {
  const s = useRef(new Animated.Value(1)).current;
  const flat = StyleSheet.flatten(contentStyle);
  const to = (v: number, bounciness: number) => !calm && Animated.spring(s, { toValue: v, speed: 40, bounciness, useNativeDriver: Platform.OS !== 'web' }).start();
  return (
    <Pressable {...rest} style={style} onPressIn={() => to(0.9, 0)} onPressOut={() => to(1, 14)}>
      {/* contentStyle 에 이미 transform(둥실거림 등)이 있으면 거기에 이어 붙여요 */}
      <Animated.View style={[flat, { transform: [...((flat?.transform as object[]) ?? []), { scale: s }] as ViewStyle['transform'] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, style }: { label: string; on: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[styles.chip, on ? { backgroundColor: colors.text, borderColor: colors.text } : null, style]}
    >
      <Txt weight="medium" size={13} color={on ? colors.bg : colors.textSoft}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function CodeBadge({ code, strong }: { code: string; strong?: boolean }) {
  return (
    <View style={[styles.badge, { backgroundColor: strong ? colors.accent : colors.land }]}>
      <Txt weight="bold" size={11} color={strong ? colors.bg : colors.textSoft}>
        {code}
      </Txt>
    </View>
  );
}

/** 화면에 들어올 때 한 번: 'zoom'은 살짝 확대되며, 'land'는 크게 시작해 내려앉으며, 'up'은 아래에서 올라오며 나타나요. '동작 줄이기' 설정이면 바로 보여요. */
export function Enter({ from, children, style }: { from: 'zoom' | 'land' | 'up'; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) =>
      reduce
        ? v.setValue(1)
        : Animated.timing(v, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(),
    );
  }, [v]);
  // land: 위에서 내려앉듯 크게 시작해서 제자리로 (지도를 확대해 들어온 다음 화면)
  const move =
    from === 'up'
      ? { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [48, 0] }) }
      : { scale: v.interpolate({ inputRange: [0, 1], outputRange: from === 'land' ? [1.35, 1] : [0.86, 1] }) };
  return <Animated.View style={[style, { opacity: v, transform: [move] }]}>{children}</Animated.View>;
}

export function Sheet({ children, style, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.sheet, style]}>
      <View style={styles.handle} />
      {children}
    </View>
  );
}

type IconName = 'back' | 'close' | 'menu' | 'plus' | 'heart' | 'heartFill' | 'globe' | 'lock' | 'phone' | 'search' | 'more' | 'sun' | 'hug' | 'moon';

export function Icon({ name, size = 22, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  const p = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'menu' && <Path d="M4 7h16M4 12h16M4 17h16" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'heart' && <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" {...p} />}
      {name === 'heartFill' && <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={color} />}
      {name === 'globe' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" {...p} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x={5} y={11} width={14} height={9} rx={2} {...p} />
          <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...p} />
        </>
      )}
      {name === 'phone' && <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" {...p} />}
      {name === 'search' && (
        <>
          <Circle cx={11} cy={11} r={7} {...p} />
          <Path d="M21 21l-4.5-4.5M11 8v6M8 11h6" {...p} />
        </>
      )}
      {name === 'sun' && (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" {...p} />
        </>
      )}
      {name === 'hug' && (
        <>
          <Circle cx={12} cy={7} r={3} {...p} />
          <Path d="M4 11c2 4 5 6 8 6s6-2 8-6M7 20c1.5-1.2 3.2-1.8 5-1.8s3.5.6 5 1.8" {...p} />
        </>
      )}
      {name === 'moon' && <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" {...p} />}
      {name === 'more' && (
        <>
          <Circle cx={5} cy={12} r={1.8} fill={color} />
          <Circle cx={12} cy={12} r={1.8} fill={color} />
          <Circle cx={19} cy={12} r={1.8} fill={color} />
        </>
      )}
    </Svg>
  );
}

export const textStyles = themed(() => ({
  h1: { fontFamily: fonts.title, fontSize: 26, lineHeight: 34, color: colors.text } as TextStyle,
}));

const styles = themed(() => ({
  btn: { height: 54, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  badge: { width: 34, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  sheet: { backgroundColor: colors.sheet, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28, gap: 12 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 4, backgroundColor: colors.handle },
}));

/** 불러오는 동안 글 카드 모양의 회색 틀을 보여 줘요 (천천히 깜빡여요, '동작 줄이기'면 멈춰 있어요) */
export function Skeleton({ count = 3 }: { count?: number }) {
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      const step = (to: number) => Animated.timing(v, { toValue: to, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' });
      loop = Animated.loop(Animated.sequence([step(1), step(0.5)]));
      loop.start();
    });
    return () => loop?.stop();
  }, [v]);
  const bar = (w: DimensionValue, h = 12) => <View style={{ width: w, height: h, borderRadius: 6, backgroundColor: colors.land }} />;
  return (
    <Animated.View style={{ gap: 12, opacity: v }} accessible accessibilityLabel={tr('불러오는 중', 'Loading', '読み込み中')} accessibilityRole="progressbar">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 10 }}>
          {bar('35%', 10)}
          {bar('95%')}
          {bar(i % 2 ? '60%' : '80%')}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            {bar(64, 30)}
            {bar(64, 30)}
          </View>
        </View>
      ))}
    </Animated.View>
  );
}
