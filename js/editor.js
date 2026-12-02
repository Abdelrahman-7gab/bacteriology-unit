// The report screen: patient form, culture findings, the three antibiotic lists, the draft,
// and the preview, which is the real Word file drawn by docx-preview.
(function (root) {
  'use strict';
  const { $, $$, esc, mark, toast, confirmDialog, setRadio, combobox } = root.BU.ui;
  const { LABEL, todayIso, buildExportFileName, sortedTrades, buildReportData, countForDisplay } = root.BU.report;
  const { rankAntibiotics, notPicked, filterOrganisms } = root.BU.search;
  const storage = root.BU.storage;
  const app = root.BU.state = root.BU.state || {}; // { antibiotics, organisms, template }, filled by main.js

  const FIELDS = ['p-title', 'p-name', 'p-code', 'p-age', 'p-doctor-title', 'p-doctor', 'p-sampled', 'p-reported', 'f-count', 'f-organism', 'f-std', 'f-comment'];
  const ed = { unit: 'Years', sex: 'Female', zoom: 'fit', lists: emptyLists() };

  function emptyLists() { return { sensitive: [], intermediate: [], resistant: [] }; }

  // ---------- report data ----------
  function readForm() {
    const v = id => $('#' + id).value || '';
    return {
      title: v('p-title'), name: v('p-name'), doctorTitle: v('p-doctor-title'), doctorName: v('p-doctor'),
      labCode: v('p-code'), age: v('p-age'), unit: ed.unit, sex: ed.sex,
      sampled: v('p-sampled'), reported: v('p-reported'),
      count: v('f-count'), organism: v('f-organism'), std: v('f-std'), comment: v('f-comment'),
    };
  }
  const getReportData = () => buildReportData(readForm(), ed.lists, app.template);

  // ---------- draft ----------
  let saveTimer;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const fields = Object.fromEntries(FIELDS.map(id => [id, $('#' + id).value]));
      storage.write(localStorage, storage.KEYS.draft, { fields, unit: ed.unit, sex: ed.sex, lists: ed.lists });
      const t = new Date();
      $('#saved-at').textContent = `Draft saved ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    }, 300);
  }
  function setChoice(group, value) { ed[group] = value; setRadio(group, value); }
  function resetForm() {
    for (const id of FIELDS) {
      const el = $('#' + id);
      el.value = el.tagName === 'SELECT' ? (el.querySelector('[selected]')?.value ?? el.options[0].value) : el.defaultValue;
    }
    $('#p-sampled').value = $('#p-reported').value = todayIso();
    setChoice('unit', 'Years');
    setChoice('sex', 'Female');
    ed.lists = emptyLists();
  }
  function restoreDraft() {
    resetForm();
    const d = storage.read(localStorage, storage.KEYS.draft);
    if (!d) return;
    for (const id of FIELDS) if (d.fields?.[id] !== undefined) $('#' + id).value = d.fields[id];
    setChoice('unit', d.unit || 'Years');
    setChoice('sex', d.sex || 'Female');
    if (d.lists) ed.lists = { ...emptyLists(), ...d.lists };
  }

  // Shows ">105" as ">10⁵" in the count field. The text keeps its length, so the caret stays where it was.
  // The report data turns it back into plain digits (see countFromDisplay in report.js).
  function showCountAsPower() {
    const el = $('#f-count'), shown = countForDisplay(el.value);
    if (shown === el.value) return;
    const start = el.selectionStart, end = el.selectionEnd;
    el.value = shown;
    if (document.activeElement === el) el.setSelectionRange(start, end);
  }

  // ---------- antibiotic lists ----------
  let rowSeq = 0;
  const newId = () => 'r' + Date.now().toString(36) + (rowSeq++);

  // Adding a drug that is already in another list moves it. Intermediate and Resistant stay A to Z,
  // as footnote 2 on the report says.
  function addAntibiotic(generic, trade, where) {
    if (!generic) return;
    let movedFrom = '';
    for (const k in ed.lists) {
      const i = ed.lists[k].findIndex(r => r.generic.toLowerCase() === generic.toLowerCase());
      if (i > -1) { ed.lists[k].splice(i, 1); movedFrom = k; }
    }
    ed.lists[where].push({ id: newId(), generic, trade, fresh: true });
    if (where !== 'sensitive') ed.lists[where].sort((a, b) => a.generic.localeCompare(b.generic));
    changed();
    toast(movedFrom && movedFrom !== where ? `${generic} moved from ${LABEL[movedFrom]} to ${LABEL[where]}` : `${generic} added to ${LABEL[where]}`);
  }

  function renderLists() {
    for (const k in ed.lists) {
      const ol = $(`[data-rows="${k}"]`), rows = ed.lists[k];
      $(`[data-count="${k}"]`).textContent = rows.length;
      if (!rows.length) { ol.innerHTML = '<li class="rows-empty">None yet.</li>'; continue; }
      ol.innerHTML = rows.map((r, i) => `
        <li class="row${r.fresh ? ' is-new' : ''}" data-list="${k}" data-i="${i}">
          <span class="row-n">${i + 1}</span>
          <input class="row-generic" value="${esc(r.generic)}" aria-label="Generic name, row ${i + 1}">
          <input class="row-trade" value="${esc(r.trade)}" aria-label="Trade names for ${esc(r.generic)}">
          <span class="row-actions">
            ${k === 'sensitive' ? `<button type="button" class="icon-btn" data-act="up" aria-label="Move ${esc(r.generic)} up" title="Move up" ${i === 0 ? 'disabled' : ''}><svg width="16" height="16"><use href="#i-up"/></svg></button>
            <button type="button" class="icon-btn" data-act="down" aria-label="Move ${esc(r.generic)} down" title="Move down" ${i === rows.length - 1 ? 'disabled' : ''}><svg width="16" height="16"><use href="#i-down"/></svg></button>` : ''}
            <button type="button" class="icon-btn icon-btn--danger" data-act="del" aria-label="Remove ${esc(r.generic)}" title="Remove"><svg width="16" height="16"><use href="#i-x"/></svg></button>
          </span>
        </li>`).join('');
      rows.forEach(r => delete r.fresh);
    }
  }

  // ---------- preview ----------
  let previewTimer;
  function changed({ keepLists = false } = {}) {
    if (!keepLists) renderLists();
    saveDraft();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(renderPreview, 250);
  }

  async function renderPreview() {
    const out = $('#docx-out');
    if (!root.docx?.renderAsync) { $('#fit-status').textContent = 'The preview library did not load'; return; }
    try {
      const blob = root.generateDocxClientSide(getReportData());
      await root.docx.renderAsync(blob, out, null, { className: 'docx', inWrapper: false, breakPages: true, renderHeaders: true, renderFooters: true, ignoreLastRenderedPageBreak: true });
      keepTableEdgesOnly(out);
      fit();
      checkFit();
    } catch (err) {
      $('#fit-status').textContent = 'The preview could not be drawn: ' + err.message;
    }
  }

  // The patient table in the Word file has a rule above and below the whole table only
  // (tblBorders top and bottom, insideH none). docx-preview puts those rules on every cell, which
  // draws a line between each row that Word does not. Keep them on the first and last row only.
  function keepTableEdgesOnly(out) {
    for (const table of $$('table', out)) {
      const cells = $$(':scope > tbody > tr > td, :scope > tr > td', table);
      if (!cells.length || !cells.every(td => td.style.borderLeftStyle === 'none' && td.style.borderRightStyle === 'none' && td.style.borderTopStyle === 'solid' && td.style.borderBottomStyle === 'solid')) continue;
      const rows = [...table.rows];
      rows.forEach((tr, i) => {
        for (const td of tr.cells) {
          if (i > 0) td.style.borderTopStyle = 'none';
          if (i < rows.length - 1) td.style.borderBottomStyle = 'none';
        }
      });
    }
  }

  function checkFit() {
    let pages = 0;
    for (const p of $$('section.docx', $('#docx-out'))) {
      const a4 = p.offsetWidth * 297 / 210;
      pages += Math.max(1, Math.round(p.scrollHeight / a4 + 0.45));
    }
    const st = $('#fit-status');
    st.textContent = pages <= 1 ? 'Fits on one A4 page' : `Runs onto ${pages} pages`;
    st.classList.toggle('is-over', pages > 1);
  }

  function fit() {
    const stage = $('#stage'), wrap = $('#sheet-scale'), out = $('#docx-out');
    out.style.transform = '';
    const w = out.scrollWidth, h = out.scrollHeight;
    if (!w) return;
    const s = ed.zoom === 'fit' ? Math.min(1, (stage.clientWidth - 48) / w) : 1;
    out.style.transform = `scale(${s})`;
    wrap.style.width = w * s + 'px';
    wrap.style.height = h * s + 'px';
  }

  // ---------- export, print, new ----------
  function exportWord() {
    const data = getReportData();
    try {
      const blob = root.generateDocxClientSide(data);
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url;
      a.download = buildExportFileName('Bacteriology_Report', data.patient.name, '.docx', data.patient.dateReportRaw);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('Word file downloaded');
    } catch (err) {
      toast('The Word file could not be made: ' + err.message);
    }
  }

  // Prints the first version's report sheet (js/print.js), not the preview, so printouts match
  // what the lab printed before. The beforeprint listener in init() covers the browser's own Print menu.
  function printReport() {
    root.BU.print.fill(getReportData());
    root.print();
  }

  async function newReport() {
    if (!(await confirmDialog('Start a new report?', 'The patient details and antibiotics on screen will be cleared.', 'Clear report'))) return;
    resetForm();
    showCountAsPower();
    localStorage.removeItem(storage.KEYS.draft);
    changed();
    $('#p-name').focus();
  }

  // ---------- wiring ----------
  function init() {
    $('.lists').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const li = b.closest('.row'), rows = ed.lists[li.dataset.list], i = +li.dataset.i;
      if (b.dataset.act === 'del') {
        const [r] = rows.splice(i, 1);
        toast(`${r.generic} removed`);
      } else {
        const j = i + (b.dataset.act === 'up' ? -1 : 1);
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
      changed();
    });
    $('.lists').addEventListener('change', e => {
      const li = e.target.closest('.row');
      if (!li || !e.target.matches('.row-generic, .row-trade')) return;
      const r = ed.lists[li.dataset.list][+li.dataset.i];
      if (e.target.matches('.row-generic')) r.generic = e.target.value;
      else r.trade = e.target.value;
      changed({ keepLists: true });
    });

    // One search field at the end of each list adds to that list.
    for (const input of $$('[data-add]')) {
      const k = input.dataset.add;
      combobox(input, $('#' + input.getAttribute('aria-controls')), {
        // A drug already in any of the three lists is not offered again.
        items: q => rankAntibiotics(notPicked(app.antibiotics, Object.values(ed.lists)), q),
        render: (a, q) => `
          <span class="m-main"><span class="m-top"><span class="m-name">${mark(a.generic, q)}</span><span class="m-class">${esc(a.category || '')}</span></span>
          <span class="m-trade">${esc(sortedTrades(a) || 'No trade names listed')}</span></span>`,
        choose: (a, typed) => {
          if (a) addAntibiotic(a.generic, sortedTrades(a), k);
          else if (typed) addAntibiotic(typed, '', k);
          else return;
          input.value = '';
          requestAnimationFrame(() => input.focus());
        },
        empty: q => !q ? 'Start typing a name'
          : rankAntibiotics(app.antibiotics, q).length ? 'Already on this report'
          : `Not in the database. <button type="button" class="link-btn" data-free>Add “${esc(q)}” as typed</button>`,
      });
    }

    combobox($('#f-organism'), $('#org-list'), {
      items: q => filterOrganisms(app.organisms, q),
      render: (o, q) => `<span class="m-main"><span class="m-top"><span class="m-name"><i>${mark(o.name, q)}</i></span><span class="m-class">${esc(o.category || '')}</span></span></span>`,
      choose: o => { if (o) $('#f-organism').value = o.name; changed({ keepLists: true }); },
      empty: () => 'No match. What you type is used as written.',
    });

    document.addEventListener('click', e => {
      const b = e.target.closest('[role=radio][data-group]');
      if (b) {
        setChoice(b.dataset.group, b.dataset.value);
        if (b.dataset.group === 'zoom') fit(); else changed({ keepLists: true });
        return;
      }
      const f = e.target.closest('[data-fill]');
      if (f) { $('#' + f.dataset.fill).value = f.dataset.value; showCountAsPower(); changed({ keepLists: true }); }
    });
    $('#editor').addEventListener('input', e => {
      if (e.target.id === 'f-count') showCountAsPower();
      if (!e.target.closest('.lists')) changed({ keepLists: true });
    });
    $('#editor').addEventListener('submit', e => e.preventDefault());

    $('#btn-export').addEventListener('click', exportWord);
    $('#btn-print').addEventListener('click', printReport);
    root.addEventListener('beforeprint', () => root.BU.print.fill(getReportData()));
    $('#btn-new').addEventListener('click', newReport);
    new ResizeObserver(() => fit()).observe($('#stage'));

    restoreDraft();
    showCountAsPower();
    renderLists();
  }

  root.BU.editor = { init, getReportData, renderPreview, exportWord, printReport };
})(window);
