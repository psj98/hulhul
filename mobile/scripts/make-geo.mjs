// src/data/geo.ts 를 만들어요: 나라별 지도 위 위치, 나라→대륙·아시아 세부 지역, 확대 지도 배율, 지구본용 땅 모양.
// 실행: npm i --no-save world-atlas@2 topojson-client countries-list i18n-iso-countries && node scripts/make-geo.mjs
// 세계 지도(maps.ts world)와 같은 투영(geoNaturalEarth1, 폭 520, 남극 제외)을 써요.
import fs from 'node:fs';
import * as d3 from 'd3-geo';
import { feature } from 'topojson-client';
import { countries } from 'countries-list';
import iso from 'i18n-iso-countries';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-110m.json');
const all = feature(topo, topo.objects.countries);
const world = { ...all, features: all.features.filter((f) => f.id !== '010') };
const proj = d3.geoNaturalEarth1().fitWidth(520, world);
const path = d3.geoPath(proj);
const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;

// 지도에 이름만 있고 숫자 코드가 없는 나라
const BY_NAME = { Kosovo: 'XK', 'N. Cyprus': 'CY', Somaliland: 'SO' };

// 나라마다 가장 큰 땅덩어리의 중심과 범위 (알래스카·해외 영토 때문에 버블이 엉뚱한 데 가지 않게)
const geo = {};
for (const f of world.features) {
  const code = iso.numericToAlpha2(f.id) ?? BY_NAME[f.properties.name];
  if (!code || geo[code]) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const biggest = polys
    .map((coordinates) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates } }))
    .sort((a, b) => path.area(b) - path.area(a))[0];
  const [x, y] = path.centroid(biggest);
  geo[code] = { x: r1(x), y: r1(y), b: path.bounds(biggest) };
}

// 나라→대륙. 앱에서 써 오던 분류(튀르키예·러시아는 유럽)를 먼저 지켜요.
const KEEP = {
  EU: 'GB IE FR DE NL BE LU ES PT IT CH AT PL CZ SK HU SE NO DK FI IS EE LV LT UA BY RO BG GR HR SI RS BA ME MK AL MD TR RU',
  AS: 'KR JP CN TW HK MN IN PK BD LK NP VN TH MY SG ID PH KH LA MM SA AE IL IR IQ KZ UZ QA KW JO LB',
};
const continentOf = {};
for (const [code, c] of Object.entries(countries)) if (c.continent !== 'AN') continentOf[code] = c.continent;
for (const [c, list] of Object.entries(KEEP)) for (const code of list.split(' ')) continentOf[code] = c;

// 다른 대륙과 지역: 세계 지도를 확대해서 390×600 화면 위쪽(110~470)에 꽉 차게 둬요
function fitContinent(c, only) {
  const codes = Object.keys(geo).filter((code) => (only ? only.includes(code) : continentOf[code] === c));
  const xs = codes.flatMap((code) => [geo[code].b[0][0], geo[code].b[1][0]]);
  const ys = codes.flatMap((code) => [geo[code].b[0][1], geo[code].b[1][1]]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(350 / (x1 - x0), 360 / (y1 - y0));
  return { kx: r3(k), ky: r3(k), tx: r1(195 - k * (x0 + x1) / 2), ty: r1(290 - k * (y0 + y1) / 2) };
}

// 대륙마다 지역으로 한 번 더 나눠요 (UN 지역 구분을 바탕으로, 앱 분류에 맞게 조금 바꿨어요).
// 목록에 없는 나라는 그 대륙의 마지막 지역(기타 섬 등)에 넣어요.
const SUB = {
  AS: {
    northeastAsia: 'KR KP JP CN TW HK MO MN',
    southeastAsia: 'VN TH MY SG ID PH KH LA MM BN CC CX',
    southAsia: 'IN PK BD LK NP BT MV AF IO',
    centralAsia: 'KZ UZ TM KG TJ',
    westAsia: 'SA AE IL PS IR IQ QA KW JO LB SY OM YE BH GE AM AZ',
  },
  EU: {
    westernEurope: 'GB IE FR DE NL BE LU CH AT MC LI',
    northernEurope: 'SE NO DK FI IS EE LV LT FO AX SJ',
    southernEurope: 'ES PT IT GR HR SI RS BA ME MK AL MT SM VA AD XK TR GI CY',
    easternEurope: 'RU UA BY PL CZ SK HU RO BG MD',
  },
  AF: {
    northAfrica: 'EG LY TN DZ MA EH SD',
    westAfrica: 'NG GH CI SN ML BF NE GN SL LR TG BJ MR GM GW CV SH',
    centralAfrica: 'CD CG CM CF TD GA GQ AO ST',
    eastAfrica: 'ET KE TZ UG RW BI SO SS ER DJ MG MW MZ ZM ZW MU SC KM RE YT',
    southernAfrica: 'ZA NA BW LS SZ',
  },
  NA: {
    northernAmerica: 'US CA GL BM PM',
    centralAmerica: 'MX GT BZ HN SV NI CR PA',
    caribbean: 'CU JM HT DO PR BS TT BB',
  },
  SA: {
    andes: 'CO EC PE BO VE',
    brazilGuianas: 'BR GY SR GF',
    southernCone: 'AR CL UY PY FK',
  },
  OC: {
    australiaNZ: 'AU NZ NF',
    pacificIslands: 'PG FJ SB VU NC',
  },
};
const subOf = {};
for (const subs of Object.values(SUB)) for (const [id, list] of Object.entries(subs)) for (const code of list.split(' ')) subOf[code] = id;
for (const [code, c] of Object.entries(continentOf)) {
  if (subOf[code] || !SUB[c]) continue;
  const ids = Object.keys(SUB[c]);
  subOf[code] = ids[ids.length - 1];
}
for (const code of Object.keys(subOf)) if (!SUB[continentOf[code]]?.[subOf[code]]) console.log('check', code, continentOf[code], subOf[code]);
// 확대 범위를 정할 때 빼는 나라 (너무 넓거나 멀리 떨어진 땅)
const SKIP_FIT = ['RU', 'GL', 'FK', 'NF'];

const VIEWS = {
  // 아시아·유럽은 전용 지도(maps.ts)라서, 예전에 손으로 놓은 버블 위치로 맞춰 둔 변환을 그대로 써요
  asia: { kx: 3.309, ky: 3.311, tx: -1171.3, ty: -13.4 },
  europe: { kx: 5.876, ky: 7.248, tx: -1432.3, ty: -44.7 },
  // 북미는 가로로 넓어서 그대로 맞추면 남미까지 다 보여요. 알래스카 서쪽 끝·그린란드는 잘라 내고 미국·캐나다·멕시코에 맞춰요
  northAmerica: { kx: 2.55, ky: 2.55, tx: -71.5, ty: 105.1 },
  southAmerica: fitContinent('SA'),
  africa: fitContinent('AF'),
  // 태평양 작은 섬나라는 날짜변경선 양쪽에 걸쳐 있어서 큰 나라만으로 범위를 정해요
  oceania: fitContinent('OC', ['AU', 'NZ', 'PG']),
  ...Object.fromEntries(
    Object.values(SUB).flatMap((subs) => Object.keys(subs)).map((id) => [id, fitContinent(null, Object.keys(subOf).filter((c) => subOf[c] === id && !SKIP_FIT.includes(c)))]),
  ),
};

// 지구본용 땅 모양 (경도·위도, 소수 첫째 자리)
const landTopo = require('world-atlas/land-110m.json');
const land = feature(landTopo, landTopo.objects.land);
const rnd = (c) => (typeof c[0] === 'number' ? [r1(c[0]), r1(c[1])] : c.map(rnd));
const LAND = { type: 'MultiPolygon', coordinates: land.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).map(rnd) };

const pos = Object.fromEntries(Object.entries(geo).sort().map(([code, g]) => [code, [g.x, g.y]]));
const out = `// 자동 생성 (scripts/make-geo.mjs): Natural Earth 110m. 손으로 고치지 마세요.
/** 나라별 위치: 세계 지도(520×229) 좌표 */
export const COUNTRY_POS: Record<string, [number, number]> = ${JSON.stringify(pos)};
/** 나라 → 대륙 (AF AS EU NA OC SA) */
export const CONTINENT_OF: Record<string, string> = ${JSON.stringify(Object.fromEntries(Object.entries(continentOf).sort()))};
/** 나라 → 대륙 안의 지역 (동북아시아, 서유럽 등) */
export const SUBREGION_OF: Record<string, string> = ${JSON.stringify(Object.fromEntries(Object.entries(subOf).sort()))};
/** 지구본용 땅 (GeoJSON MultiPolygon) */
export const LAND = ${JSON.stringify(LAND)} as const;
/** 대륙 확대 지도 좌표 = 세계 지도 좌표 × k + t */
export const VIEWS = ${JSON.stringify(VIEWS)} as const;
`;
fs.writeFileSync(new URL('../src/data/geo.ts', import.meta.url), out);
console.log(VIEWS);
