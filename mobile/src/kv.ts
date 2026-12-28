import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/** 작은 값 저장 (웹: localStorage, 폰: SecureStore). 바로 읽을 수 있게 동기로 써요. */
export const kv = {
  get(key: string): string | null {
    try {
      return Platform.OS === 'web' ? localStorage.getItem(key) : SecureStore.getItem(key);
    } catch {
      return null;
    }
  },
  remove(key: string) {
    try {
      if (Platform.OS === 'web') localStorage.removeItem(key);
      else SecureStore.deleteItemAsync(key);
    } catch {}
  },
  set(key: string, value: string) {
    try {
      if (Platform.OS === 'web') localStorage.setItem(key, value);
      else SecureStore.setItem(key, value);
    } catch {}
  },
};
