// 앱 정보 화면의 오픈소스 라이선스 목록을 만들어요: node scripts/make-licenses.mjs
// package.json 의 dependencies 만 (앱에 실제로 들어가는 것) 읽어요. 패키지를 더하면 다시 실행해요.
import { readFileSync, writeFileSync } from 'node:fs';
const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies).sort();
const rows = deps.map((name) => {
  const p = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'));
  const license = typeof p.license === 'string' ? p.license : p.license?.type ?? 'see package';
  return { name, version: p.version, license };
});
writeFileSync('src/data/licenses.ts', `// scripts/make-licenses.mjs 로 만들어요. 손으로 고치지 마세요.\nexport const LICENSES: { name: string; version: string; license: string }[] = ${JSON.stringify(rows, null, 2)};\n`);
console.log(rows.length, 'packages;', [...new Set(rows.map((r) => r.license))].join(', '));
