import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { GowunDodum_400Regular } from '@expo-google-fonts/gowun-dodum';
import { IBMPlexSansKR_400Regular, IBMPlexSansKR_500Medium, IBMPlexSansKR_700Bold } from '@expo-google-fonts/ibm-plex-sans-kr';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../src/state';
import { openScreenFromNotifications } from '../src/push';
import { colors } from '../src/theme';

export default function RootLayout() {
  const [loaded] = useFonts({
    GowunDodum_400Regular,
    IBMPlexSansKR_400Regular,
    IBMPlexSansKR_500Medium,
    IBMPlexSansKR_700Bold,
    Unbounded_700Bold,
  });
  useEffect(openScreenFromNotifications, []);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
          <Stack.Screen name="report" options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }} />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
