// 스토어 이미지 다시 만들기 (mobile 폴더에서): 웹 서버를 켜고 node scripts/store/1-capture.js && node scripts/store/2-compose.js
// 1) 예시 데이터로 화면 원본을 찍어요 (실제 DB는 안 건드려요)
const { chromium } = require('playwright');
require('fs').mkdirSync('scripts/store/raw', { recursive: true });
const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
const P = (id, country, topic, body, m, r) => ({ id, country, topic, body, lang: 'ko', created_at: ago(m), likes: 0, liked: false, mine: false, reactions: r, my_reaction: null });
const posts = [
  P('1', 'KR', 'work', '내일 발표인데 준비한 게 자꾸 부족해 보여요. 다들 이런 기분 느껴 본 적 있나요?', 12, { metoo: 48, cheer: 21, hug: 9 }),
  P('2', 'KR', 'relation', '친구한테 서운한 게 있는데 말하면 사이가 멀어질까 봐 계속 참고 있어요.', 35, { metoo: 31, hug: 14 }),
  P('3', 'KR', 'money', '이번 달 월세 내고 나면 남는 게 거의 없어요. 언제쯤 숨 좀 돌릴 수 있을까요.', 58, { metoo: 27, cheer: 12 }),
  P('5', 'KR', 'family', '부모님이 나이 드시는 게 보여서 마음이 쓰여요.', 120, { metoo: 22, hug: 8 }),
];
const resolved = [
  P('r1', 'JP', 'work', '面接、受かりました！ここで励ましてくれた人たち、ありがとう。', 300, { cheer: 64, metoo: 12 }),
  P('r2', 'KR', 'health', '검사 결과 괜찮대요. 일주일 내내 걱정했는데 이제야 잠이 올 것 같아요.', 420, { cheer: 88, hug: 20 }),
  P('r3', 'US', 'relation', 'Talked to my sister after two years. It went better than I feared.', 700, { cheer: 51, hug: 17 }),
];
const counts = [['KR', 128], ['JP', 64], ['US', 92], ['GB', 37], ['DE', 21], ['FR', 18], ['BR', 26], ['AU', 15], ['IN', 33], ['CA', 19], ['MX', 11], ['ZA', 7]].map(([country, n]) => ({ country, n }));
const mine = [
  { id: '9', topic: 'work', body: '내일 발표인데 준비한 게 자꾸 부족해 보여요.', created_at: ago(60 * 26), likes: 17, resolved: false, reactions: { metoo: 12, cheer: 5 }, expires_at: null },
  { id: '8', topic: 'health', body: '건강검진 결과 기다리는 게 너무 떨려요.', created_at: ago(60 * 24 * 9), likes: 31, resolved: true, reactions: { metoo: 9, cheer: 22 }, expires_at: null },
];
const fake = {
  country_counts: counts, country_posts: posts, topic_posts: posts, resolved_posts: resolved, my_posts: mine, topic_today: 23,
  topic_week: [{ topic: 'work', n: 214 }, { topic: 'relation', n: 158 }, { topic: 'money', n: 97 }],
};
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await c.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('agreed', '2026년 12월 29일'); localStorage.setItem('seenLikes', '36'); } });
  await c.route(/rest\/v1\/rpc\/(\w+)/, (r) => { const fn = r.request().url().match(/rpc\/(\w+)/)[1]; return fn in fake ? r.fulfill({ json: fake[fn] }) : r.continue(); });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  const shot = async (url, name, before, full) => { await p.goto('http://localhost:8081' + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); if (before) await before(); await p.screenshot({ path: `scripts/store/raw/${name}.png`, fullPage: !!full }); };
  await shot('/world', 'world');
  await shot('/world', 'world-sheet', async () => { await p.mouse.wheel(0, 620); await p.waitForTimeout(900); });
  await shot('/country/KR', 'feed');
  await shot('/write', 'write', async () => { await p.locator('textarea').first().fill('내일 발표인데 준비한 게 자꾸 부족해 보여요. 다들 이런 기분 느껴 본 적 있나요?'); await p.getByText('일·학업', { exact: true }).first().click(); });
  await shot('/posted', 'posted');
  await shot('/me', 'me');
  await shot('/topic/resolved', 'resolved');
  await b.close();
})();
