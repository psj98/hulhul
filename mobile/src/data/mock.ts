// 지도 위치·나라 이름 같은 고정 데이터예요. 걱정 글과 개수는 서버(src/api.ts)에서 받아요.
import { CONTINENT_OF, COUNTRY_POS, SUBREGION_OF, VIEWS } from './geo';
import { LANG, tr } from '../i18n';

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
  { id: 'NA', name: tr('북아메리카', 'North America', '北アメリカ'), count: 2790, x: 94, y: 46, r: 32, target: 'northAmerica' },
  { id: 'SA', name: tr('남아메리카', 'South America', '南アメリカ'), count: 1040, x: 130, y: 117, r: 22, target: 'southAmerica' },
  { id: 'EU', name: tr('유럽', 'Europe', 'ヨーロッパ'), count: 2280, x: 206, y: 32, r: 29, target: 'europe' },
  { id: 'AF', name: tr('아프리카', 'Africa', 'アフリカ'), count: 740, x: 217, y: 100, r: 19, target: 'africa' },
  { id: 'AS', name: tr('아시아', 'Asia', 'アジア'), count: 6600, x: 294, y: 56, r: 44, hot: true, target: 'asia' },
  { id: 'OC', name: tr('오세아니아', 'Oceania', 'オセアニア'), count: 380, x: 340, y: 138, r: 16, target: 'oceania' },
];

export type RegionId = keyof typeof VIEWS;
type Region = { title: string; continent: string; focus?: string; bubbles: Bubble[]; children?: RegionId[]; parent?: RegionId };

// 대륙 → 그 안의 지역 (나라 목록은 scripts/make-geo.mjs 의 SUB)
const SUBS: Record<string, { id: RegionId; title: string; continent: string; subs: [RegionId, string][] }> = {
  AS: { id: 'asia', title: tr('아시아', 'Asia', 'アジア'), continent: 'AS', subs: [['northeastAsia', tr('동북아시아', 'Northeast Asia', '東アジア')], ['southeastAsia', tr('동남아시아', 'Southeast Asia', '東南アジア')], ['southAsia', tr('남아시아', 'South Asia', '南アジア')], ['centralAsia', tr('중앙아시아', 'Central Asia', '中央アジア')], ['westAsia', tr('서아시아', 'West Asia', '西アジア')]] },
  EU: { id: 'europe', title: tr('유럽', 'Europe', 'ヨーロッパ'), continent: 'EU', subs: [['westernEurope', tr('서유럽', 'Western Europe', '西ヨーロッパ')], ['northernEurope', tr('북유럽', 'Northern Europe', '北ヨーロッパ')], ['southernEurope', tr('남유럽', 'Southern Europe', '南ヨーロッパ')], ['easternEurope', tr('동유럽', 'Eastern Europe', '東ヨーロッパ')]] },
  AF: { id: 'africa', title: tr('아프리카', 'Africa', 'アフリカ'), continent: 'AF', subs: [['northAfrica', tr('북아프리카', 'North Africa', '北アフリカ')], ['westAfrica', tr('서아프리카', 'West Africa', '西アフリカ')], ['centralAfrica', tr('중앙아프리카', 'Central Africa', '中部アフリカ')], ['eastAfrica', tr('동아프리카', 'East Africa', '東アフリカ')], ['southernAfrica', tr('남아프리카', 'Southern Africa', '南部アフリカ')]] },
  NA: { id: 'northAmerica', title: tr('북아메리카', 'North America', '北アメリカ'), continent: 'NA', subs: [['northernAmerica', tr('미국·캐나다', 'US & Canada', 'アメリカ・カナダ')], ['centralAmerica', tr('중앙아메리카', 'Central America', '中央アメリカ')], ['caribbean', tr('카리브해', 'Caribbean', 'カリブ海')]] },
  SA: { id: 'southAmerica', title: tr('남아메리카', 'South America', '南アメリカ'), continent: 'SA', subs: [['andes', tr('안데스', 'Andes', 'アンデス')], ['brazilGuianas', tr('브라질·기아나', 'Brazil & Guianas', 'ブラジル・ギアナ')], ['southernCone', tr('남부 (아르헨티나·칠레)', 'Southern Cone', '南部（アルゼンチン・チリ）')]] },
  OC: { id: 'oceania', title: tr('오세아니아', 'Oceania', 'オセアニア'), continent: 'OC', subs: [['australiaNZ', tr('호주·뉴질랜드', 'Australia & NZ', 'オーストラリア・NZ')], ['pacificIslands', tr('태평양 섬나라', 'Pacific Islands', '太平洋の島々')]] },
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
export function regionBubbles(id: RegionId, counts: Record<string, number>, lang: Lang = LANG): Bubble[] {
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
// 2026-12-29 추가: mohw.gov.tw(1925), sante.gouv.fr(3114), sanidad.gob.es(024), cvv.org.br(188), 1737.org.nz, sos.org.sg(1767),
// pib.gov.in·mohfw(Tele MANAS 14416), 멕시코 Línea de la Vida(800 911 2000)는 정부 산하 CONASAMA 운영, 여러 공공 안내로 확인.
// 2026-12-30 추가: doh.gov.ph(NCMH 1553), kemkes.go.id(Healing119 = 119 내선 8), thailand.go.th·정신보건국(1323), telefonoamico.it(9~24시), 113.nl.
// 베트남은 보건부 공식 상담 번호를 찾지 못해서 넣지 않았어요 (findahelpline 안내).
// 여기에 없는 나라는 위기 화면에서 findahelpline.com 으로 안내해요.
export type Helpline = { name: string; number: string; note: string; tel: string };
export const HELPLINES: Record<string, Helpline[]> = {
  KR: [
    { name: tr('자살예방 상담전화', 'Suicide prevention line', '自殺予防相談電話'), number: '109', note: tr('24시간', '24 hours', '24時間'), tel: '109' },
    { name: tr('정신건강 위기상담', 'Mental health crisis line', 'メンタルヘルス危機相談'), number: '1577-0199', note: tr('24시간', '24 hours', '24時間'), tel: '15770199' },
    { name: tr('청소년 상담 (9~24세)', 'Youth line (ages 9–24)', '青少年相談（9〜24歳）'), number: '1388', note: tr('24시간 · 문자·카톡도 가능', '24 hours · text & KakaoTalk too', '24時間・SMS・カカオトークも可'), tel: '1388' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '119', note: tr('응급', 'Emergency', '緊急'), tel: '119' },
  ],
  US: [
    { name: '988 Suicide & Crisis Lifeline', number: '988', note: tr('24시간 · 문자 가능', '24 hours · text too', '24時間・SMS可'), tel: '988' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '911', note: tr('응급', 'Emergency', '緊急'), tel: '911' },
  ],
  CA: [
    { name: '9-8-8 Suicide Crisis Helpline', number: '988', note: tr('24시간 · 문자 가능', '24 hours · text too', '24時間・SMS可'), tel: '988' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '911', note: tr('응급', 'Emergency', '緊急'), tel: '911' },
  ],
  GB: [
    { name: 'Samaritans', number: '116 123', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '116123' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '999', note: tr('응급', 'Emergency', '緊急'), tel: '999' },
  ],
  IE: [
    { name: 'Samaritans', number: '116 123', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '116123' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  JP: [
    { name: 'よりそいホットライン', number: '0120-279-338', note: tr('24시간 · 무료 · 외국어는 2번 (10~22시)', '24 hours · free · other languages: press 2 (10am–10pm)', '24時間・無料・外国語は2番（10〜22時）'), tel: '0120279338' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '119', note: tr('응급', 'Emergency', '緊急'), tel: '119' },
  ],
  AU: [
    { name: 'Lifeline', number: '13 11 14', note: tr('24시간 · 문자 0477 13 11 14', '24 hours · text 0477 13 11 14', '24時間・SMS 0477 13 11 14'), tel: '131114' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '000', note: tr('응급', 'Emergency', '緊急'), tel: '000' },
  ],
  DE: [
    { name: 'TelefonSeelsorge', number: '0800 111 0 111', note: tr('24시간 · 무료 · 독일어', '24 hours · free · German', '24時間・無料・ドイツ語'), tel: '08001110111' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  TW: [
    { name: '安心專線', number: '1925', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '1925' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '119', note: tr('응급', 'Emergency', '緊急'), tel: '119' },
  ],
  FR: [
    { name: 'Numéro national de prévention du suicide', number: '3114', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '3114' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  ES: [
    { name: 'Línea 024', number: '024', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '024' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  BR: [
    { name: 'CVV', number: '188', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '188' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '192', note: tr('응급', 'Emergency', '緊急'), tel: '192' },
  ],
  NZ: [
    { name: '1737 Need to talk?', number: '1737', note: tr('24시간 · 무료 · 문자 가능', '24 hours · free · text too', '24時間・無料・SMS可'), tel: '1737' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '111', note: tr('응급', 'Emergency', '緊急'), tel: '111' },
  ],
  SG: [
    { name: 'Samaritans of Singapore', number: '1767', note: tr('24시간', '24 hours', '24時間'), tel: '1767' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '995', note: tr('응급', 'Emergency', '緊急'), tel: '995' },
  ],
  IN: [
    { name: 'Tele MANAS', number: '14416', note: tr('24시간 · 무료 · 20여 개 언어', '24 hours · free · about 20 languages', '24時間・無料・約20言語'), tel: '14416' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  MX: [
    { name: 'Línea de la Vida', number: '800 911 2000', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '8009112000' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '911', note: tr('응급', 'Emergency', '緊急'), tel: '911' },
  ],
  PH: [
    { name: 'NCMH Crisis Hotline', number: '1553', note: tr('24시간 · 휴대폰은 0917-899-8727', '24 hours · from mobile: 0917-899-8727', '24時間・携帯からは0917-899-8727'), tel: '1553' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '911', note: tr('응급', 'Emergency', '緊急'), tel: '911' },
  ],
  ID: [
    { name: 'Healing119', number: '119 (ext. 8)', note: tr('무료 · 연결되면 8번', 'Free · press 8 when connected', '無料・つながったら8番'), tel: '119,8' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  TH: [
    { name: '1323', number: '1323', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '1323' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '1669', note: tr('응급', 'Emergency', '緊急'), tel: '1669' },
  ],
  IT: [
    { name: 'Telefono Amico Italia', number: '02 2327 2327', note: tr('매일 9~24시', 'Daily 9am–midnight', '毎日9〜24時'), tel: '0223272327' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
  ],
  NL: [
    { name: '113 Zelfmoordpreventie', number: '0800-0113', note: tr('24시간 · 무료', '24 hours · free', '24時間・無料'), tel: '08000113' },
    { name: tr('지금 위험하다면', "If you're in danger now", '今危ないなら'), number: '112', note: tr('응급', 'Emergency', '緊急'), tel: '112' },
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

export function countryName(code: string, lang: Lang = LANG) {
  const known = lang === 'ja' ? undefined : COUNTRIES[code]?.[lang];
  if (known) return known;
  const bubble = lang === LANG ? Object.values(REGIONS).flatMap((r) => r.bubbles).find((b) => b.id === code) : undefined;
  if (bubble) return bubble.name;
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
  } catch {
    return code; // 이름 정보를 지원하지 않는 기기에서는 나라 코드로 보여요
  }
}
