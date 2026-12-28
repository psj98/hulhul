import { useEffect, useState } from 'react';
import { Alert, DevSettings, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import * as Updates from 'expo-updates';
import { Icon, IconButton, Txt } from '../src/components/ui';
import { useApp } from '../src/state';
import { colors, DEFAULT_PALETTE, PALETTE_KEY, PALETTES, paletteId } from '../src/theme';

const ORDER = ['moon', 'night', 'candle', 'sea', 'plum'] as const;

// 색은 화면이 그려질 때 정해져서, 바꾸면 앱을 다시 불러와요
async function applyPalette(id: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(PALETTE_KEY, id);
    return location.reload();
  }
  await SecureStore.setItemAsync(PALETTE_KEY, id);
  try {
    await Updates.reloadAsync();
  } catch {
    // 컴퓨터에서 개발 서버로 열었을 때는 reloadAsync 를 못 써요
    if (__DEV__) DevSettings.reload();
    else Alert.alert('색을 바꿨어요', '앱을 껐다 켜면 새 색으로 보여요.');
  }
}

export default function Settings() {
  const app = useApp();
  const [canLock, setCanLock] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(([h, e]) => setCanLock(h && e));
  }, []);

  const toggleLock = async (v: boolean) => {
    if (v) {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: '앱 잠금을 켜요' });
      if (!r.success) return;
    }
    app.setLock(v);
    app.say(v ? '앱 잠금을 켰어요' : '앱 잠금을 껐어요');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 12 }}>
        <View style={styles.top}>
          <IconButton label="뒤로" onPress={() => (router.canGoBack() ? router.back() : router.replace('/world'))} style={{ marginLeft: -12 }}>
            <Icon name="back" />
          </IconButton>
          <Txt weight="title" size={22} accessibilityRole="header">
            설정
          </Txt>
        </View>

        <Txt weight="bold" size={13} color={colors.muted}>
          화면 색
        </Txt>
        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {ORDER.map((id) => {
            const p = PALETTES[id];
            const on = id === paletteId;
            return (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${p.name}${id === DEFAULT_PALETTE ? ', 기본' : ''}`}
                onPress={() => !on && applyPalette(id)}
                style={[styles.palette, { backgroundColor: p.bg, borderColor: on ? p.accent : p.cardBorder }]}
              >
                <View style={styles.swatches}>
                  {[p.bg, p.card, p.accent, p.sheet].map((c, i) => (
                    <View key={i} style={[styles.swatch, { backgroundColor: c, borderColor: p.border }]} />
                  ))}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" color={p.text}>
                    {p.name}
                    {id === DEFAULT_PALETTE ? '  · 기본' : ''}
                  </Txt>
                  <View style={[styles.btnPreview, { backgroundColor: p.accent }]}>
                    <Txt weight="bold" size={11} color={p.bg}>
                      털어놓기
                    </Txt>
                  </View>
                </View>
                <View style={[styles.radio, { borderColor: on ? p.accent : p.border }, on && { borderWidth: 7 }]} />
              </Pressable>
            );
          })}
        </View>

        <Txt weight="bold" size={13} color={colors.muted} style={{ marginTop: 16 }}>
          알림·잠금
        </Txt>
        <View style={styles.card}>
          <View style={styles.setting}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="medium">공감 알림</Txt>
              <Txt size={13} color={colors.muted}>
                하루에 한 번만 모아서 알려 드려요
              </Txt>
            </View>
            <Switch
              accessibilityLabel="공감 알림"
              value={app.notify}
              onValueChange={(v) => app.setNotify(v).catch((e: Error) => Alert.alert('알림을 바꾸지 못했어요', e.message))}
              trackColor={{ true: colors.accent, false: colors.border }}
              thumbColor={app.notify ? colors.bg : colors.text}
            />
          </View>
          {canLock && (
            <View style={styles.setting}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="medium">앱 잠금</Txt>
                <Txt size={13} color={colors.muted}>
                  열 때마다 Face ID·지문·기기 암호를 물어요
                </Txt>
              </View>
              <Switch
                accessibilityLabel="앱 잠금"
                value={app.lock}
                onValueChange={toggleLock}
                trackColor={{ true: colors.accent, false: colors.border }}
                thumbColor={app.lock ? colors.bg : colors.text}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 4 },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: 2, paddingVertical: 14, paddingHorizontal: 14 },
  swatches: { flexDirection: 'row', gap: 4 },
  swatch: { width: 18, height: 36, borderRadius: 6, borderWidth: 1 },
  btnPreview: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 20, padding: 16, gap: 10 },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
});
