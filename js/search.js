// @ts-check
// Antibiotic search. Same five-tier ranking as the first version, so "cip", "augm" or "sep"
// find the same drug first.
(function (root) {
  'use strict';

  /** @typedef {{ id: string, generic: string, category?: string, aliases?: string[], tradeNames?: string[] }} Antibiotic */
  /** @typedef {{ id: string, name: string, category?: string }} Organism */

  /**
   * 1 generic starts with the query, 2 a word inside the generic does, 3 a trade name or alias does,
   * 4 the generic contains it, 5 a trade name or alias contains it. An empty query lists all, A to Z.
   * @param {Antibiotic[]} antibiotics
   * @param {string} query
   */
  function rankAntibiotics(antibiotics, query) {
    const q = query.trim().toLowerCase();
    if (!q) return [...antibiotics].sort((a, b) => a.generic.localeCompare(b.generic));
    /** @type {Antibiotic[][]} */
    const tiers = [[], [], [], [], []];
    for (const ab of antibiotics) {
      const g = ab.generic.toLowerCase();
      const t = (ab.tradeNames || []).map(x => x.toLowerCase());
      const al = (ab.aliases || []).map(x => x.toLowerCase());
      if (g.startsWith(q)) tiers[0].push(ab);
      else if (['/', ' ', '(', '-'].some(p => g.includes(p + q))) tiers[1].push(ab);
      else if (t.some(x => x.startsWith(q)) || al.some(x => x.startsWith(q))) tiers[2].push(ab);
      else if (g.includes(q)) tiers[3].push(ab);
      else if (t.some(x => x.includes(q)) || al.some(x => x.includes(q))) tiers[4].push(ab);
    }
    return tiers.flat();
  }

  /**
   * The antibiotics not yet on the report, so a drug picked once is not offered again.
   * Compares generic names without case, as adding a drug does.
   * @param {Antibiotic[]} antibiotics
   * @param {{ generic: string }[][]} lists the Sensitive, Intermediate and Resistant rows
   */
  function notPicked(antibiotics, lists) {
    const picked = new Set(lists.flat().map(r => r.generic.trim().toLowerCase()));
    return antibiotics.filter(ab => !picked.has(ab.generic.trim().toLowerCase()));
  }

  /** @param {Organism[]} organisms @param {string} query */
  function filterOrganisms(organisms, query) {
    const q = query.trim().toLowerCase();
    return organisms.filter(o => o.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  }

  const api = { rankAntibiotics, notPicked, filterOrganisms };
  root.BU = root.BU || {};
  root.BU.search = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(/** @type {any} */ (typeof window !== 'undefined' ? window : globalThis));
