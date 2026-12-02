import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { generateDocxClientSide } = require('../docx_builder.js');

export const fixtures = JSON.parse(readFileSync(new URL('./fixtures/reports.json', import.meta.url), 'utf8'));

export async function hashReport(data) {
  const bytes = Buffer.from(await generateDocxClientSide(structuredClone(data)).arrayBuffer());
  return createHash('sha256').update(bytes).digest('hex');
}

export async function hashAll() {
  const out = {};
  for (const [name, data] of Object.entries(fixtures)) out[name] = await hashReport(data);
  return out;
}
