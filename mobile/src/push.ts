import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { tr } from './i18n';

// Expo Go(안드로이드)에는 원격 푸시가 없어서, 알림 모듈은 필요할 때만 불러와요.
// 아이폰 Expo Go는 막지 않아요: 공식 문서가 애매해서 실제로 받아지는지 시험해 보는 중이에요.
const pushUnsupported = () =>
  Platform.OS === 'web'
    ? tr('웹에서는 알림을 받을 수 없어요.', 'Notifications aren\'t available on the web.', 'Webでは通知を受け取れません。')
    : Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient
      ? '안드로이드 Expo Go에서는 알림을 받을 수 없어요. 개발용 빌드(EAS)에서 켤 수 있어요.'
      : !Constants.expoConfig?.extra?.eas?.projectId
        ? '앱이 아직 EAS 프로젝트에 연결되지 않았어요 (README의 "알림 켜기" 참고).'
        : null;

/** 알림 권한을 받고 이 기기의 Expo 푸시 토큰을 돌려줘요. 안 되면 이유를 담은 오류를 던져요. */
export async function getPushToken(): Promise<string> {
  const why = pushUnsupported();
  if (why) throw new Error(why);
  const N = await import('expo-notifications');
  const { granted } = await N.requestPermissionsAsync();
  if (!granted) throw new Error(tr('알림 권한이 꺼져 있어요. 휴대폰 설정에서 HULHUL 알림을 켜 주세요.', 'Notifications are turned off. Please allow HULHUL notifications in your phone settings.', '通知がオフになっています。端末の設定でHULHULの通知をオンにしてください。'));
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('default', { name: tr('공감 알림', 'Reactions', 'リアクション通知'), importance: N.AndroidImportance.DEFAULT });
  }
  const projectId = Constants.expoConfig!.extra!.eas!.projectId as string;
  return (await N.getExpoPushTokenAsync({ projectId })).data;
}

/** 알림을 누르면 알림에 담긴 화면(예: /me)으로 가요. 정리 함수를 돌려줘요. */
export function openScreenFromNotifications(): () => void {
  if (pushUnsupported()) return () => {};
  let sub: { remove: () => void } | undefined;
  let live = true;
  import('expo-notifications').then((N) => {
    if (!live) return;
    let last = '';
    const open = (r: { notification: { request: { identifier: string; content: { data?: Record<string, unknown> } } } } | null) => {
      const url = r?.notification.request.content.data?.url;
      if (!r || r.notification.request.identifier === last || typeof url !== 'string' || !url.startsWith('/')) return;
      last = r.notification.request.identifier;
      N.clearLastNotificationResponse(); // 다음에 앱을 열 때 같은 화면으로 또 가지 않게
      router.push(url as never);
    };
    sub = N.addNotificationResponseReceivedListener(open);
    // 앱이 꺼져 있을 때 알림을 눌러 열면, 그 알림은 위 듣기가 시작되기 전에 와서 따로 확인해요
    N.getLastNotificationResponseAsync().then((r) => live && open(r)).catch(() => {});
  });
  return () => {
    live = false;
    sub?.remove();
  };
}
