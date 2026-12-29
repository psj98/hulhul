import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
// 글꼴은 쓰는 굵기만 하나씩 가져와요 (묶음 전체를 가져오면 안 쓰는 굵기 4개, 약 11MB가 앱에 같이 실려요)
import { Jua_400Regular } from '@expo-google-fonts/jua/400Regular';
import { IBMPlexSansKR_400Regular } from '@expo-google-fonts/ibm-plex-sans-kr/400Regular';
import { IBMPlexSansKR_500Medium } from '@expo-google-fonts/ibm-plex-sans-kr/500Medium';
import { IBMPlexSansKR_700Bold } from '@expo-google-fonts/ibm-plex-sans-kr/700Bold';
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
    // 일본어 글꼴은 자주 쓰는 글자만 남긴 파일이에요 (scripts/subset-ja-font.py)
    ...(LANG === 'ja' ? { MPLUSRounded1c_400Regular: require('../assets/fonts/MPLUSRounded1c_400Regular.ttf'), MPLUSRounded1c_800ExtraBold: require('../assets/fonts/MPLUSRounded1c_800ExtraBold.ttf') } : {}),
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
