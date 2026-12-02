// The Word file is used for real lab reports, so it must not change by accident.
// Each fixture's export must hash exactly as the version in use at the lab did.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixtures, hashReport } from './golden-helpers.mjs';

const golden = JSON.parse(readFileSync(new URL('./fixtures/golden.json', import.meta.url), 'utf8'));

test('every fixture has a golden hash', () => {
  assert.deepEqual(Object.keys(golden).sort(), Object.keys(fixtures).sort());
});

for (const [name, data] of Object.entries(fixtures)) {
  test(`Word export is unchanged: ${name}`, async () => {
    assert.equal(await hashReport(data), golden[name], 'The exported .docx differs from the one the lab uses. If that is intended, run: node tests/update-golden.mjs');
  });
}

test('same input, same bytes', async () => {
  const data = fixtures['typical-arabic'];
  assert.equal(await hashReport(data), await hashReport(data));
});

test('Node output matches the browser export checked by hand', async () => {
  // c31a0696e9d7df6a is the hash both the old and the new app gave in the browser for this report.
  assert.ok((await hashReport(fixtures['browser-verified-custom-stationery'])).startsWith('c31a0696e9d7df6a'));
});
