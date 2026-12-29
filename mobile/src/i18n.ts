import { getLocales } from 'expo-localization';
import { DevSettings, Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { kv } from './kv';
import type { Lang } from './data/mock';

// 화면 글자 언어: 설정에서 고른 게 있으면 그것, 없으면 폰 언어(한국어·일본어 그대로, 나머지는 영어). 바꾸면 앱을 다시 열어요
export const LANG_KEY = 'lang';
const forced = kv.get(LANG_KEY) as Lang | null;
const code = forced ?? getLocales()[0]?.languageCode;
export const LANG: Lang = code === 'ko' || code === 'ja' ? code : 'en';

/** 세 언어 중 지금 언어 것을 골라요: tr('털어놓기', 'Share', '打ち明ける'). 어순이 다르면 JSX 도 넣을 수 있어요 */
export const tr = <T,>(ko: T, en: T, ja: T): T => (LANG === 'ko' ? ko : LANG === 'ja' ? ja : en);

/** 언어를 바꾸고 앱을 다시 열어요 (null 이면 폰 설정 따르기). 화면 글자는 앱을 열 때 정해져서 다시 열어야 바뀌어요 */
export async function switchLang(l: Lang | null) {
  l ? kv.set(LANG_KEY, l) : kv.remove(LANG_KEY);
  if (Platform.OS === 'web') return window.location.reload();
  await Updates.reloadAsync().catch(() => DevSettings.reload());
}
