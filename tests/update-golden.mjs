// Writes tests/fixtures/golden.json: the SHA-256 of the Word file each fixture produces.
//
// Only run this on purpose, when the report layout is meant to change. The hashes in git
// were made by docx_builder.js at commit ce16e84, the version in use at the lab.
//
//   node tests/update-golden.mjs
import { writeFileSync } from 'node:fs';
import { hashAll } from './golden-helpers.mjs';

const hashes = await hashAll();
writeFileSync(new URL('./fixtures/golden.json', import.meta.url), JSON.stringify(hashes, null, 2) + '\n');
console.log(`Wrote ${Object.keys(hashes).length} hashes to tests/fixtures/golden.json`);
