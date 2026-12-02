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

  /** @param {unknown} s */
  const text = s => typeof s === 'string' && s.trim() !== '';

  /**
   * Keeps only entries the screens can show: each needs a name (`generic` or `name`) as text.
   * A missing id is made from the name, as a new database row's is. Text lists drop anything
   * that is not text, and a class that is not text is removed. Valid entries are left exactly
   * as they are, so a lab's saved data reads back unchanged.
   * @param {unknown} list @param {'generic' | 'name'} nameKey @returns {any[]}
   */
  function clean(list, nameKey) {
    if (!Array.isArray(list)) return [];
    return list.filter(x => x && typeof x === 'object' && text(x[nameKey])).map(x => {
      if (!text(x.id)) x.id = x[nameKey].toLowerCase().replace(/[^a-z0-9]/g, '_');
      if (x.category !== undefined && typeof x.category !== 'string') delete x.category;
      for (const k of ['aliases', 'tradeNames']) {
        if (x[k] === undefined) continue;
        if (Array.isArray(x[k])) x[k] = x[k].filter(text);
        else delete x[k];
      }
      return x;
    });
  }

  /**
   * Built-in antibiotics missing from the saved list are added back, as the first version does.
   * @param {KeyValueStore} store @param {any[]} defaults
   */
  function loadAntibiotics(store, defaults) {
    let db = read(store, KEYS.antibiotics);
    if (Array.isArray(db)) {
      const kept = clean(clone(db), 'generic');
      if (JSON.stringify(kept) !== JSON.stringify(db)) write(store, KEYS.antibiotics, (db = kept));
    }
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
    if (Array.isArray(db)) {
      const kept = clean(clone(db), 'name');
      if (JSON.stringify(kept) !== JSON.stringify(db)) write(store, KEYS.organisms, (db = kept));
    }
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

  /** Reads an export file, or a bare antibiotic list. Returns null when it has nothing usable.
   * Entries without a name are dropped, so a damaged file cannot stop the app from starting.
   * @param {unknown} data @returns {{ antibiotics?: any[], organisms?: any[] } | null} */
  function parseImport(data) {
    if (Array.isArray(data)) {
      const antibiotics = clean(data, 'generic');
      return antibiotics.length ? { antibiotics } : null;
    }
    if (!data || typeof data !== 'object') return null;
    /** @type {{ antibiotics?: any[], organisms?: any[] }} */
    const out = {};
    const d = /** @type {any} */ (data);
    const antibiotics = clean(d.antibiotics, 'generic'), organisms = clean(d.organisms, 'name');
    if (antibiotics.length) out.antibiotics = antibiotics;
    if (organisms.length) out.organisms = organisms;
    return out.antibiotics || out.organisms ? out : null;
  }

  const api = { KEYS, read, write, loadAntibiotics, loadOrganisms, loadTemplate, exportDatabase, parseImport };
  root.BU = root.BU || {};
  root.BU.storage = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(/** @type {any} */ (typeof window !== 'undefined' ? window : globalThis));
