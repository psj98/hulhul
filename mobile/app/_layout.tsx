import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Jua_400Regular } from '@expo-google-fonts/jua';
import { MPLUSRounded1c_400Regular, MPLUSRounded1c_800ExtraBold } from '@expo-google-fonts/m-plus-rounded-1c';
import { IBMPlexSansKR_400Regular, IBMPlexSansKR_500Medium, IBMPlexSansKR_700Bold } from '@expo-google-fonts/ibm-plex-sans-kr';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../src/state';
import { LockGate, Toast, UpdateGate } from '../src/components/Overlays';
import { openScreenFromNotifications } from '../src/push';
import { logError, watchErrors } from '../src/errors';
import { colors } from '../src/theme';
import { Offline } from '../src/components/Mongle';
import { LANG, tr } from '../src/i18n';

export default function RootLayout() {
  const [loaded] = useFonts({
    IBMPlexSansKR_400Regular,
    IBMPlexSansKR_500Medium,
    IBMPlexSansKR_700Bold,
    Jua_400Regular,
    ...(LANG === 'ja' ? { MPLUSRounded1c_400Regular, MPLUSRounded1c_800ExtraBold } : {}),
  });
  useEffect(openScreenFromNotifications, []);
  useEffect(watchErrors, []);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <Nav />
        <Toast />
        <UpdateGate />
        <LockGate />
      </AppProvider>
    </SafeAreaProvider>
  );
}

// AppProvider 안에 있어서, 색을 바꾸면 화면 바탕색도 같이 바뀌어요
function Nav() {
  useApp();
  return (
    <>
      <StatusBar style={colors.light ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade', animationDuration: 220 }}>
        {/* 아래 탭(지도·내 걱정)은 실제 탭처럼 바로 바뀌어요 */}
        <Stack.Screen name="world" options={{ animation: 'none' }} />
        <Stack.Screen name="me" options={{ animation: 'none' }} />
        {/* 대륙은 화면 안에서 지도가 확대되며 들어와요 (Enter) */}
        <Stack.Screen name="region/[id]" options={{ animation: 'fade', animationDuration: 180 }} />
        <Stack.Screen name="country/[code]" options={{ animation: 'fade', animationDuration: 180 }} />
        <Stack.Screen name="write" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="crisis" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="admin" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="contact" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="legal/[doc]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="topic/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="breathe" options={{ animation: 'fade', animationDuration: 400 }} />
        <Stack.Screen name="report" options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

// 화면이 그리다가 멈추면: 기록하고 다시 시도 버튼을 보여 줘요 (expo-router 가 이 이름을 찾아 써요)
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => logError(error, 'screen'), [error]);
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.bg }}>
      <Offline text={tr('잠깐 문제가 생겼어요.\n다시 시도해 주세요.', 'Something went wrong.\nPlease try again.', '問題が起きました。\nもう一度お試しください。')} onRetry={retry} />
    </View>
  );
}
