import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Jua_400Regular } from '@expo-google-fonts/jua';
import { GowunDodum_400Regular } from '@expo-google-fonts/gowun-dodum';
import { IBMPlexSansKR_400Regular, IBMPlexSansKR_500Medium, IBMPlexSansKR_700Bold } from '@expo-google-fonts/ibm-plex-sans-kr';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../src/state';
import { LockGate, Toast } from '../src/components/Overlays';
import { openScreenFromNotifications } from '../src/push';
import { colors } from '../src/theme';

export default function RootLayout() {
  const [loaded] = useFonts({
    GowunDodum_400Regular,
    IBMPlexSansKR_400Regular,
    IBMPlexSansKR_500Medium,
    IBMPlexSansKR_700Bold,
    Unbounded_700Bold,
    Jua_400Regular,
  });
  useEffect(openScreenFromNotifications, []);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <Nav />
        <Toast />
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
