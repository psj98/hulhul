import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Icon, IconButton, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, themed } from '../src/theme';
import { tr } from '../src/i18n';

const HALF = 4000; // 4초 들이쉬고 4초 내쉬어요
const TOTAL = 60;

// 밤에 잠이 안 올 때: 1분 같이 숨 쉬기
export default function Breathe() {
  useApp(); // 색을 바꾸면 다시 그려져요
  const v = useRef(new Animated.Value(0)).current;
  const [left, setLeft] = useState(TOTAL);
  const [inhale, setInhale] = useState(true);

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return v.setValue(0.5);
      const ease = Easing.inOut(Easing.sin);
      const native = Platform.OS !== 'web';
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: HALF, easing: ease, useNativeDriver: native }),
          Animated.timing(v, { toValue: 0, duration: HALF, easing: ease, useNativeDriver: native }),
        ]),
      );
      loop.start();
    });
    const tick = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    const phase = setInterval(() => setInhale((x) => !x), HALF);
    return () => {
      loop?.stop();
      clearInterval(tick);
      clearInterval(phase);
    };
  }, [v]);
  const done = left === 0;

  return (
    <SafeAreaView style={styles.root}>
      <View style={{ alignItems: 'flex-end' }}>
        <IconButton label={tr('닫기', 'Close', '閉じる')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginRight: -12 }}>
          <Icon name="close" />
        </IconButton>
      </View>
      <View style={styles.center}>
        {done ? (
          <>
            <Txt weight="title" size={26} style={{ textAlign: 'center', lineHeight: 36 }} accessibilityRole="header">
              {tr('조금 가벼워졌길 바라요', 'Hope you feel a little lighter', '少し軽くなりましたように')}
            </Txt>
            <Txt size={15} color={colors.muted} style={{ textAlign: 'center', lineHeight: 24 }}>
              {tr('아직 마음에 남은 게 있다면\n털어놓고 자도 괜찮아요.', "If something's still on your mind,\nit's okay to share it before you sleep.", 'まだ心に残っていることがあれば、\n打ち明けてから眠っても大丈夫です。')}
            </Txt>
          </>
        ) : (
          <>
            <Animated.View
              style={[styles.circle, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }] }]}
            />
            <Txt weight="title" size={26} accessibilityLiveRegion="polite" style={{ marginTop: 32 }}>
              {inhale ? tr('천천히 들이쉬어요', 'Breathe in slowly', 'ゆっくり吸って') : tr('천천히 내쉬어요', 'Breathe out slowly', 'ゆっくり吐いて')}
            </Txt>
            <Txt size={14} color={colors.muted}>
              {left}{tr('초', 's', '秒')}
            </Txt>
          </>
        )}
      </View>
      <View style={{ gap: 4, paddingBottom: 8 }}>
        {done && <Button label={tr('털어놓기', 'Share', '打ち明ける')} style={{ height: 56 }} onPress={() => router.replace('/write')} />}
        <Button label={done ? tr('지도로 돌아가기', 'Back to map', 'マップに戻る') : tr('그만하기', 'Stop', 'やめる')} variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} />
      </View>
    </SafeAreaView>
  );
}

const styles = themed(() => ({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  circle: { width: 220, height: 220, borderRadius: 110, backgroundColor: colors.calm + '33', borderWidth: 2, borderColor: colors.calm + '88' },
}));
