// 지도 위치·나라 이름 같은 고정 데이터예요. 걱정 글과 개수는 서버(src/api.ts)에서 받아요.
import { CONTINENT_OF, COUNTRY_POS, VIEWS } from './geo';

export { CONTINENT_OF };

export type Topic = 'work' | 'relation' | 'money' | 'health' | 'family' | 'etc';

export type Lang = 'ko' | 'en' | 'ja';

export const TOPICS: { id: Topic; ko: string; en: string; ja: string }[] = [
  { id: 'work', ko: '일·학업', en: 'Work & study', ja: '仕事・勉強' },
  { id: 'relation', ko: '관계', en: 'Relationships', ja: '人間関係' },
  { id: 'money', ko: '돈', en: 'Money', ja: 'お金' },
  { id: 'health', ko: '건강', en: 'Health', ja: '健康' },
  { id: 'family', ko: '가족', en: 'Family', ja: '家族' },
  { id: 'etc', ko: '기타', en: 'Other', ja: 'その他' },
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

// 세계 지도(520×229 기준 좌표를 화면 폭 390에 맞춰 0.75배) 위 대륙 버블
export const CONTINENTS: Bubble[] = [
  { id: 'NA', name: '북아메리카', count: 2790, x: 94, y: 46, r: 32, target: 'northAmerica' },
  { id: 'SA', name: '남아메리카', count: 1040, x: 130, y: 117, r: 22, target: 'southAmerica' },
  { id: 'EU', name: '유럽', count: 2280, x: 206, y: 32, r: 29, target: 'europe' },
  { id: 'AF', name: '아프리카', count: 740, x: 217, y: 100, r: 19, target: 'africa' },
  { id: 'AS', name: '아시아', count: 6600, x: 294, y: 56, r: 44, hot: true, target: 'asia' },
  { id: 'OC', name: '오세아니아', count: 380, x: 340, y: 138, r: 16, target: 'oceania' },
];

export type RegionId = keyof typeof VIEWS;
type Region = { title: string; continent: string; focus?: string; bubbles: Bubble[] };

// 대륙 확대 화면. 아시아·유럽은 손으로 배치한 버블이 있고, 다른 나라는 글이 올라오면 지도 위치에 자동으로 생겨요.
export const REGIONS: Record<RegionId, Region> = {
  asia: {
    title: '아시아',
    continent: 'AS',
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
    continent: 'EU',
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
  northAmerica: { title: '북아메리카', continent: 'NA', bubbles: [] },
  southAmerica: { title: '남아메리카', continent: 'SA', bubbles: [] },
  africa: { title: '아프리카', continent: 'AF', bubbles: [] },
  oceania: { title: '오세아니아', continent: 'OC', bubbles: [] },
};

export const regionOf = (code: string) =>
  (Object.keys(REGIONS) as RegionId[]).find((id) => REGIONS[id].continent === CONTINENT_OF[code]);

/** 확대 지도 위 나라 위치. 손으로 배치한 버블이 있으면 그 자리, 없으면 지도 데이터로 계산해요. */
export function placeCountry(code: string): { region: RegionId; x: number; y: number } | null {
  const region = regionOf(code);
  if (!region) return null;
  const hand = REGIONS[region].bubbles.find((b) => b.id === code);
  if (hand) return { region, x: hand.x, y: hand.y };
  const p = COUNTRY_POS[code];
  if (!p) return null; // 110m 지도에 없는 아주 작은 나라 (싱가포르 등)
  const v = VIEWS[region];
  return { region, x: p[0] * v.kx + v.tx, y: p[1] * v.ky + v.ty };
}

/** 대륙 화면 버블: 손으로 배치한 나라 + 글이 있는 그 대륙의 다른 나라 */
export function regionBubbles(id: RegionId, counts: Record<string, number>, lang: 'ko' | 'en' = 'ko'): Bubble[] {
  const r = REGIONS[id];
  const extra = Object.keys(counts)
    .filter((code) => counts[code] > 0 && CONTINENT_OF[code] === r.continent && !r.bubbles.some((b) => b.id === code))
    .flatMap((code) => {
      const p = placeCountry(code);
      return p ? [{ id: code, name: countryName(code, lang), count: 0, x: p.x, y: p.y, r: 14 }] : [];
    });
  return withCounts([...r.bubbles, ...extra], counts);
}

// 나라별 상담 연락처. 2026-12-28 각 기관 공식 누리집에서 확인했어요:
// mohw.go.kr(109, 1577-0199), kyci.or.kr·mogef.go.kr(1388), 988lifeline.org, 988.ca, samaritans.org,
// mhlw.go.jp·since2011.net(よりそい), lifeline.org.au, telefonseelsorge.de. 바뀔 수 있으니 출시 전과 해마다 다시 확인해요.
// 여기에 없는 나라는 위기 화면에서 findahelpline.com 으로 안내해요.
export type Helpline = { name: string; number: string; note: string; tel: string };
export const HELPLINES: Record<string, Helpline[]> = {
  KR: [
    { name: '자살예방 상담전화', number: '109', note: '24시간', tel: '109' },
    { name: '정신건강 위기상담', number: '1577-0199', note: '24시간', tel: '15770199' },
    { name: '청소년 상담 (9~24세)', number: '1388', note: '24시간 · 문자·카톡도 가능', tel: '1388' },
    { name: '지금 위험하다면', number: '119', note: '응급', tel: '119' },
  ],
  US: [
    { name: '988 Suicide & Crisis Lifeline', number: '988', note: '24시간 · 문자 가능', tel: '988' },
    { name: '지금 위험하다면', number: '911', note: '응급', tel: '911' },
  ],
  CA: [
    { name: '9-8-8 Suicide Crisis Helpline', number: '988', note: '24시간 · 문자 가능', tel: '988' },
    { name: '지금 위험하다면', number: '911', note: '응급', tel: '911' },
  ],
  GB: [
    { name: 'Samaritans', number: '116 123', note: '24시간 · 무료', tel: '116123' },
    { name: '지금 위험하다면', number: '999', note: '응급', tel: '999' },
  ],
  IE: [
    { name: 'Samaritans', number: '116 123', note: '24시간 · 무료', tel: '116123' },
    { name: '지금 위험하다면', number: '112', note: '응급', tel: '112' },
  ],
  JP: [
    { name: 'よりそいホットライン', number: '0120-279-338', note: '24시간 · 무료 · 외국어는 2번 (10~22시)', tel: '0120279338' },
    { name: '지금 위험하다면', number: '119', note: '응급', tel: '119' },
  ],
  AU: [
    { name: 'Lifeline', number: '13 11 14', note: '24시간 · 문자 0477 13 11 14', tel: '131114' },
    { name: '지금 위험하다면', number: '000', note: '응급', tel: '000' },
  ],
  DE: [
    { name: 'TelefonSeelsorge', number: '0800 111 0 111', note: '24시간 · 무료 · 독일어', tel: '08001110111' },
    { name: '지금 위험하다면', number: '112', note: '응급', tel: '112' },
  ],
};
export const HELPLINE_FINDER = 'https://findahelpline.com';

export function sumByContinent(counts: Record<string, number>) {
  const out: Record<string, number> = {};
  for (const [code, n] of Object.entries(counts)) {
    const c = CONTINENT_OF[code];
    if (c) out[c] = (out[c] ?? 0) + n;
  }
  return out;
}

// 실제 개수로 버블을 다시 그려요. 위치는 그대로, 크기는 가장 많은 곳을 디자인 크기로 맞춰요.
export function withCounts(bubbles: Bubble[], counts: Record<string, number>): Bubble[] {
  const rMax = Math.max(...bubbles.map((b) => b.r));
  const nMax = Math.max(1, ...bubbles.map((b) => counts[b.id] ?? 0));
  return bubbles.map((b) => {
    const n = counts[b.id] ?? 0;
    return { ...b, count: n, r: n ? Math.max(10, rMax * Math.sqrt(n / nMax)) : 8, hot: n > 0 && n === nMax };
  });
}

export function countryName(code: string, lang: Lang = 'ko') {
  const known = lang === 'ja' ? undefined : COUNTRIES[code]?.[lang];
  if (known) return known;
  const bubble = lang === 'ko' ? Object.values(REGIONS).flatMap((r) => r.bubbles).find((b) => b.id === code) : undefined;
  if (bubble) return bubble.name;
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
  } catch {
    return code; // 이름 정보를 지원하지 않는 기기에서는 나라 코드로 보여요
  }
}
