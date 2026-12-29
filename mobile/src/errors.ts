import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { api } from './api';

const version = Constants.expoConfig?.version ?? '';
/** 앱 오류를 서버에 짧게 남겨요 (글 내용은 안 보내요). 실패해도 조용히 넘어가요. */
export function logError(e: unknown, where: string) {
  const msg = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  api.logError(msg, where, Platform.OS, version).catch(() => {});
}

/** 앱이 시작될 때 한 번: 잡히지 않은 오류를 기록해요 */
export function watchErrors() {
  if (Platform.OS === 'web') {
    window.addEventListener('error', (ev) => logError(ev.error ?? ev.message, 'window'));
    window.addEventListener('unhandledrejection', (ev) => logError(ev.reason, 'promise'));
    return;
  }
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (h: (e: unknown, fatal?: boolean) => void) => void } };
  const prev = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((e, fatal) => {
    logError(e, fatal ? 'fatal' : 'global');
    prev?.(e, fatal);
  });
}
