// src/legal.ts → docs/ (GitHub Pages 공개 주소: /privacy, /terms, /en/..., /ja/...). 실행: node --experimental-strip-types scripts/make-legal-docs.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { LEGAL, type LegalDoc } from '../src/legal.ts';
for (const [lang, L] of Object.entries(LEGAL)) {
  const dir = lang === 'ko' ? '../docs' : `../docs/${lang}`;
  mkdirSync(dir, { recursive: true });
  const md = (d: LegalDoc) =>
    [`# ${lang === 'ko' ? '훌훌' : 'HULHUL'} ${d.title}`, '', d.intro, '', lang === 'ko' ? `${L.updated} ${L.edited}` : `${L.edited}: ${L.updated}`, '', ...d.sections.flatMap((s) => [`## ${s.h}`, '', ...s.p.map((x) => `- ${x}`), ''])].join('\n');
  writeFileSync(`${dir}/terms.md`, md(L.terms));
  writeFileSync(`${dir}/privacy.md`, md(L.privacy));
}
