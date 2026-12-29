// 스토어 이미지 다시 만들기 (mobile 폴더에서): 웹 서버를 켜고, 언어마다(ko·en·ja)
//   STORE_LANG=en node scripts/store/1-capture.js && STORE_LANG=en node scripts/store/2-compose.js
// 1) 예시 데이터로 화면 원본을 찍어요 (실제 DB는 안 건드려요). 예시 글은 스크린샷용으로 지어낸 글이에요
const { chromium } = require('playwright');
const L = process.env.STORE_LANG || 'ko';
const OUT = `scripts/store/raw/${L}`;
require('fs').mkdirSync(OUT, { recursive: true });
const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
const P = (id, country, topic, body, m, r, lang = L) => ({ id, country, topic, body, lang, created_at: ago(m), likes: 0, liked: false, mine: false, reactions: r, my_reaction: null });
// 언어별: 피드 나라, 글
const D = {
  ko: { country: 'KR', locale: 'ko-KR', topicLabel: '일·학업', feed: [
    '내일 발표인데 준비한 게 자꾸 부족해 보여요. 다들 이런 기분 느껴 본 적 있나요?',
    '친구한테 서운한 게 있는데 말하면 사이가 멀어질까 봐 계속 참고 있어요.',
    '이번 달 월세 내고 나면 남는 게 거의 없어요. 언제쯤 숨 좀 돌릴 수 있을까요.',
    '부모님이 나이 드시는 게 보여서 마음이 쓰여요.'],
    mine: ['내일 발표인데 준비한 게 자꾸 부족해 보여요.', '건강검진 결과 기다리는 게 너무 떨려요.'],
    resolved: [['JP', 'work', '面接、受かりました！ここで励ましてくれた人たち、ありがとう。', 'ja'], ['KR', 'health', '검사 결과 괜찮대요. 일주일 내내 걱정했는데 이제야 잠이 올 것 같아요.', 'ko'], ['US', 'relation', 'Talked to my sister after two years. It went better than I feared.', 'en']] },
  en: { country: 'US', locale: 'en-US', topicLabel: 'Work & study', feed: [
    "Big presentation tomorrow and everything I prepared feels not good enough. Anyone else feel like this?",
    "Something my friend said really hurt, but I'm scared bringing it up will push us apart.",
    "After rent this month there's almost nothing left. When do I get to breathe a little?",
    "Watching my parents get older lately and it weighs on me."],
    mine: ["Big presentation tomorrow and everything feels not good enough.", "So nervous waiting for my test results."],
    resolved: [['US', 'relation', 'Talked to my sister after two years. It went better than I feared.', 'en'], ['GB', 'health', 'Results came back fine. Worried all week, finally think I can sleep.', 'en'], ['JP', 'work', '面接、受かりました！ここで励ましてくれた人たち、ありがとう。', 'ja']] },
  ja: { country: 'JP', locale: 'ja-JP', topicLabel: '仕事・勉強', feed: [
    '明日プレゼンなのに、準備したものが全部足りない気がする。こういう気持ちになったことある？',
    '友だちに言われたことが引っかかってるけど、言ったら気まずくなりそうで我慢してる。',
    '今月は家賃を払うとほとんど残らない。いつになったら少し余裕ができるんだろう。',
    '最近、親が年をとったなと感じて胸がざわざわする。'],
    mine: ['明日プレゼンなのに、準備が足りない気がする。', '健康診断の結果を待つのがすごく怖い。'],
    resolved: [['JP', 'work', '面接、受かりました！ここで励ましてくれた人たち、ありがとう。', 'ja'], ['KR', 'health', '검사 결과 괜찮대요. 일주일 내내 걱정했는데 이제야 잠이 올 것 같아요.', 'ko'], ['US', 'relation', 'Talked to my sister after two years. It went better than I feared.', 'en']] },
}[L];
const topics = ['work', 'relation', 'money', 'family'];
const rs = [{ metoo: 48, cheer: 21, hug: 9 }, { metoo: 31, hug: 14 }, { metoo: 27, cheer: 12 }, { metoo: 22, hug: 8 }];
const posts = D.feed.map((body, i) => P(String(i + 1), D.country, topics[i], body, [12, 35, 58, 120][i], rs[i]));
const resolved = D.resolved.map(([c, t, body, lang], i) => P('r' + i, c, t, body, [300, 420, 700][i], [{ cheer: 64, metoo: 12 }, { cheer: 88, hug: 20 }, { cheer: 51, hug: 17 }][i], lang));
const counts = [['KR', 128], ['JP', 64], ['US', 92], ['GB', 37], ['DE', 21], ['FR', 18], ['BR', 26], ['AU', 15], ['IN', 33], ['CA', 19], ['MX', 11], ['ZA', 7]].map(([country, n]) => ({ country, n }));
const mine = [
  { id: '9', topic: 'work', body: D.mine[0], created_at: ago(60 * 26), likes: 17, resolved: false, reactions: { metoo: 12, cheer: 5 }, expires_at: null, hidden: false },
  { id: '8', topic: 'health', body: D.mine[1], created_at: ago(60 * 24 * 9), likes: 31, resolved: true, reactions: { metoo: 9, cheer: 22 }, expires_at: null, hidden: false },
];
const fake = {
  country_counts: counts, country_posts: posts, topic_posts: posts, resolved_posts: resolved, my_posts: mine, topic_today: 23,
  topic_week: [{ topic: 'work', n: 214 }, { topic: 'relation', n: 158 }, { topic: 'money', n: 97 }],
};
(async () => {
  const b = await chromium.launch();
    // 밤(23~5시)엔 앱이 어두운 색으로 바뀌어서, 지금 오후 2시인 시간대로 찍어요
  const off = ((14 - new Date().getUTCHours()) % 24 + 24) % 24, h = off > 12 ? off - 24 : off;
  const tz = h === 0 ? 'Etc/UTC' : `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}`;
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, locale: D.locale, timezoneId: tz });
  await c.addInitScript((l) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('agreed', '2026년 12월 29일'); localStorage.setItem('seenLikes', '36'); localStorage.setItem('lang', l); } }, L);
  await c.route(/rest\/v1\/rpc\/(\w+)/, (r) => { const fn = r.request().url().match(/rpc\/(\w+)/)[1]; return fn in fake ? r.fulfill({ json: fake[fn] }) : r.continue(); });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  const shot = async (url, name, before) => { await p.goto('http://localhost:8081' + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); if (before) await before(); await p.screenshot({ path: `${OUT}/${name}.png` }); };
  await shot('/world', 'world');
  await shot('/world', 'world-sheet', async () => { await p.mouse.wheel(0, 620); await p.waitForTimeout(900); });
  await shot('/country/' + D.country, 'feed');
  await shot('/write', 'write', async () => { await p.locator('textarea').first().fill(D.feed[0]); await p.getByText(D.topicLabel, { exact: true }).first().click(); });
  await shot('/posted', 'posted');
  await shot('/me', 'me');
  await shot('/topic/resolved', 'resolved');
  await b.close();
})();
