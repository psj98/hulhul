// src/legal.ts → docs/terms.md, docs/privacy.md (앱스토어에 넣을 공개 링크용). 실행: node --experimental-strip-types scripts/make-legal-docs.ts
import { writeFileSync } from 'node:fs';
import { PRIVACY, TERMS, UPDATED, type LegalDoc } from '../src/legal.ts';
const md = (d: LegalDoc) => [`# 훌훌 ${d.title}`, '', d.intro, '', `${UPDATED} 고침`, '', ...d.sections.flatMap((s) => [`## ${s.h}`, '', ...s.p.map((x) => `- ${x}`), ''])].join('\n');
writeFileSync('../docs/terms.md', md(TERMS));
writeFileSync('../docs/privacy.md', md(PRIVACY));
