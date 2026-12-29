import assert from 'node:assert';
import { older } from '../src/version.ts';
assert(older('1.0.0', '1.0.1'));
assert(older('1.2.9', '1.2.10'));
assert(older('1.9', '1.10.0'));
assert(!older('1.0.0', '1.0.0'));
assert(!older('2.0.0', '1.9.9'));
assert(!older('1.0.0', '1.0'));
console.log('version ok');
