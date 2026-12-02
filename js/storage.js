// @ts-check
// Saved data. The keys and the loading steps are the first version's, so a lab's own
// antibiotics, organisms and stationery read back unchanged after the update.
(function (root) {
  'use strict';

  const KEYS = {
    antibiotics: 'bacteriology_antibiotics_db',
    organisms: 'bacteriology_organisms_db',
    template: 'bacteriology_template_config',
    draft: 'bacteriology_report_draft', // new in this version
  };
  const LEGACY_FOOTNOTE2 = 'Intermediate & resistant antibiotics are listed alphabetically.';

  /** @typedef {{ getItem(k: string): string | null, setItem(k: string, v: string): void, removeItem(k: string): void }} KeyValueStore */

  /** @template T @param {T} x @returns {T} */
  const clone = x => JSON.parse(JSON.stringify(x));

  /** @param {KeyValueStore} store @param {string} key */
  function read(store, key) {
    try { return JSON.parse(store.getItem(key) || 'null'); } catch { return null; }
  }
  /** @param {KeyValueStore} store @param {string} key @param {unknown} value */
  function write(store, key, value) { store.setItem(key, JSON.stringify(value)); }

  /**
   * Built-in antibiotics missing from the saved list are added back, as the first version does.
   * @param {KeyValueStore} store @param {any[]} defaults
   */
  function loadAntibiotics(store, defaults) {
    let db = read(store, KEYS.antibiotics);
    if (!Array.isArray(db) || db.length === 0) {
      db = clone(defaults);
      write(store, KEYS.antibiotics, db);
    } else {
      const ids = new Set(db.map(a => a.id));
      let updated = false;
      for (const def of defaults) {
        if (!ids.has(def.id)) { db.push(clone(def)); ids.add(def.id); updated = true; }
      }
      if (updated) write(store, KEYS.antibiotics, db);
    }
    for (const ab of db) {
      if (Array.isArray(ab.tradeNames)) {
        ab.tradeNames = ab.tradeNames.map(/** @param {unknown} n */ n => typeof n === 'string'
          ? n.replace(/\bect\b/gi, 'etc').replace(/ect\.\.\./gi, 'etc...').replace(/ect\.\.\.\./gi, 'etc...')
          : n);
        ab.tradeNames.sort(/** @param {string} a @param {string} b */ (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
      }
    }
    return db;
  }

  /** @param {KeyValueStore} store @param {any[]} defaults */
  function loadOrganisms(store, defaults) {
    let db = read(store, KEYS.organisms);
    if (!Array.isArray(db) || db.length === 0) { db = clone(defaults); write(store, KEYS.organisms, db); }
    return db.sort(/** @param {any} a @param {any} b */ (a, b) => a.name.localeCompare(b.name));
  }

  /** @param {KeyValueStore} store @param {Record<string, any>} defaults */
  function loadTemplate(store, defaults) {
    const saved = read(store, KEYS.template);
    if (!saved || typeof saved !== 'object') return { ...defaults };
    if (saved.footnote2 === LEGACY_FOOTNOTE2) saved.footnote2 = defaults.footnote2;
    return { ...defaults, ...saved };
  }

  /** The database export file, same format as the first version.
   * @param {any[]} antibiotics @param {any[]} organisms */
  function exportDatabase(antibiotics, organisms) {
    return { appName: 'Bacteriology Lab Assistant', version: 2, exportedAt: new Date().toISOString(), antibiotics, organisms };
  }

  /** Reads an export file, or a bare antibiotic list. Returns null when it is neither.
   * @param {unknown} data @returns {{ antibiotics?: any[], organisms?: any[] } | null} */
  function parseImport(data) {
    if (Array.isArray(data)) return data[0]?.generic ? { antibiotics: data } : null;
    if (!data || typeof data !== 'object') return null;
    /** @type {{ antibiotics?: any[], organisms?: any[] }} */
    const out = {};
    const d = /** @type {any} */ (data);
    if (Array.isArray(d.antibiotics) && d.antibiotics.length) out.antibiotics = d.antibiotics;
    if (Array.isArray(d.organisms) && d.organisms.length) out.organisms = d.organisms;
    return out.antibiotics || out.organisms ? out : null;
  }

  const api = { KEYS, read, write, loadAntibiotics, loadOrganisms, loadTemplate, exportDatabase, parseImport };
  root.BU = root.BU || {};
  root.BU.storage = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(/** @type {any} */ (typeof window !== 'undefined' ? window : globalThis));
