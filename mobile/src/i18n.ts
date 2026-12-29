import { getLocales } from 'expo-localization';
import type { Lang } from './data/mock';

// 화면 글자 언어: 폰 언어가 한국어·일본어면 그대로, 나머지는 영어. 웹 테스트는 localStorage 'lang' 으로 바꿀 수 있어요
const forced = typeof localStorage !== 'undefined' ? (localStorage.getItem('lang') as Lang | null) : null;
const code = forced ?? getLocales()[0]?.languageCode;
export const LANG: Lang = code === 'ko' || code === 'ja' ? code : 'en';

/** 세 언어 중 지금 언어 것을 골라요: tr('털어놓기', 'Share', '打ち明ける'). 어순이 다르면 JSX 도 넣을 수 있어요 */
export const tr = <T,>(ko: T, en: T, ja: T): T => (LANG === 'ko' ? ko : LANG === 'ja' ? ja : en);
