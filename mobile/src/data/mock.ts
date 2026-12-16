// 예시 데이터예요. 실제 서버가 생기면 이 파일을 API 호출로 바꾸면 돼요.
import type { MapId } from './maps';

export type Topic = 'work' | 'relation' | 'money' | 'health' | 'family' | 'etc';

export const TOPICS: { id: Topic; ko: string; en: string }[] = [
  { id: 'work', ko: '일·학업', en: 'Work & study' },
  { id: 'relation', ko: '관계', en: 'Relationships' },
  { id: 'money', ko: '돈', en: 'Money' },
  { id: 'health', ko: '건강', en: 'Health' },
  { id: 'family', ko: '가족', en: 'Family' },
  { id: 'etc', ko: '기타', en: 'Other' },
];

export const COUNTRIES: Record<string, { ko: string; en: string }> = {
  KR: { ko: '대한민국', en: 'South Korea' },
  US: { ko: '미국', en: 'United States' },
  JP: { ko: '일본', en: 'Japan' },
  GB: { ko: '영국', en: 'United Kingdom' },
  DE: { ko: '독일', en: 'Germany' },
  IN: { ko: '인도', en: 'India' },
};

export type Bubble = { id: string; name: string; count: number; x: number; y: number; r: number; hot?: boolean; target?: string };

export const TOTAL = { worries: 13830, countries: 87 };

// 세계 지도(520×229 기준 좌표를 화면 폭 390에 맞춰 0.75배) 위 대륙 버블
export const CONTINENTS: Bubble[] = [
  { id: 'NA', name: '북아메리카', count: 2790, x: 94, y: 46, r: 32 },
  { id: 'SA', name: '남아메리카', count: 1040, x: 130, y: 117, r: 22 },
  { id: 'EU', name: '유럽', count: 2280, x: 206, y: 32, r: 29, target: 'europe' },
  { id: 'AF', name: '아프리카', count: 740, x: 217, y: 100, r: 19 },
  { id: 'AS', name: '아시아', count: 6600, x: 294, y: 56, r: 44, hot: true, target: 'asia' },
  { id: 'OC', name: '오세아니아', count: 380, x: 340, y: 138, r: 16 },
];

export const REGIONS: Record<'asia' | 'europe', { title: string; total: number; map: MapId; focus: string; bubbles: Bubble[] }> = {
  asia: {
    title: '아시아',
    total: 6600,
    map: 'asia',
    focus: 'KR',
    bubbles: [
      { id: 'KR', name: '대한민국', count: 2341, x: 292, y: 223, r: 31, hot: true },
      { id: 'JP', name: '일본', count: 1204, x: 356, y: 206, r: 23 },
      { id: 'IN', name: '인도', count: 1120, x: 56, y: 304, r: 24 },
      { id: 'CN', name: '중국', count: 320, x: 176, y: 238, r: 15 },
      { id: 'MN', name: '몽골', count: 90, x: 171, y: 154, r: 11 },
      { id: 'BD', name: '방글라데시', count: 210, x: 112, y: 290, r: 13 },
      { id: 'VN', name: '베트남', count: 260, x: 185, y: 338, r: 13 },
      { id: 'MY', name: '말레이시아', count: 180, x: 166, y: 395, r: 12 },
      { id: 'PH', name: '필리핀', count: 540, x: 263, y: 353, r: 18 },
      { id: 'ID', name: '인도네시아', count: 610, x: 219, y: 421, r: 19 },
    ],
  },
  europe: {
    title: '유럽',
    total: 2280,
    map: 'europe',
    focus: 'GB',
    bubbles: [
      { id: 'GB', name: '영국', count: 742, x: 76, y: 268, r: 24, hot: true },
      { id: 'DE', name: '독일', count: 690, x: 180, y: 292, r: 23 },
      { id: 'IE', name: '아일랜드', count: 60, x: 25, y: 262, r: 9 },
      { id: 'NL', name: '네덜란드', count: 120, x: 134, y: 268, r: 11 },
      { id: 'FR', name: '프랑스', count: 350, x: 111, y: 347, r: 15 },
      { id: 'ES', name: '스페인', count: 210, x: 61, y: 420, r: 13 },
      { id: 'IT', name: '이탈리아', count: 280, x: 197, y: 392, r: 14 },
      { id: 'PL', name: '폴란드', count: 150, x: 252, y: 277, r: 12 },
      { id: 'SE', name: '스웨덴', count: 90, x: 220, y: 159, r: 10 },
      { id: 'UA', name: '우크라이나', count: 130, x: 340, y: 315, r: 12 },
      { id: 'TR', name: '튀르키예', count: 240, x: 352, y: 431, r: 13 },
    ],
  },
};

export const TOP_COUNTRIES = [
  { code: 'KR', count: 2341 },
  { code: 'US', count: 1980 },
  { code: 'JP', count: 1204 },
];

export type Post = { id: string; topic: Topic; minutesAgo: number; ko: string; en: string; count: number; translatedFrom?: 'ko' | 'en' };

export const POSTS: Record<string, Post[]> = {
  KR: [
    { id: 'kr1', topic: 'work', minutesAgo: 12, count: 482, ko: '취업 준비 2년째인데 주변은 다 자리 잡은 것 같아요. 나만 멈춰 있는 기분이라 명절이 벌써 무서워요.', en: 'Two years of job hunting, and it feels like everyone around me has settled down. I feel stuck, and I already dread the holidays.' },
    { id: 'kr2', topic: 'relation', minutesAgo: 35, count: 317, ko: '친한 친구한테 서운한 게 쌓였는데, 말하면 관계가 끝날까 봐 계속 괜찮은 척하고 있어요.', en: 'I have been hurt by a close friend for a while, but I keep pretending I am fine because I am scared saying it will end things.' },
    { id: 'kr3', topic: 'money', minutesAgo: 60, count: 254, ko: '월세가 또 올랐어요. 월급의 절반이 집값으로 나가니까 모으는 게 불가능하게 느껴져요.', en: 'My rent went up again. Half my paycheck goes to housing, so saving feels impossible.' },
    { id: 'kr4', topic: 'health', minutesAgo: 120, count: 198, ko: '몇 달째 잠을 제대로 못 자요. 누우면 내일 할 일 생각이 멈추질 않아요.', en: 'I have not slept well in months. When I lie down, I cannot stop thinking about tomorrow.' },
  ],
  GB: [
    { id: 'gb1', topic: 'money', minutesAgo: 20, count: 211, ko: '월세를 내고 나면 남는 게 하나도 없어요.', en: 'After rent, there is nothing left.', translatedFrom: 'en' },
  ],
};

export const MY_POSTS: (Post & { date: string })[] = [
  { id: 'me1', topic: 'work', minutesAgo: 0, date: '오늘', count: 128, ko: '회사에서 실수를 한 뒤로 팀장님 눈치를 계속 보게 돼요. 출근길마다 배가 아파요.', en: '' },
  { id: 'me2', topic: 'relation', minutesAgo: 0, date: '12월 2일', count: 57, ko: '동생이랑 크게 싸우고 한 달째 말을 안 하고 있어요. 먼저 연락하기가 너무 어려워요.', en: '' },
  { id: 'me3', topic: 'health', minutesAgo: 0, date: '11월 18일', count: 29, ko: '건강검진 결과를 기다리는 동안 아무것도 손에 안 잡혀요.', en: '' },
];

// 나라별 상담 연락처. 출시 전에 반드시 각 나라 공식 기관 번호를 다시 확인해야 해요.
export const HELPLINES: Record<string, { name: string; number: string; note: string; tel: string }[]> = {
  KR: [
    { name: '자살예방 상담전화', number: '109', note: '24시간', tel: '109' },
    { name: '정신건강 위기상담', number: '1577-0199', note: '24시간', tel: '15770199' },
    { name: '청소년 상담', number: '1388', note: '문자·카톡도 가능', tel: '1388' },
  ],
};
export const OTHER_HELPLINES = [
  { code: 'US', number: '988' },
  { code: 'UK', number: '116 123' },
  { code: 'JP', number: '0570-783-556' },
];
