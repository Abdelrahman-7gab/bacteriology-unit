import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { rankAntibiotics, notPicked, filterOrganisms } = require('../js/search.js');
const storage = require('../js/storage.js');
const { DEFAULT_ANTIBIOTICS, DEFAULT_ORGANISMS, DEFAULT_TEMPLATE_CONFIG } = require('../js/data.js');

const first = q => rankAntibiotics(DEFAULT_ANTIBIOTICS, q)[0]?.generic;

test('search finds the expected drug first', () => {
  assert.equal(first('cip'), 'Ciprofloxacin');
  assert.equal(first('augm'), 'Amoxicillin/Clavulanic acid');
  assert.equal(first('sep'), 'Trimethoprim/Sulfamethoxazol');
  assert.equal(first('AMIK'), 'Amikacin');
  assert.equal(rankAntibiotics(DEFAULT_ANTIBIOTICS, 'zzzz').length, 0);
});

test('a drug already in any list is not offered again', () => {
  const lists = [[{ generic: 'Ciprofloxacin' }], [], [{ generic: ' amikacin ' }]];
  const left = notPicked(DEFAULT_ANTIBIOTICS, lists).map(a => a.generic);
  assert.equal(left.length, DEFAULT_ANTIBIOTICS.length - 2);
  assert.ok(!left.includes('Ciprofloxacin') && !left.includes('Amikacin'));
  assert.notEqual(rankAntibiotics(notPicked(DEFAULT_ANTIBIOTICS, lists), 'cip')[0]?.generic, 'Ciprofloxacin');
  assert.equal(notPicked(DEFAULT_ANTIBIOTICS, [[], [], []]).length, DEFAULT_ANTIBIOTICS.length);
});

test('an empty search lists every drug A to Z', () => {
  const all = rankAntibiotics(DEFAULT_ANTIBIOTICS, '  ').map(a => a.generic);
  assert.equal(all.length, DEFAULT_ANTIBIOTICS.length);
  assert.deepEqual(all, [...all].sort((a, b) => a.localeCompare(b)));
});

test('organism search matches anywhere in the name', () => {
  assert.ok(filterOrganisms(DEFAULT_ORGANISMS, 'coli').every(o => /coli/i.test(o.name)));
  assert.ok(filterOrganisms(DEFAULT_ORGANISMS, 'coli').length >= 2);
});

function memoryStore(initial = {}) {
  const m = new Map(Object.entries(initial).map(([k, v]) => [k, JSON.stringify(v)]));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), m };
}

test('an empty browser gets the built-in lists, saved', () => {
  const s = memoryStore();
  assert.equal(storage.loadAntibiotics(s, DEFAULT_ANTIBIOTICS).length, DEFAULT_ANTIBIOTICS.length);
  assert.equal(storage.loadOrganisms(s, DEFAULT_ORGANISMS).length, DEFAULT_ORGANISMS.length);
  assert.ok(s.m.has('bacteriology_antibiotics_db') && s.m.has('bacteriology_organisms_db'));
  assert.deepEqual(storage.loadTemplate(s, DEFAULT_TEMPLATE_CONFIG), DEFAULT_TEMPLATE_CONFIG);
});

test('a lab’s own edits are kept', () => {
  const edited = structuredClone(DEFAULT_ANTIBIOTICS);
  edited.find(a => a.id === 'amikacin').tradeNames.push('Zeta-Test Brand');
  edited.push({ id: 'labcustom', generic: 'Labcustomcillin', category: 'Test', aliases: ['LCX'], tradeNames: ['Customax'] });
  const s = memoryStore({
    bacteriology_antibiotics_db: edited,
    bacteriology_organisms_db: [{ id: 't', name: 'Testella labensis', category: 'Test' }],
    bacteriology_template_config: { unitName: 'Custom Unit', topMargin: 1.5 },
  });
  const ab = storage.loadAntibiotics(s, DEFAULT_ANTIBIOTICS);
  assert.deepEqual(ab.find(a => a.id === 'amikacin').tradeNames, ['Amikin', 'Zeta-Test Brand']);
  assert.ok(ab.some(a => a.generic === 'Labcustomcillin'));
  assert.deepEqual(storage.loadOrganisms(s, DEFAULT_ORGANISMS).map(o => o.name), ['Testella labensis']);
  const tpl = storage.loadTemplate(s, DEFAULT_TEMPLATE_CONFIG);
  assert.equal(tpl.unitName, 'Custom Unit');
  assert.equal(tpl.topMargin, 1.5);
  assert.equal(tpl.footnote1, DEFAULT_TEMPLATE_CONFIG.footnote1);
});

test('built-in drugs missing from a saved list come back, as in the first version', () => {
  const s = memoryStore({ bacteriology_antibiotics_db: DEFAULT_ANTIBIOTICS.filter(a => a.id !== 'amikacin') });
  assert.ok(storage.loadAntibiotics(s, DEFAULT_ANTIBIOTICS).some(a => a.id === 'amikacin'));
  assert.ok(JSON.parse(s.getItem('bacteriology_antibiotics_db')).some(a => a.id === 'amikacin'));
});

test('old typos and the old footnote are corrected on load', () => {
  const s = memoryStore({
    bacteriology_antibiotics_db: [{ id: 'x', generic: 'X', tradeNames: ['Zed', 'Brand ect...'] }],
    bacteriology_template_config: { footnote2: 'Intermediate & resistant antibiotics are listed alphabetically.' },
  });
  assert.deepEqual(storage.loadAntibiotics(s, []).find(a => a.id === 'x').tradeNames, ['Brand etc...', 'Zed']);
  assert.equal(storage.loadTemplate(s, DEFAULT_TEMPLATE_CONFIG).footnote2, DEFAULT_TEMPLATE_CONFIG.footnote2);
});

test('broken saved data falls back to the built-in lists', () => {
  const s = memoryStore();
  s.setItem('bacteriology_antibiotics_db', '{not json');
  s.setItem('bacteriology_template_config', 'null');
  assert.equal(storage.loadAntibiotics(s, DEFAULT_ANTIBIOTICS).length, DEFAULT_ANTIBIOTICS.length);
  assert.deepEqual(storage.loadTemplate(s, DEFAULT_TEMPLATE_CONFIG), DEFAULT_TEMPLATE_CONFIG);
});

test('database import accepts the first version’s export file and a bare list', () => {
  const file = storage.exportDatabase(DEFAULT_ANTIBIOTICS, DEFAULT_ORGANISMS);
  assert.equal(file.version, 2);
  assert.deepEqual(storage.parseImport(JSON.parse(JSON.stringify(file))), { antibiotics: DEFAULT_ANTIBIOTICS, organisms: DEFAULT_ORGANISMS });
  assert.deepEqual(storage.parseImport(DEFAULT_ANTIBIOTICS), { antibiotics: DEFAULT_ANTIBIOTICS });
  assert.equal(storage.parseImport({ hello: 1 }), null);
  assert.equal(storage.parseImport([1, 2]), null);
  assert.equal(storage.parseImport('text'), null);
});

test('a damaged import file is cleaned instead of breaking the app', () => {
  const parsed = storage.parseImport({
    antibiotics: [{ generic: 'Zeta', tradeNames: [null, 'B', 3] }, { nope: 1 }, null, { generic: 'Alpha', aliases: 'x' }],
    organisms: [{ id: 'x' }, { name: 'E. coli', category: 5 }],
  });
  assert.deepEqual(parsed.antibiotics, [
    { generic: 'Zeta', tradeNames: ['B'], id: 'zeta' },
    { generic: 'Alpha', id: 'alpha' },
  ]);
  assert.deepEqual(parsed.organisms, [{ name: 'E. coli', id: 'e__coli' }]);
  assert.equal(storage.parseImport({ antibiotics: [{ nope: 1 }] }), null);
  assert.equal(storage.parseImport([{ generic: '' }]), null);
});

test('damaged saved data is repaired on load, and valid data is left alone', () => {
  const s = memoryStore({
    bacteriology_antibiotics_db: [{ id: 'a', generic: 'A', tradeNames: [null, 'b'] }, { id: 'bad' }],
    bacteriology_organisms_db: [{ id: 'x' }, { id: 'y', name: 'B' }, { id: 'z', name: 'A' }],
  });
  const abs = storage.loadAntibiotics(s, DEFAULT_ANTIBIOTICS);
  assert.deepEqual(abs[0], { id: 'a', generic: 'A', tradeNames: ['b'] });
  assert.ok(abs.every(a => typeof a.generic === 'string'));
  assert.deepEqual(storage.loadOrganisms(s, DEFAULT_ORGANISMS).map(o => o.name), ['A', 'B']);
  assert.equal(JSON.parse(s.getItem('bacteriology_organisms_db')).length, 2);

  const good = DEFAULT_ORGANISMS.slice(0, 3);
  const g = memoryStore({ bacteriology_organisms_db: good });
  const before = g.getItem('bacteriology_organisms_db');
  storage.loadOrganisms(g, DEFAULT_ORGANISMS);
  assert.equal(g.getItem('bacteriology_organisms_db'), before);
});
