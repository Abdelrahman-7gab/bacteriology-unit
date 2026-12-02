// The laboratory database screen: antibiotics and organisms, edited in place.
(function (root) {
  'use strict';
  const { $, $$, esc, mark, toast, confirmDialog } = root.BU.ui;
  const { buildExportFileName, sortedTrades } = root.BU.report;
  const { rankAntibiotics } = root.BU.search;
  const storage = root.BU.storage;
  const app = root.BU.state = root.BU.state || {};

  const view = { tab: 'antibiotics', editing: null };
  const byName = (a, b) => a.localeCompare(b);
  const commaList = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);

  function persist() {
    storage.write(localStorage, storage.KEYS.antibiotics, app.antibiotics);
    storage.write(localStorage, storage.KEYS.organisms, app.organisms);
  }

  function render() {
    $('#db-n-ab').textContent = app.antibiotics.length;
    $('#db-n-org').textContent = app.organisms.length;
    const isAb = view.tab === 'antibiotics', q = $('#db-q').value.trim();
    $$('[data-dbtab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.dbtab === view.tab)));
    $('#db-add-label').textContent = isAb ? 'Add antibiotic' : 'Add organism';
    $('#db-thead').innerHTML = isAb
      ? '<tr><th scope="col">Generic name</th><th scope="col">Class</th><th scope="col">Also typed as</th><th scope="col">Trade names, Egyptian market</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr>'
      : '<tr><th scope="col">Organism</th><th scope="col">Classification</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr>';

    let rows = isAb
      ? rankAntibiotics(app.antibiotics, q)
      : app.organisms.filter(o => (o.name + ' ' + (o.category || '')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => byName(a.name, b.name));
    if (view.editing === '__new') rows = [{ id: '__new' }, ...rows];

    const actions = r => `<td class="act">
      <button type="button" class="icon-btn" data-edit="${esc(r.id)}" aria-label="Edit ${esc(r.generic || r.name)}" title="Edit"><svg width="16" height="16"><use href="#i-pen"/></svg></button>
      <button type="button" class="icon-btn icon-btn--danger" data-del="${esc(r.id)}" aria-label="Delete ${esc(r.generic || r.name)}" title="Delete"><svg width="16" height="16"><use href="#i-x"/></svg></button></td>`;
    const saveCell = '<td class="act"><div class="act-edit"><button type="button" class="btn btn--sm" data-cancel>Cancel</button><button type="button" class="btn btn--sm btn--primary" data-save>Save</button></div></td>';

    $('#db-body').innerHTML = rows.length ? rows.map(r => {
      if (view.editing === r.id) {
        return isAb
          ? `<tr class="is-editing"><td><input data-k="generic" value="${esc(r.generic)}" aria-label="Generic name" placeholder="Generic name"></td><td><input data-k="category" value="${esc(r.category)}" aria-label="Class" placeholder="Class"></td><td><input data-k="aliases" value="${esc((r.aliases || []).join(', '))}" aria-label="Also typed as" placeholder="Short forms, comma separated"></td><td><input data-k="tradeNames" value="${esc((r.tradeNames || []).join(', '))}" aria-label="Trade names" placeholder="Comma separated"></td>${saveCell}</tr>`
          : `<tr class="is-editing"><td><input data-k="name" value="${esc(r.name)}" aria-label="Organism" placeholder="Organism name"></td><td><input data-k="category" value="${esc(r.category)}" aria-label="Classification" placeholder="Classification"></td>${saveCell}</tr>`;
      }
      return isAb
        ? `<tr><td class="g">${mark(r.generic, q)}</td><td class="c">${esc(r.category || '')}</td><td class="a">${esc((r.aliases || []).filter(x => x !== r.generic).join(', '))}</td><td class="t">${esc(sortedTrades(r))}</td>${actions(r)}</tr>`
        : `<tr><td class="g"><i>${mark(r.name, q)}</i></td><td class="c">${esc(r.category || '')}</td>${actions(r)}</tr>`;
    }).join('') : `<tr><td colspan="5" class="empty">Nothing matches “${esc(q)}”. <button type="button" class="link-btn" id="db-add-inline">Add it</button></td></tr>`;

    const first = $('#db-body tr.is-editing input');
    if (first) first.focus();
  }

  function saveRow() {
    const isAb = view.tab === 'antibiotics', store = isAb ? app.antibiotics : app.organisms;
    const vals = Object.fromEntries($$('#db-body tr.is-editing input').map(i => [i.dataset.k, i.value.trim()]));
    const nameKey = isAb ? 'generic' : 'name';
    if (!vals[nameKey]) { $('#db-body tr.is-editing input').focus(); toast('Add a name first'); return; }
    let item = view.editing === '__new' ? null : store.find(x => x.id === view.editing);
    if (!item) { item = { id: vals[nameKey].toLowerCase().replace(/[^a-z0-9]/g, '_') }; store.push(item); }
    if (isAb) {
      const aliases = commaList(vals.aliases);
      Object.assign(item, {
        generic: vals.generic, category: vals.category,
        aliases: aliases.length ? aliases : [vals.generic],
        tradeNames: commaList(vals.tradeNames).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })),
      });
      app.antibiotics.sort((a, b) => byName(a.generic, b.generic));
    } else {
      Object.assign(item, { name: vals.name, category: vals.category });
      app.organisms.sort((a, b) => byName(a.name, b.name));
    }
    view.editing = null;
    persist();
    render();
    toast(`${vals[nameKey]} saved`);
  }

  async function deleteRow(id) {
    const isAb = view.tab === 'antibiotics';
    const item = (isAb ? app.antibiotics : app.organisms).find(x => x.id === id);
    const name = isAb ? item.generic : item.name;
    if (!(await confirmDialog(`Delete ${name}?`, 'It will no longer appear in the search. Reports already exported are not affected.', 'Delete'))) return;
    if (isAb) app.antibiotics = app.antibiotics.filter(x => x !== item);
    else app.organisms = app.organisms.filter(x => x !== item);
    persist();
    render();
    toast(`${name} deleted`);
  }

  function init() {
    $$('[data-dbtab]').forEach(b => b.addEventListener('click', () => {
      view.tab = b.dataset.dbtab;
      view.editing = null;
      $('#db-q').value = '';
      render();
    }));
    $('#db-q').addEventListener('input', render);
    $('#db-add').addEventListener('click', () => { view.editing = '__new'; render(); });
    $('#db-body').addEventListener('click', e => {
      if (e.target.closest('#db-add-inline')) { view.editing = '__new'; render(); return; }
      const edit = e.target.closest('[data-edit]');
      if (edit) { view.editing = edit.dataset.edit; render(); return; }
      if (e.target.closest('[data-cancel]')) { view.editing = null; render(); return; }
      const del = e.target.closest('[data-del]');
      if (del) { deleteRow(del.dataset.del); return; }
      if (e.target.closest('[data-save]')) saveRow();
    });
    $('#db-body').addEventListener('keydown', e => {
      if (!e.target.closest('tr.is-editing')) return;
      if (e.key === 'Enter') { e.preventDefault(); saveRow(); }
      if (e.key === 'Escape') { view.editing = null; render(); }
    });

    $('#db-export').addEventListener('click', () => {
      const json = JSON.stringify(storage.exportDatabase(app.antibiotics, app.organisms), null, 2);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' })), a = document.createElement('a');
      a.href = url;
      a.download = buildExportFileName('bacteriology_lab_data', '', '.json');
      a.click();
      URL.revokeObjectURL(url);
      toast('Database exported');
    });
    $('#db-import').addEventListener('click', () => $('#db-import-file').click());
    $('#db-import-file').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then(txt => {
        const parsed = storage.parseImport(JSON.parse(txt));
        if (!parsed) { toast('That file is not a database export'); return; }
        if (parsed.antibiotics) app.antibiotics = parsed.antibiotics;
        if (parsed.organisms) app.organisms = parsed.organisms;
        persist();
        render();
        toast('Database imported');
      }).catch(err => toast('The file could not be read: ' + err.message));
      e.target.value = '';
    });
    $('#db-reset').addEventListener('click', async () => {
      if (!(await confirmDialog('Reset the database?', 'Antibiotics and organisms go back to the built-in list. Entries you added or edited are lost.', 'Reset'))) return;
      app.antibiotics = JSON.parse(JSON.stringify(root.DEFAULT_ANTIBIOTICS));
      app.organisms = JSON.parse(JSON.stringify(root.DEFAULT_ORGANISMS));
      persist();
      render();
      toast('Database reset');
    });
  }

  root.BU.database = { init, render };
})(window);
