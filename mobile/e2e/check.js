// 훌훌 전체 흐름 점검 (실제 서버에 [test] 글을 올렸다가 마지막에 지워요)
// 1) 웹 서버 켜기: EXPO_OFFLINE=1 CI=1 npx expo start --web --port 8081
// 2) 다른 창에서: node e2e/check.js   (스크린샷은 e2e/out/ 에 저장돼요)
// 실패하면 끝에 FAIL 이 보이고 종료 코드가 1이에요.
const { chromium } = require('playwright');
const fs = require('fs');
const U = process.env.URL || 'http://localhost:8081';
const OUT = __dirname + '/out';
fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
const ok = (name, v) => { console.log((v ? 'PASS ' : 'FAIL ') + name); if (!v) failed++; };
const wait = (p, ms = 1500) => p.waitForTimeout(ms);

(async () => {
  const b = await chromium.launch();
  const mk = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
    const p = await c.newPage();
    p.on('pageerror', (e) => { console.log('PAGE ERROR', e.message); failed++; });
    p.on('dialog', (d) => { p.lastDialog = d.message(); d.accept(); });
    await p.goto(U + '/', { waitUntil: 'networkidle' }); await wait(p);
    await p.getByText('동의하고 시작하기').click(); await wait(p, 2500);
    return p;
  };
  const go = async (p, path, ms = 2000) => { await p.goto(U + path, { waitUntil: 'networkidle' }); await wait(p, ms); };
  const body = `[test] 점검 ${Date.now() % 100000}`;
  const A = await mk();
  let B;
  try {
    ok('onboarding → world', A.url().endsWith('/world'));
    // 글쓰기: 글자 수 안내, 마음 추천, 임시저장
    await go(A, '/write', 1200);
    const box = A.locator('textarea').first();
    await box.fill('가'.repeat(460));
    ok('char warning', (await A.getByText(/40자 남았어요/).count()) === 1);
    await box.fill('[test] 요즘은 다 놓고 싶어요');
    ok('mind nudge', (await A.getByText("'마음'으로 바꾸기").count()) === 1);
    await box.fill(body);
    await go(A, '/world', 800); await go(A, '/write', 1200);
    ok('draft kept', (await A.locator('textarea').first().inputValue()) === body);
    await A.getByText('훌훌 털어놓기', { exact: true }).click(); await wait(A, 2500);
    ok('posted', A.url().endsWith('/posted'));
    // 도배
    await go(A, '/write', 1200);
    await A.locator('textarea').first().fill(body + '!!');
    await A.getByText('훌훌 털어놓기', { exact: true }).click(); await wait(A, 2500);
    ok('duplicate blocked', /같은 글/.test(A.lastDialog || '') && !A.url().endsWith('/posted'));
    await A.locator('textarea').first().fill('');
    // 고치기
    await go(A, '/me');
    await A.getByLabel('글 메뉴').first().click(); await A.getByText('고치기', { exact: true }).click(); await wait(A, 1200);
    await A.locator('textarea').first().fill(body + ' (고침)');
    await A.getByText(/고치기|훌훌 털어놓기/).last().click(); await wait(A, 2500);
    await go(A, '/me');
    ok('edited', (await A.getByText(body + ' (고침)').count()) === 1);
    // 다른 사람이 공감 → 새 공감 배너
    B = await mk();
    await go(B, '/country/KR', 2500);
    ok('other user sees post', (await B.getByText(body + ' (고침)').count()) === 1);
    await B.getByRole('button', { name: /^나도 그래요/ }).first().click(); await wait(B);
    await go(A, '/world', 800); await go(A, '/me', 2500);
    ok('new likes banner', (await A.getByText(/새 공감 1개가 왔어요/).count()) === 1);
    // 해결 → 해결된 이야기 + 회고
    await A.getByText('이제 괜찮아요').first().click(); await wait(A, 2000);
    ok('recap', (await A.getByText(/해결됐어요$/).count()) >= 1);
    await A.screenshot({ path: OUT + '/me.png' });
    await go(A, '/topic/resolved');
    ok('resolved feed', (await A.getByText(body + ' (고침)').count()) === 1);
    // 지도: 이번 주 걱정
    await go(A, '/world', 2500);
    ok('weekly topics', (await A.getByText('이번 주 세계가 가장 많이 털어놓은 걱정').count()) === 1);
    await A.screenshot({ path: OUT + '/world.png', fullPage: true });
    // 앱 정보
    await go(A, '/about');
    ok('about', (await A.getByText('오픈소스 라이선스').count()) === 1);
    await A.screenshot({ path: OUT + '/about.png' });
  } finally {
    // 지우기 (실패해도 정리)
    await go(A, '/me');
    while ((await A.getByLabel('글 메뉴').count()) > 0) {
      await A.getByLabel('글 메뉴').first().click(); await A.getByText('지우기', { exact: true }).click(); await wait(A, 2000);
    }
    ok('cleaned up', (await A.getByText(/\[test\]/).count()) === 0);
    // 테스트 계정도 설정 → 내 데이터 모두 지우기로 서버에서 지워요. 지운 뒤 새 익명 계정이 생기지 않게 가입 요청은 막아요
    for (const p of [A, B].filter(Boolean)) {
      await p.context().route('**/auth/v1/signup**', (r) => r.abort());
      await go(p, '/settings', 1500);
      const wiped = p.waitForResponse((r) => r.url().includes('/rpc/delete_my_data'));
      await p.getByText('내 데이터 모두 지우기', { exact: true }).click();
      ok('test account deleted', (await wiped).ok());
    }
    await b.close();
  }
  console.log(failed ? `\n${failed} FAIL` : '\nALL PASS');
  process.exit(failed ? 1 : 0);
})();
