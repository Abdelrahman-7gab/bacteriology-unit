// buildReportData() must return what the first version's getReportData() returned for the same form.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildReportData, formatIsoDateToDisplay, sanitizeFileNamePart, buildExportFileName, sortedTrades } = require('../js/report.js');
const { DEFAULT_TEMPLATE_CONFIG } = require('../js/data.js');
const { fixtures } = await import('./golden-helpers.mjs');

const form = over => ({
  title: 'السيدة/', name: '', doctorTitle: 'الأستاذ الدكتور/', doctorName: '', labCode: '', age: '', unit: 'Years', sex: 'Female',
  sampled: '2026-12-01', reported: '2026-12-02', count: '>105 organisms/ml of the same species', organism: '', std: '', comment: '', ...over,
});
const lists = (s = [], i = [], r = []) => {
  let n = 0;
  const rows = a => a.map(([generic, trade]) => ({ id: 'r' + n++, generic, trade }));
  return { sensitive: rows(s), intermediate: rows(i), resistant: rows(r) };
};
const withoutRowIds = d => ({ ...d, ...Object.fromEntries(['sensitive', 'intermediate', 'resistant'].map(k => [k, d[k].map(({ rowId, ...r }) => r)])) });

test('matches the first version for the report checked in the browser', () => {
  const template = { ...DEFAULT_TEMPLATE_CONFIG, unitName: 'Custom Microbiology Unit', medicalDirectorName: 'Dr. Test Name', topMargin: 1.5 };
  const data = buildReportData(
    form({ name: ' منى أحمد ', labCode: '123/45', age: '34', doctorName: 'سامح يوسف', organism: 'Testella labensis', std: 'CLSI', comment: 'Repeat test.' }),
    lists(
      [['Spiramycin', 'Rovamycine'], ['Amikacin', 'Amikin, Zeta-Test Brand'], ['Labcustomcillin', 'Customax']],
      [['Amoxicillin/Clavulanic acid', 'Amoxilanic, Augementin, Curam, Deltaclav, E-Moxclav, Hibiotic, Magnabiotic, Megamox.']],
      [['Ciprofloxacin', 'Baflox, Cifran, Cipro, Ciprocin, Ciprofar, Miocen, Raniflox, Serviflox']],
    ),
    template,
  );
  // The patient block below is copied from the first version's getReportData() output.
  assert.deepEqual(data.patient, {
    title: 'السيدة/', name: 'منى أحمد', fullName: 'السيدة/ منى أحمد', doctorTitle: 'الأستاذ الدكتور/', doctorName: 'سامح يوسف',
    referredBy: 'الأستاذ الدكتور/ سامح يوسف', labCode: '123/45', age: '34', ageUnit: 'Years', sex: 'Female', ageAndSex: '34 Years, Female',
    dateSamplingRaw: '2026-12-01', dateReportRaw: '2026-12-02', dateSampling: '1/12/2026', dateReport: '2/12/2026',
  });
  assert.deepEqual(withoutRowIds(data), fixtures['browser-verified-custom-stationery']);
});

test('empty rows are left out and text is trimmed', () => {
  const d = buildReportData(form({}), lists([['  Amikacin ', ' Amikin '], ['   ', 'x']]), DEFAULT_TEMPLATE_CONFIG);
  assert.deepEqual(d.sensitive, [{ rowId: 'r0', generic: 'Amikacin', trade: 'Amikin' }]);
});

test('titles and age join as before', () => {
  const p = f => buildReportData(form(f), lists(), DEFAULT_TEMPLATE_CONFIG).patient;
  assert.equal(p({ title: '', name: 'Omar' }).fullName, 'Omar');
  assert.equal(p({ title: 'السيد/', name: '' }).fullName, 'السيد/');
  assert.equal(p({ doctorName: '' }).referredBy, 'الأستاذ الدكتور/');
  assert.equal(p({ doctorTitle: '', doctorName: 'Ali' }).referredBy, 'Ali');
  assert.equal(p({ age: '8', unit: 'Months', sex: 'Male' }).ageAndSex, '8 Months, Male');
  assert.equal(p({ age: '8', sex: '' }).ageAndSex, '8 Years');
  assert.equal(p({ age: '' }).ageAndSex, 'Female');
});

test('dates show as d/m/yyyy', () => {
  assert.equal(formatIsoDateToDisplay('2026-03-07'), '7/3/2026');
  assert.equal(formatIsoDateToDisplay(''), '');
  assert.equal(formatIsoDateToDisplay('7/3/2026'), '7/3/2026');
});

test('export file names', () => {
  assert.equal(sanitizeFileNamePart(' منى / أحمد: test '), 'منى_أحمد_test');
  assert.match(buildExportFileName('Bacteriology_Report', 'منى أحمد', '.docx', '2026-12-02'), /^Bacteriology_Report_منى_أحمد_2026-12-02_\d{6}\.docx$/);
  assert.match(buildExportFileName('bacteriology_lab_data', '', '.json'), /^bacteriology_lab_data_\d{4}-\d{2}-\d{2}_\d{6}\.json$/);
});

test('the count field shows powers only where the Word file raises them', () => {
  const { countForDisplay, countFromDisplay } = require('../js/report.js');
  assert.equal(countForDisplay('>105 organisms/ml of the same species'), '>10⁵ organisms/ml of the same species');
  assert.equal(countForDisplay('104 - 105 organisms/ml'), '10⁴ - 10⁵ organisms/ml');
  assert.equal(countForDisplay('<104 organisms/ml (Non-significant bacteriuria)'), '<10⁴ organisms/ml (Non-significant bacteriuria)');
  // Not in the builder's position, so left as typed: part of a longer number, or after a letter.
  assert.equal(countForDisplay('1050 CFU/ml'), '1050 CFU/ml');
  assert.equal(countForDisplay('x105 CFU'), 'x105 CFU');
  assert.equal(countForDisplay('More than 100,000 CFU/ml'), 'More than 100,000 CFU/ml');
  for (const data of Object.values(fixtures)) {
    assert.equal(countFromDisplay(countForDisplay(data.bacterial_count)), data.bacterial_count);
    assert.equal(countForDisplay(data.bacterial_count).length, data.bacterial_count.length);
  }
});

test('a count shown with powers exports the exact same Word file', async () => {
  const { countForDisplay } = require('../js/report.js');
  const { hashReport } = await import('./golden-helpers.mjs');
  const golden = JSON.parse((await import('node:fs')).readFileSync(new URL('./fixtures/golden.json', import.meta.url), 'utf8'));
  for (const name of ['typical-arabic', 'count-10-4-to-10-5', 'non-significant-no-organism']) {
    const shown = { ...fixtures[name], bacterial_count: countForDisplay(fixtures[name].bacterial_count) };
    const fromForm = buildReportData(form({ count: shown.bacterial_count }), lists(), DEFAULT_TEMPLATE_CONFIG);
    assert.equal(fromForm.bacterial_count, fixtures[name].bacterial_count);
    assert.equal(await hashReport({ ...fixtures[name], bacterial_count: fromForm.bacterial_count }), golden[name]);
  }
});

test('trade names are listed A to Z, ignoring case', () => {
  assert.equal(sortedTrades({ tradeNames: ['zeta', 'Alpha', 'beta'] }), 'Alpha, beta, zeta');
  assert.equal(sortedTrades({}), '');
});
