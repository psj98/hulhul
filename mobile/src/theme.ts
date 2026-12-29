import { ImageStyle, Platform, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { LANG, tr } from './i18n';

// HULHUL 색. 화면 코드에는 색을 직접 쓰지 않고 여기 이름만 써요 (색 후보를 바꿔 끼울 수 있게).
type Palette = {
  name: string;
  bg: string; card: string; cardBorder: string; border: string; line: string; land: string; mapWarm: string;
  accent: string; accentSoft: string; accentLine: string; rankTop: string;
  text: string; textSoft: string; muted: string; label: string; placeholder: string;
  glass: string; overlay: string;
  sheet: string; sheetText: string; sheetMuted: string; sheetQuote: string; sheetLine: string; sheetPick: string; handle: string; radio: string;
  warnBg: string; warnText: string;
  /** 밝은 바탕이면 true (상태 표시줄 글씨를 어둡게) */
  light?: boolean;
  /** 진한 버튼 색과 그 위 글씨 (없으면 bg/text) */
  ink?: string; onInk?: string;
  /** 위기·숨쉬기 화면의 차분한 색과 그 위 글씨 (없으면 accent) */
  calm?: string; onCalm?: string;
  /** 대륙 덩어리 색 (북미, 남미, 유럽, 아프리카, 아시아, 오세아니아) */
  blobs?: string[];
};

export const PALETTES: Record<string, Palette> = {
  // 몽글: 회색 섞인 흙빛 파스텔 + 테라코타. 기본 색 (2026-12-28 디자인 개편). 밤 11시~새벽 5시엔 mongNight 로 바뀌어요.
  mong: {
    name: tr('몽글 (밤엔 어둡게)', 'Mongle (dark at night)', 'モングル（夜は暗く）'),
    bg: '#F6F0EA', card: '#FFFCF9', cardBorder: '#EEE5DC', border: '#E2D7CC', line: '#EDE4DA', land: '#E8DFD5', mapWarm: '#E9C4B0',
    accent: '#D9825F', accentSoft: 'rgba(217,130,95,0.16)', accentLine: 'rgba(217,130,95,0.4)', rankTop: '#C9785A',
    text: '#3A3532', textSoft: '#4F4844', muted: '#8E847D', label: '#6E655F', placeholder: '#B1A79F',
    glass: 'rgba(255,252,249,0.94)', overlay: 'rgba(58,53,50,0.35)',
    sheet: '#FFFCF9', sheetText: '#3A3532', sheetMuted: '#7A716B', sheetQuote: '#F3EAE3', sheetLine: '#EEE5DC', sheetPick: '#F6F0EA', handle: '#E2D7CC', radio: '#C2B8AF',
    warnBg: '#F6E3D6', warnText: '#8A4A30',
    light: true, ink: '#3A3532', onInk: '#FFFCF9', calm: '#5E7A8C', onCalm: '#FFFFFF',
    blobs: ['#C3D0DD', '#E7DCB8', '#CBD6C3', '#D7CFE0', '#E9C4B0', '#D9E3D9'],
  },
  mongNight: {
    name: tr('몽글 밤', 'Mongle night', 'モングル夜'),
    bg: '#1C1A24', card: '#2A2734', cardBorder: '#363244', border: '#474257', line: '#2F2C3A', land: '#34303F', mapWarm: '#6E5560',
    accent: '#E8A588', accentSoft: 'rgba(232,165,136,0.18)', accentLine: 'rgba(232,165,136,0.42)', rankTop: '#E8A588',
    text: '#F1EAF2', textSoft: '#E6E0EC', muted: '#9A93A8', label: '#BDB5C8', placeholder: '#7E7790',
    glass: 'rgba(28,26,36,0.92)', overlay: 'rgba(8,7,12,0.6)',
    sheet: '#24212E', sheetText: '#F1EAF2', sheetMuted: '#A39CB0', sheetQuote: '#2F2C3A', sheetLine: '#363244', sheetPick: '#2F2C3A', handle: '#474257', radio: '#7E7790',
    warnBg: '#3A2E36', warnText: '#F0C2AE',
    ink: '#E8A588', onInk: '#1C1A24', calm: '#8FA9BA', onCalm: '#1C1A24',
    blobs: ['#46506A', '#5E5640', '#46553F', '#544A66', '#6E5560', '#405548'],
  },
  night: {
    name: tr('밤하늘 주황', 'Night orange', '夜空オレンジ'),
    bg: '#0E1024', card: '#181B38', cardBorder: '#2B2F5A', border: '#3A3F70', line: '#23264A', land: '#262A52', mapWarm: '#8A5F3F',
    accent: '#F2A65A', accentSoft: 'rgba(242,166,90,0.22)', accentLine: 'rgba(242,166,90,0.45)', rankTop: '#B5632A',
    text: '#F6F1E7', textSoft: '#E3E0F0', muted: '#A9ACCB', label: '#C9C7DC', placeholder: '#8B8FB3',
    glass: 'rgba(14,16,36,0.88)', overlay: 'rgba(6,7,18,0.6)',
    sheet: '#F6F1E7', sheetText: '#0E1024', sheetMuted: '#55576E', sheetQuote: '#ECE5D6', sheetLine: '#E2DACB', sheetPick: '#FFFFFF', handle: '#D6CFC0', radio: '#A9A396',
    warnBg: '#F9DCC0', warnText: '#6B3A12',
  },
  // 촛불: 따뜻한 먹색 + 촛불 노랑. 가장 차분하고 조용한 느낌
  candle: {
    name: tr('먹빛 촛불', 'Ink candle', '墨色キャンドル'),
    bg: '#15130F', card: '#201D18', cardBorder: '#36312A', border: '#4A443A', line: '#2A2620', land: '#2E2A23', mapWarm: '#7A6233',
    accent: '#FFC56B', accentSoft: 'rgba(255,197,107,0.2)', accentLine: 'rgba(255,197,107,0.45)', rankTop: '#A8761F',
    text: '#F7F0E3', textSoft: '#E9E1D2', muted: '#ADA493', label: '#CFC6B6', placeholder: '#8E8676',
    glass: 'rgba(21,19,15,0.88)', overlay: 'rgba(8,7,5,0.6)',
    sheet: '#F7F0E3', sheetText: '#15130F', sheetMuted: '#5E574B', sheetQuote: '#EDE3D0', sheetLine: '#E3D8C4', sheetPick: '#FFFFFF', handle: '#D8CDB8', radio: '#ABA08C',
    warnBg: '#FBE3B8', warnText: '#6A4610',
  },
  // 깊은 바다: 짙은 청록 + 호박색. 시원하고 맑은 느낌
  sea: {
    name: tr('심해 호박', 'Deep amber', '深海アンバー'),
    bg: '#0A1B21', card: '#11272F', cardBorder: '#1F3D47', border: '#2C525E', line: '#16313A', land: '#173540', mapWarm: '#7C6430',
    accent: '#F5B841', accentSoft: 'rgba(245,184,65,0.2)', accentLine: 'rgba(245,184,65,0.45)', rankTop: '#A3741A',
    text: '#EEF5F3', textSoft: '#D9E7E4', muted: '#97B0AE', label: '#BCD0CD', placeholder: '#7D9896',
    glass: 'rgba(10,27,33,0.88)', overlay: 'rgba(4,12,15,0.6)',
    sheet: '#F3F1EA', sheetText: '#0A1B21', sheetMuted: '#4F5E60', sheetQuote: '#E6E4DA', sheetLine: '#DCD9CD', sheetPick: '#FFFFFF', handle: '#CFCBBE', radio: '#A09C8E',
    warnBg: '#FBE2B0', warnText: '#674611',
  },
  // 새벽 자두: 짙은 자두색 + 복숭아. 부드럽고 다정한 느낌
  plum: {
    name: tr('새벽 자두', 'Dawn plum', '夜明けプラム'),
    bg: '#1A1126', card: '#251936', cardBorder: '#3A2A50', border: '#4E3A68', line: '#2D2040', land: '#33254A', mapWarm: '#87554A',
    accent: '#FFAE8A', accentSoft: 'rgba(255,174,138,0.2)', accentLine: 'rgba(255,174,138,0.45)', rankTop: '#B4624A',
    text: '#F8EFF0', textSoft: '#EADDE6', muted: '#B3A4BF', label: '#D3C6DA', placeholder: '#9585A3',
    glass: 'rgba(26,17,38,0.88)', overlay: 'rgba(10,6,15,0.6)',
    sheet: '#FBF1EC', sheetText: '#1A1126', sheetMuted: '#5E5266', sheetQuote: '#F1E2DA', sheetLine: '#E8D6CD', sheetPick: '#FFFFFF', handle: '#DCC8BE', radio: '#AE9B92',
    warnBg: '#FFDCCB', warnText: '#6F3420',
  },
  // 달빛: 아주 짙은 남색 + 옅은 금빛. 기본 색 (2026-12-28 결정)
  moon: {
    name: tr('달빛 금', 'Moon gold', '月光ゴールド'),
    bg: '#0A1128', card: '#131C3A', cardBorder: '#26315A', border: '#354272', line: '#1A2546', land: '#1E2A52', mapWarm: '#6F6447',
    accent: '#F1D79E', accentSoft: 'rgba(241,215,158,0.18)', accentLine: 'rgba(241,215,158,0.45)', rankTop: '#9C8340',
    text: '#F3F1EA', textSoft: '#DFE2F0', muted: '#A2A9C8', label: '#C6CAE0', placeholder: '#8790B5',
    glass: 'rgba(10,17,40,0.88)', overlay: 'rgba(4,7,18,0.6)',
    sheet: '#F4F1E8', sheetText: '#0A1128', sheetMuted: '#525870', sheetQuote: '#E9E4D6', sheetLine: '#DFD9C9', sheetPick: '#FFFFFF', handle: '#D2CBB9', radio: '#A6A08E',
    warnBg: '#F6E4BC', warnText: '#5E4815',
  },
};

export const PALETTE_KEY = 'palette';
export const DEFAULT_PALETTE = 'mong';

// 색은 화면을 그리기 전에 정해져야 해서, 저장된 선택을 동기로 읽어요 (웹: localStorage, 폰: SecureStore)
function savedPalette(): string | null {
  try {
    if (Platform.OS === 'web') {
      if (typeof location === 'undefined') return null;
      return new URLSearchParams(location.search).get('palette') ?? localStorage.getItem(PALETTE_KEY);
    }
    return SecureStore.getItem(PALETTE_KEY);
  } catch {
    return null;
  }
}
const picked = savedPalette();
let current = picked && picked in PALETTES && picked !== 'mongNight' ? picked : DEFAULT_PALETTE;

/** 밤 11시~새벽 5시 */
export const isNight = (d = new Date()) => d.getHours() >= 23 || d.getHours() < 5;
/** 고른 색의 실제 값: 몽글은 밤이면 어두운 버전, 빠진 값은 기본값으로 채워요 */
function resolve(id: string): Palette {
  const p = PALETTES[id === 'mong' && isNight() ? 'mongNight' : id];
  return { ...p, light: p.light ?? false, ink: p.ink ?? p.bg, onInk: p.onInk ?? p.text, calm: p.calm ?? p.accent, onCalm: p.onCalm ?? p.bg, blobs: p.blobs ?? Array(6).fill(p.accentSoft) };
}
/** 지금 색. 색을 바꾸면 이 객체의 값이 바뀌어요 (화면은 _layout 이 다시 그려요). */
export const colors = resolve(current) as Required<Palette>;
let version = 0;
export const currentPalette = () => current;

/** 색을 바로 바꾸고 저장해요. 화면을 다시 그리는 건 부르는 쪽(ThemeContext)이 해요. */
export function setPalette(id: string) {
  if (!(id in PALETTES) || id === 'mongNight') return;
  current = id;
  Object.assign(colors, resolve(id));
  version++;
  try {
    if (Platform.OS === 'web') localStorage.setItem(PALETTE_KEY, id);
    else SecureStore.setItemAsync(PALETTE_KEY, id).catch(() => {});
  } catch {}
}

/** StyleSheet.create 대신 써요: 색이 바뀌면 다음에 읽을 때 새 색으로 다시 만들어요. */
export function themed<const T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(make: () => T): T {
  let cache: T | null = null;
  let at = -1;
  return new Proxy({} as T, {
    get: (_, key) => {
      if (at !== version || !cache) {
        cache = StyleSheet.create(make());
        at = version;
      }
      return cache[key as keyof T];
    },
  });
}

// 일본어는 Jua·IBM Plex KR 에 가나가 없어서 같은 둥근 느낌의 M PLUS Rounded 1c 로 써요 (굵기 2개만 넣어 앱 크기를 아껴요)
export const fonts =
  LANG === 'ja'
    ? { title: 'MPLUSRounded1c_800ExtraBold', body: 'MPLUSRounded1c_400Regular', medium: 'MPLUSRounded1c_400Regular', bold: 'MPLUSRounded1c_800ExtraBold', logo: 'Jua_400Regular' }
    : { title: 'Jua_400Regular', body: 'IBMPlexSansKR_400Regular', medium: 'IBMPlexSansKR_500Medium', bold: 'IBMPlexSansKR_700Bold', logo: 'Jua_400Regular' };
