// The stationery screen: the fixed wording, names and margins printed on every report.
(function (root) {
  'use strict';
  const { $, $$, esc, toast, confirmDialog } = root.BU.ui;
  const storage = root.BU.storage;
  const app = root.BU.state = root.BU.state || {};

  // [template key, label, kind]. kind: check, area, rtl, rtl-wide, num, or plain text.
  const GROUPS = [
    ['Letterhead', [['showDocHeader', 'Print the letterhead', 'check'], ['docHeaderLeft1', 'Left, line 1', 'rtl'], ['docHeaderRight1', 'Right, line 1', 'rtl'], ['docHeaderLeft2', 'Left, name', 'rtl'], ['docHeaderRight2', 'Right, name', 'rtl'], ['docHeaderLeft3', 'Left, line 3', 'rtl'], ['docHeaderRight3', 'Right, line 3', 'rtl']]],
    ['Report wording', [['unitName', 'Unit name'], ['reportTitle', 'Report title'], ['label2a', 'Line 2A'], ['label2bPrefix', 'Line 2B, before the organism'], ['label2bSuffix', 'Line 2B, after the organism'], ['sensPrefix', 'Standard line, before'], ['sensSuffix', 'Standard line, after']]],
    ['Table', [['colGeneric', 'First column'], ['colTrade', 'Second column'], ['secSensitive', 'Sensitive heading'], ['secIntermediate', 'Intermediate heading'], ['secResistant', 'Resistant heading']]],
    ['Notes', [['footnote1', 'N.B. 1', 'area'], ['footnote2', 'N.B. 2', 'area']]],
    ['Signatures and address', [['medicalDirectorLabel', 'Left signature, title'], ['medicalDirectorName', 'Left signature, name'], ['unitConsultantLabel', 'Right signature, title'], ['unitConsultantName', 'Right signature, name'], ['footerAddress', 'Footer address', 'rtl-wide']]],
    ['Page margins', [['topMargin', 'Top, inches', 'num'], ['bottomMargin', 'Bottom, inches', 'num']]],
  ];

  function field([k, label, kind]) {
    const id = 'st-' + k, v = esc(app.template[k]);
    if (kind === 'check') return `<label class="check field--wide"><input type="checkbox" id="${id}" data-k="${k}" ${app.template[k] !== false ? 'checked' : ''}> ${label}</label>`;
    if (kind === 'area') return `<div class="field field--wide"><label for="${id}">${label}</label><textarea id="${id}" data-k="${k}" rows="2">${v}</textarea></div>`;
    const wide = kind === 'rtl-wide' ? ' field--wide' : '';
    const extra = kind && kind.startsWith('rtl') ? ' dir="rtl"' : kind === 'num' ? ' inputmode="decimal" class="mono"' : '';
    return `<div class="field${wide}"><label for="${id}">${label}</label><input id="${id}" data-k="${k}" value="${v}"${extra}></div>`;
  }

  function render() {
    $('#st-groups').innerHTML = GROUPS.map(([title, fields], gi) => `
      <section class="panel" aria-labelledby="st-h-${gi}">
        <header class="panel-head"><h2 id="st-h-${gi}">${title}</h2></header>
        <div class="grid-2">${fields.map(field).join('')}</div>
      </section>`).join('');
  }

  // Saves the whole template, as the first version does.
  function save() {
    for (const el of $$('#st-groups [data-k]')) {
      const k = el.dataset.k;
      app.template[k] = el.type === 'checkbox' ? el.checked
        : k.endsWith('Margin') ? (parseFloat(el.value) || root.DEFAULT_TEMPLATE_CONFIG[k])
        : el.value;
    }
    storage.write(localStorage, storage.KEYS.template, app.template);
    toast('Stationery saved. New exports use it.');
  }

  function init() {
    $('#st-form').addEventListener('submit', e => { e.preventDefault(); save(); });
    $('#st-save').addEventListener('click', save);
    $('#st-reset').addEventListener('click', async () => {
      if (!(await confirmDialog('Restore the default stationery?', 'All wording, names and margins go back to the original.', 'Restore'))) return;
      app.template = { ...root.DEFAULT_TEMPLATE_CONFIG };
      localStorage.removeItem(storage.KEYS.template);
      render();
      toast('Stationery restored');
    });
  }

  root.BU.stationery = { init, render };
})(window);
