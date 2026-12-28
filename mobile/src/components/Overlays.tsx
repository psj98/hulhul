import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../state';
import { colors, themed } from '../theme';
import { Button, Icon, Txt } from './ui';

/** 화면 아래에 잠깐 뜨는 안내 ("신고했어요" 등) */
export function Toast() {
  const { notice } = useApp();
  const v = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (notice) {
      setShown(notice);
      AccessibilityInfo.announceForAccessibility(notice);
    }
    Animated.timing(v, { toValue: notice ? 1 : 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [notice, v]);
  if (!shown) return null;
  return (
    <SafeAreaView edges={['bottom']} pointerEvents="none" style={styles.toastWrap}>
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[styles.toast, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}
      >
        <Txt weight="medium" size={14} color={colors.sheetText}>
          {shown}
        </Txt>
      </Animated.View>
    </SafeAreaView>
  );
}

/** 앱 잠금이 켜져 있으면, 켤 때와 다른 앱에 갔다 돌아올 때 Face ID·지문·기기 암호를 물어요 */
export function LockGate() {
  const { lock } = useApp();
  const [locked, setLocked] = useState(false);
  const asking = useRef(false);

  const unlock = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'HULHUL 잠금 풀기', cancelLabel: '취소' });
      if (r.success) setLocked(false);
    } finally {
      asking.current = false;
    }
  }, []);

  // 처음 켤 때는 저장된 설정을 직접 읽어요 (설정에서 방금 켰을 때는 바로 잠그지 않아요)
  useEffect(() => {
    AsyncStorage.getItem('lock').then((v) => v === '1' && setLocked(true));
  }, []);
  useEffect(() => {
    if (locked) unlock();
  }, [locked, unlock]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background' && lock) setLocked(true);
    });
    return () => sub.remove();
  }, [lock]);

  if (!locked || Platform.OS === 'web') return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.lock]} accessibilityViewIsModal>
      <Icon name="lock" size={36} color={colors.accent} />
      <Txt weight="logo" size={20} style={{ letterSpacing: 1.2 }}>
        HULHUL
      </Txt>
      <Txt size={14} color={colors.muted}>
        잠겨 있어요
      </Txt>
      <Button label="잠금 풀기" onPress={unlock} style={{ width: 200, marginTop: 12 }} />
    </View>
  );
}

const styles = themed(() => ({
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 96, alignItems: 'center' },
  toast: { backgroundColor: colors.sheet, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11, maxWidth: '88%' },
  lock: { backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 8 },
}));
