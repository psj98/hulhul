import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Linking, Platform, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { api } from '../api';
import { older } from '../version';
import { Mongle } from './Mongle';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../state';
import { colors, themed } from '../theme';
import { Button, Icon, Txt } from './ui';
import { tr } from '../i18n';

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
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: tr('HULHUL 잠금 풀기', 'Unlock HULHUL', 'HULHULのロックを解除'), cancelLabel: tr('취소', 'Cancel', 'キャンセル') });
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
        {tr('잠겨 있어요', 'Locked', 'ロック中')}
      </Txt>
      <Button label={tr('잠금 풀기', 'Unlock', 'ロックを解除')} onPress={unlock} style={{ width: 200, marginTop: 12 }} />
    </View>
  );
}

const styles = themed(() => ({
  update: { margin: 16, padding: 20, gap: 10, alignItems: 'center', borderRadius: 24, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 96, alignItems: 'center' },
  toast: { backgroundColor: colors.sheet, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11, maxWidth: '88%' },
  lock: { backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 8 },
}));

/** 앱 업데이트 안내: 서버의 최소 버전보다 낮으면 화면을 막고, 최신 버전보다 낮으면 한 번 알려 줘요 */
export function UpdateGate() {
  const { ready } = useApp();
  const [v, setV] = useState<{ min: string; latest: string; url: string | null } | null>(null);
  const [later, setLater] = useState(false);
  useEffect(() => {
    if (ready) api.appVersion().then(setV, () => {});
  }, [ready]);
  const mine = Constants.expoConfig?.version ?? '0.0.0';
  if (!v) return null;
  const must = older(mine, v.min);
  if (!must && (later || !older(mine, v.latest))) return null;
  const open = () => v.url && Linking.openURL(v.url);
  return (
    <View style={[StyleSheet.absoluteFill, { justifyContent: must ? 'center' : 'flex-end', backgroundColor: must ? colors.bg : 'transparent' }]} pointerEvents="box-none">
      <SafeAreaView edges={['bottom']} style={styles.update}>
        <Mongle mood="smile" size={48} />
        <Txt weight="bold" style={{ textAlign: 'center' }} accessibilityRole="header">
          {must ? tr('새 버전으로 업데이트해 주세요', 'Please update to the new version', '新しいバージョンにアップデートしてください') : tr('새 버전이 나왔어요', 'A new version is here', '新しいバージョンが出ました')}
        </Txt>
        <Txt size={14} color={colors.muted} style={{ textAlign: 'center', lineHeight: 21 }}>
          {must ? tr('이 버전은 더 이상 쓸 수 없어요.\n업데이트하면 내 글과 공감은 그대로 남아요.', 'This version can no longer be used.\nYour posts and reactions stay after updating.', 'このバージョンはもう使えません。\nアップデートしても投稿とリアクションはそのまま残ります。') : tr('더 편해진 훌훌을 만나 보세요.', 'Try the improved HULHUL.', 'もっと使いやすくなったHULHULをどうぞ。')}
        </Txt>
        {v.url && <Button label={tr('업데이트하기', 'Update', 'アップデート')} onPress={open} style={{ alignSelf: 'stretch', height: 48 }} />}
        {!must && <Button label={tr('나중에', 'Later', 'あとで')} variant="ghost" onPress={() => setLater(true)} style={{ alignSelf: 'stretch', height: 44 }} />}
      </SafeAreaView>
    </View>
  );
}
