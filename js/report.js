// @ts-check
// The report data handed to generateDocxClientSide(). Its shape is the contract with
// docx_builder.js and must stay exactly what the first version's getReportData() returned.
(function (root) {
  'use strict';

  /** @typedef {'sensitive' | 'intermediate' | 'resistant'} ListKey */
  /** @typedef {{ id: string, generic: string, trade: string, fresh?: boolean }} ListRow */
  /** @typedef {Record<ListKey, ListRow[]>} Lists */
  /**
   * What the form holds, read from the screen.
   * @typedef {{ title: string, name: string, doctorTitle: string, doctorName: string, labCode: string,
   *   age: string, unit: string, sex: string, sampled: string, reported: string,
   *   count: string, organism: string, std: string, comment: string }} FormValues
   */
  /** @typedef {{ rowId: string, generic: string, trade: string }} ReportRow */
  /**
   * @typedef {{
   *   template_config: Record<string, any>,
   *   patient: { title: string, name: string, fullName: string, doctorTitle: string, doctorName: string,
   *     referredBy: string, labCode: string, age: string, ageUnit: string, sex: string, ageAndSex: string,
   *     dateSamplingRaw: string, dateReportRaw: string, dateSampling: string, dateReport: string },
   *   bacterial_count: string, bacteria_name: string, sensitivity_standard: string, comment: string,
   *   sensitive: ReportRow[], intermediate: ReportRow[], resistant: ReportRow[]
   * }} ReportData
   */

  /** @type {Record<ListKey, string>} */
  const LABEL = { sensitive: 'Sensitive', intermediate: 'Intermediate', resistant: 'Resistant' };

  /** 2026-12-02 becomes 2/12/2026, as in the first version. @param {string} iso */
  function formatIsoDateToDisplay(iso) {
    if (!iso) return '';
    if (iso.includes('/')) return iso;
    const p = iso.split('-');
    return p.length === 3 ? `${parseInt(p[2], 10)}/${parseInt(p[1], 10)}/${p[0]}` : iso;
  }

  /** Today as yyyy-mm-dd in local time. */
  function todayIso(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** @param {string} t */
  function sanitizeFileNamePart(t) {
    return (t || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);
  }

  /** Same file names as the first version, e.g. Bacteriology_Report_منى_2026-12-02_048213.docx
   * @param {string} prefix @param {string} label @param {string} ext @param {string} [isoDate] */
  function buildExportFileName(prefix, label, ext, isoDate) {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(isoDate || '') ? isoDate : new Date().toISOString().slice(0, 10);
    const suffix = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    return [prefix, sanitizeFileNamePart(label), date, suffix].filter(Boolean).join('_') + ext;
  }

  // The bacterial count field shows 10⁵ as a power. docx_builder.js turns "105" into 10 with a
  // superscript 5 only in this position: after the start, a space, >, < or ~, and before a space,
  // , / . ) - or the end. The field uses the same rule, and the report data gets plain digits back,
  // so the Word file is byte for byte what it was.
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const COUNT_PLAIN = /(^|[\s><~])10([456789])(?=[\s,/.)-]|$)/g;
  const COUNT_RAISED = /(^|[\s><~])10([⁴⁵⁶⁷⁸⁹])(?=[\s,/.)-]|$)/g;

  /** ">105 organisms/ml" becomes ">10⁵ organisms/ml". Keeps the length, so the caret stays put.
   * @param {string} text */
  function countForDisplay(text) {
    return (text || '').replace(COUNT_PLAIN, (_, before, d) => before + '10' + SUP[+d]);
  }

  /** The reverse of countForDisplay: ">10⁵ organisms/ml" becomes ">105 organisms/ml".
   * @param {string} text */
  function countFromDisplay(text) {
    return (text || '').replace(COUNT_RAISED, (_, before, s) => before + '10' + SUP.indexOf(s));
  }

  /** Trade names A to Z, comma separated. @param {{ tradeNames?: string[] }} ab */
  function sortedTrades(ab) {
    return [...(ab.tradeNames || [])].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })).join(', ');
  }

  /**
   * @param {FormValues} f
   * @param {Lists} lists
   * @param {Record<string, any>} template
   * @returns {ReportData}
   */
  function buildReportData(f, lists, template) {
    const name = f.name.trim(), doctorName = f.doctorName.trim(), age = f.age.trim();
    const fullName = f.title ? `${f.title} ${name}`.trim() : name;
    const referredBy = f.doctorTitle ? (doctorName ? `${f.doctorTitle} ${doctorName}` : f.doctorTitle) : doctorName;
    let ageAndSex = '';
    if (age && f.sex) ageAndSex = `${age} ${f.unit}, ${f.sex}`;
    else if (age) ageAndSex = `${age} ${f.unit}`;
    else if (f.sex) ageAndSex = f.sex;
    /** @param {ListKey} k */
    const section = k => lists[k].filter(r => r.generic.trim()).map(r => ({ rowId: r.id, generic: r.generic.trim(), trade: (r.trade || '').trim() }));
    return {
      template_config: template,
      patient: {
        title: f.title, name, fullName, doctorTitle: f.doctorTitle, doctorName, referredBy,
        labCode: f.labCode.trim(), age, ageUnit: f.unit, sex: f.sex, ageAndSex,
        dateSamplingRaw: f.sampled, dateReportRaw: f.reported,
        dateSampling: formatIsoDateToDisplay(f.sampled), dateReport: formatIsoDateToDisplay(f.reported),
      },
      bacterial_count: countFromDisplay(f.count).trim(), bacteria_name: f.organism.trim(), sensitivity_standard: f.std.trim(), comment: f.comment.trim(),
      sensitive: section('sensitive'), intermediate: section('intermediate'), resistant: section('resistant'),
    };
  }

  const api = { LABEL, formatIsoDateToDisplay, todayIso, sanitizeFileNamePart, buildExportFileName, countForDisplay, countFromDisplay, sortedTrades, buildReportData };
  root.BU = root.BU || {};
  root.BU.report = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(/** @type {any} */ (typeof window !== 'undefined' ? window : globalThis));
