// 지도 위치·나라 이름 같은 고정 데이터예요. 걱정 글과 개수는 서버(src/api.ts)에서 받아요.
import { CONTINENT_OF, COUNTRY_POS, SUBREGION_OF, VIEWS } from './geo';

export { CONTINENT_OF };

export type Topic = 'work' | 'relation' | 'money' | 'health' | 'family' | 'mind' | 'etc';

export type Lang = 'ko' | 'en' | 'ja';

export const TOPICS: { id: Topic; ko: string; en: string; ja: string }[] = [
  { id: 'work', ko: '일·학업', en: 'Work & study', ja: '仕事・勉強' },
  { id: 'relation', ko: '관계', en: 'Relationships', ja: '人間関係' },
  { id: 'money', ko: '돈', en: 'Money', ja: 'お金' },
  { id: 'health', ko: '건강', en: 'Health', ja: '健康' },
  { id: 'family', ko: '가족', en: 'Family', ja: '家族' },
  { id: 'mind', ko: '마음', en: 'Feelings', ja: '心' },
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
type Region = { title: string; continent: string; focus?: string; bubbles: Bubble[]; children?: RegionId[]; parent?: RegionId };

// 대륙 → 그 안의 지역 (나라 목록은 scripts/make-geo.mjs 의 SUB)
const SUBS: Record<string, { id: RegionId; title: string; continent: string; subs: [RegionId, string][] }> = {
  AS: { id: 'asia', title: '아시아', continent: 'AS', subs: [['northeastAsia', '동북아시아'], ['southeastAsia', '동남아시아'], ['southAsia', '남아시아'], ['centralAsia', '중앙아시아'], ['westAsia', '서아시아']] },
  EU: { id: 'europe', title: '유럽', continent: 'EU', subs: [['westernEurope', '서유럽'], ['northernEurope', '북유럽'], ['southernEurope', '남유럽'], ['easternEurope', '동유럽']] },
  AF: { id: 'africa', title: '아프리카', continent: 'AF', subs: [['northAfrica', '북아프리카'], ['westAfrica', '서아프리카'], ['centralAfrica', '중앙아프리카'], ['eastAfrica', '동아프리카'], ['southernAfrica', '남아프리카']] },
  NA: { id: 'northAmerica', title: '북아메리카', continent: 'NA', subs: [['northernAmerica', '미국·캐나다'], ['centralAmerica', '중앙아메리카'], ['caribbean', '카리브해']] },
  SA: { id: 'southAmerica', title: '남아메리카', continent: 'SA', subs: [['andes', '안데스'], ['brazilGuianas', '브라질·기아나'], ['southernCone', '남부 (아르헨티나·칠레)']] },
  OC: { id: 'oceania', title: '오세아니아', continent: 'OC', subs: [['australiaNZ', '호주·뉴질랜드'], ['pacificIslands', '태평양 섬나라']] },
};
const FOCUS: Partial<Record<RegionId, string>> = { northeastAsia: 'KR', westernEurope: 'GB', northernAmerica: 'US' };

// 대륙 확대 화면은 지역(동북아·서유럽 등)을 먼저 고르고, 그 안에서 나라를 봐요.
// 나라는 글이 올라오면 지도 위치에 자동으로 생겨요.
export const REGIONS = Object.fromEntries(
  Object.values(SUBS).flatMap((c) => [
    [c.id, { title: c.title, continent: c.continent, bubbles: [], children: c.subs.map(([id]) => id) }],
    ...c.subs.map(([id, title]) => [id, { title, continent: c.continent, focus: FOCUS[id], bubbles: [], parent: c.id }]),
  ]),
) as Record<RegionId, Region>;

/** 나라를 보여 줄 확대 지도 (아시아는 세부 지역) */
export function regionOf(code: string): RegionId | undefined {
  const sub = SUBREGION_OF[code] as RegionId | undefined;
  return sub && sub in REGIONS ? sub : undefined;
}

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

const inRegion = (id: RegionId, code: string) => (REGIONS[id].parent ? SUBREGION_OF[code] === id : CONTINENT_OF[code] === REGIONS[id].continent);

/** 그 지역의 걱정 수 */
export const regionCount = (id: RegionId, counts: Record<string, number>) =>
  Object.entries(counts).reduce((s, [code, n]) => s + (inRegion(id, code) ? n : 0), 0);

/** 대륙 화면 버블: 세부 지역이 있으면 지역들, 없으면 손으로 배치한 나라 + 글이 있는 다른 나라 */
export function regionBubbles(id: RegionId, counts: Record<string, number>, lang: 'ko' | 'en' = 'ko'): Bubble[] {
  const r = REGIONS[id];
  if (r.children) {
    // 아시아 지도 위 자리는 손으로 정했어요 (서아시아는 지도 왼쪽 끝 바깥이라 가장자리에).
    // 다른 대륙은 그 지역 나라들의 가운데에 놓아요.
    const HAND: Record<string, [number, number]> = {
      northeastAsia: [262, 205], southeastAsia: [212, 378], southAsia: [84, 300], centralAsia: [100, 168], westAsia: [34, 236],
    };
    const v = VIEWS[id];
    const center = (sub: RegionId): [number, number] => {
      if (HAND[sub]) return HAND[sub];
      const pts = Object.keys(SUBREGION_OF).filter((c) => SUBREGION_OF[c] === sub && COUNTRY_POS[c] && !['RU', 'GL', 'FK'].includes(c)).map((c) => COUNTRY_POS[c]);
      if (!pts.length) return [195, 300];
      const x = pts.reduce((a, p) => a + p[0], 0) / pts.length, y = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      return [Math.max(36, Math.min(354, x * v.kx + v.tx)), Math.max(60, Math.min(520, y * v.ky + v.ty))];
    };
    const subs = r.children.map((sub) => { const [x, y] = center(sub); return { id: sub, name: REGIONS[sub].title, count: 0, x, y, r: 34, target: sub }; });
    const n = Object.fromEntries(r.children.map((sub) => [sub, regionCount(sub, counts)]));
    return withCounts(subs, n);
  }
  const extra = Object.keys(counts)
    .filter((code) => counts[code] > 0 && inRegion(id, code) && !r.bubbles.some((b) => b.id === code))
    .flatMap((code) => {
      const p = placeCountry(code);
      return p ? [{ id: code, name: countryName(code, lang), count: 0, x: p.x, y: p.y, r: 14 }] : [];
    });
  return withCounts([...r.bubbles, ...extra], counts);
}

// 나라별 상담 연락처. 2026-12-28 각 기관 공식 누리집에서 확인, 2026-12-29 한국·일본 번호 다시 확인했어요:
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
