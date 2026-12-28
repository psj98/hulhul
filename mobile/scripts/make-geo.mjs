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

// 손으로 배치한 아시아·유럽 버블에 맞춰, 세계 지도 좌표 → 그 확대 지도 좌표 변환을 구해요 (최소제곱)
const mock = fs.readFileSync(new URL('../src/data/mock.ts', import.meta.url), 'utf8');
function fitHand(region) {
  const block = mock.split(`${region}: {`)[1].split('],')[0];
  const pts = [...block.matchAll(/id: '([A-Z]{2})'.*?x: (\d+), y: (\d+)/g)]
    .filter(([, code]) => geo[code])
    .map(([, code, x, y]) => [geo[code], +x, +y]);
  const fit = (i) => {
    const n = pts.length;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const p of pts) {
      const X = p[0][i ? 'y' : 'x'], Y = p[1 + i];
      sx += X; sy += Y; sxx += X * X; sxy += X * Y;
    }
    const k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return [k, (sy - k * sx) / n];
  };
  const [kx, tx] = fit(0), [ky, ty] = fit(1);
  return { kx: r3(kx), ky: r3(ky), tx: r1(tx), ty: r1(ty) };
}

// 나머지 대륙: 세계 지도를 확대해서 390×600 화면 위쪽(110~470)에 꽉 차게 둬요
function fitContinent(c, only) {
  const codes = Object.keys(geo).filter((code) => (only ? only.includes(code) : continentOf[code] === c));
  const xs = codes.flatMap((code) => [geo[code].b[0][0], geo[code].b[1][0]]);
  const ys = codes.flatMap((code) => [geo[code].b[0][1], geo[code].b[1][1]]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(350 / (x1 - x0), 360 / (y1 - y0));
  return { kx: r3(k), ky: r3(k), tx: r1(195 - k * (x0 + x1) / 2), ty: r1(290 - k * (y0 + y1) / 2) };
}

// 아시아는 5개 지역으로 한 번 더 나눠요. 목록에 없는 아시아 나라는 경도로 가까운 쪽에 넣어요.
const SUB = {
  northeastAsia: 'KR KP JP CN TW HK MO MN',
  southeastAsia: 'VN TH MY SG ID PH KH LA MM BN TL',
  southAsia: 'IN PK BD LK NP BT MV AF',
  centralAsia: 'KZ UZ TM KG TJ',
  westAsia: 'SA AE IL PS IR IQ QA KW JO LB SY OM YE BH GE AM AZ CY',
};
const subOf = {};
for (const [id, list] of Object.entries(SUB)) for (const code of list.split(' ')) subOf[code] = id;
for (const code of Object.keys(continentOf)) {
  if (continentOf[code] !== 'AS' || subOf[code]) continue;
  const p = geo[code];
  subOf[code] = !p ? 'westAsia' : p.x > 400 ? 'northeastAsia' : p.x > 360 ? 'southeastAsia' : p.x > 330 ? 'southAsia' : 'westAsia';
  console.log('auto sub', code, subOf[code]);
}

const VIEWS = {
  asia: fitHand('asia'),
  europe: fitHand('europe'),
  northAmerica: fitContinent('NA'),
  southAmerica: fitContinent('SA'),
  africa: fitContinent('AF'),
  // 태평양 작은 섬나라는 날짜변경선 양쪽에 걸쳐 있어서 큰 나라만으로 범위를 정해요
  oceania: fitContinent('OC', ['AU', 'NZ', 'PG']),
  ...Object.fromEntries(Object.keys(SUB).map((id) => [id, fitContinent(null, Object.keys(subOf).filter((c) => subOf[c] === id && !['RU'].includes(c)))])),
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
/** 아시아 나라 → 세부 지역 */
export const SUBREGION_OF: Record<string, string> = ${JSON.stringify(Object.fromEntries(Object.entries(subOf).sort()))};
/** 지구본용 땅 (GeoJSON MultiPolygon) */
export const LAND = ${JSON.stringify(LAND)} as const;
/** 대륙 확대 지도 좌표 = 세계 지도 좌표 × k + t */
export const VIEWS = ${JSON.stringify(VIEWS)} as const;
`;
fs.writeFileSync(new URL('../src/data/geo.ts', import.meta.url), out);
console.log(VIEWS);
