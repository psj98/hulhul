// 2) 원본 화면을 폰 틀에 넣고 문구를 얹어 1290×2796 스토어 이미지로 만들어요. 1·2번은 이어지는 한 장(파노라마)
const { chromium } = require('playwright');
const fs = require('fs');
fs.mkdirSync('../docs/store/out', { recursive: true });
const img = (n) => 'data:image/png;base64,' + fs.readFileSync('scripts/store/raw/' + n + '.png').toString('base64');
const css = `
@font-face { font-family: Jua; src: url(file://${process.cwd()}/node_modules/@expo-google-fonts/jua/400Regular/Jua_400Regular.ttf); }
@font-face { font-family: Plex; src: url(file://${process.cwd()}/node_modules/@expo-google-fonts/ibm-plex-sans-kr/400Regular/IBMPlexSansKR_400Regular.ttf); }
* { margin: 0; box-sizing: border-box; }
body { width: var(--w); height: 2796px; background: #F6F0EA; position: relative; overflow: hidden; font-family: Plex; }
.blob { position: absolute; border-radius: 46% 54% 52% 48% / 55% 45% 55% 45%; opacity: .55; }
.h { position: absolute; font-family: Jua; font-size: 112px; line-height: 1.22; color: #2E2A33; letter-spacing: -1px; white-space: pre-line; }
.s { position: absolute; font-size: 50px; line-height: 1.5; color: #7A6F72; white-space: pre-line; }
.phone { position: absolute; border-radius: 118px; background: #1C1A24; padding: 22px; box-shadow: 0 40px 90px rgba(80,50,40,.22); }
.phone img { display: block; width: 100%; border-radius: 96px; }
`;
const phone = (src, x, y, w, rot = 0) => `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg)"><img src="${img(src)}"></div>`;
const blob = (x, y, s, c, r = 0) => `<div class="blob" style="left:${x}px;top:${y}px;width:${s}px;height:${s * 0.9}px;background:${c};transform:rotate(${r}deg)"></div>`;
const page = (w, inner) => `<html><head><style>${css}</style></head><body style="--w:${w}px">${inner}</body></html>`;
// 5장이 한 줄로 이어져요: 1|2, 3|4 이음새에 폰이 걸쳐 있고 배경 덩어리는 모든 이음새를 넘어가요. 따로 봐도 각 장에 폰이 있어요.
const W = 1290 * 5;
const head = (n, h, s) => `<div class="h" style="left:${1290 * n + 110}px;top:230px">${h}</div><div class="s" style="left:${1290 * n + 114}px;top:560px">${s}</div>`;
const strip = page(W, [
  blob(-160, 1500, 900, '#E9C4B0', 10), blob(1050, 900, 520, '#C9D6C3', -20), blob(1900, 1900, 900, '#BFD0DE', 30),
  blob(3050, 1300, 800, '#EAD9A8', -10), blob(4300, 2000, 900, '#E9C4B0', 20), blob(5500, 1100, 700, '#C9D6C3', 5), blob(700, 2350, 500, '#EAD9A8'),
  head(0, '털어놓으면\n마음이 훌훌', '이름 없이, 세계 어딘가에\n지금의 걱정을 내려놓아요'),
  head(1, '세계 곳곳에\n나와 같은 걱정', '나라별·주제별로 둘러보고\n\'나도 그래요\'를 보내요'),
  head(2, '가볍게 적고\n훌훌 털어내기', '누가 썼는지 아무도 몰라요\n힘든 마음일 땐 상담 번호를 먼저 알려 드려요'),
  head(3, '공감이 오면\n몽글이가 알려 줘요', '누군가 내 걱정에 마음을 보냈어요\n괜찮아지면 \'이제 괜찮아요\''),
  head(4, '해결된 이야기로\n서로 힘을 얻어요', '걱정이 풀린 이야기를 모아 봐요\n다음은 내 차례일지도'),
  phone('world', 120, 900, 860, -4),
  phone('feed', 860, 1020, 860, 5), // 1|2 이음새에 걸쳐요
  phone('world-sheet', 1690, 900, 860, -3),
  phone('write', 2700, 900, 860, -4),
  phone('me', 3440, 1020, 860, 5), // 3|4 이음새에 걸쳐요
  phone('posted', 4270, 900, 860, -3),
  phone('resolved', 5160 + 195, 900, 900, 0),
].join(''));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 2796 } });
  await p.setContent(strip); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: '../docs/store/out/strip.png' });
  for (let n = 0; n < 5; n++) await p.screenshot({ path: `../docs/store/out/${n + 1}.png`, clip: { x: 1290 * n, y: 0, width: 1290, height: 2796 } });
  await b.close();
})();
