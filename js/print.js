// The printed report. Printing uses the first version's HTML sheet (#print-sheet in index.html,
// styled by css/print-sheet.css), not the docx-preview drawing, so a printout is exactly what
// the lab printed before the redesign. fill() is the first version's syncOfficialPaperPreview(),
// limited to the print sheet; keep it in step with that code, not with the preview.
(function (root) {
  'use strict';

  // The first version's helpers, unchanged.
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
  }

  function formatColumnHeader(text) {
    return escapeHtml(text).replace(/(\([^)]*\))/g, '<strong>$1</strong>');
  }

  function isolatePhoneNumbers(text) {
    return escapeHtml(text).replace(/[\d+()][\d+()\s-]*[\d)]/g, m => `<bdi dir="ltr">${m}</bdi>`);
  }

  function parseBacterialCountTokens(text) {
    if (!text) return [];
    const normalized = text
      .replace(/10\^([0-9]+)/g, '10__SUP__$1__END__')
      .replace(/10([⁴⁵⁶⁷⁸⁹])/g, (m, sup) => {
        const map = { '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
        return '10__SUP__' + map[sup] + '__END__';
      })
      .replace(/(^|[\s><~])10([456789])(?=[\s,/.)-]|$)/g, '$110__SUP__$2__END__');
    const tokens = [];
    for (const part of normalized.split(/(__SUP__[0-9]+__END__)/g)) {
      if (part.startsWith('__SUP__') && part.endsWith('__END__')) tokens.push({ text: part.slice(7, -7), sup: true });
      else if (part.length > 0) tokens.push({ text: part, sup: false });
    }
    return tokens;
  }

  function formatBacterialCountHtml(text) {
    return parseBacterialCountTokens(text).map(tok => tok.sup ? `<sup>${escapeHtml(tok.text)}</sup>` : escapeHtml(tok.text)).join('');
  }

  /** Fills the print sheet from the report data and sets the page margins from the stationery. */
  function fill(data) {
    const templateConfig = data.template_config;
    const DEFAULT_TEMPLATE_CONFIG = root.DEFAULT_TEMPLATE_CONFIG;
    const byId = id => document.getElementById(id);

    const topMarginVal = templateConfig.topMargin !== undefined ? templateConfig.topMargin : DEFAULT_TEMPLATE_CONFIG.topMargin;
    const bottomMarginVal = templateConfig.bottomMargin !== undefined ? templateConfig.bottomMargin : DEFAULT_TEMPLATE_CONFIG.bottomMargin;
    let dynStyle = byId('dynamic-print-page-style');
    if (!dynStyle) {
      dynStyle = document.createElement('style');
      dynStyle.id = 'dynamic-print-page-style';
      document.head.appendChild(dynStyle);
    }
    const printableHeight = Math.max(7.0, (11.693 - topMarginVal - bottomMarginVal).toFixed(2));
    dynStyle.textContent = `@media print { @page { margin-top: ${topMarginVal}in !important; margin-bottom: ${bottomMarginVal}in !important; } #print-sheet { min-height: ${printableHeight}in !important; } }`;

    const prefix = 'print';

    // Letterhead
    const docHeaderEl = byId(`${prefix}-doctor-header`);
    const docDividerEl = byId(`${prefix}-doc-divider`);
    if (templateConfig.showDocHeader !== false) {
      docHeaderEl.style.display = 'flex';
      docDividerEl.style.display = 'block';
      for (const side of ['right', 'left']) {
        for (const n of [1, 2, 3]) {
          const key = 'docHeader' + side[0].toUpperCase() + side.slice(1) + n;
          byId(`${prefix}-doc-${side}-${n}`).textContent = templateConfig[key] || '';
        }
      }
    } else {
      docHeaderEl.style.display = 'none';
      docDividerEl.style.display = 'none';
    }

    // Patient details
    byId(`${prefix}-patient-name-val`).textContent = data.patient.fullName || '';
    byId(`${prefix}-patient-referred-val`).textContent = data.patient.referredBy || '';
    byId(`${prefix}-patient-labcode-val`).textContent = data.patient.labCode || '';
    byId(`${prefix}-patient-agesex-val`).textContent = data.patient.ageAndSex || '';
    byId(`${prefix}-patient-datesampling-val`).textContent = data.patient.dateSampling || '';
    byId(`${prefix}-patient-datereport-val`).textContent = data.patient.dateReport || '';

    // Unit box, title and the 2A / 2B / standard lines
    const customHeaderEl = byId(`${prefix}-header-unit-custom`);
    customHeaderEl.textContent = (templateConfig.unitName && templateConfig.unitName.trim()) || 'Bacteriology Unit';
    customHeaderEl.style.display = 'inline-block';
    byId(`${prefix}-official-title`).textContent = templateConfig.reportTitle;
    byId(`${prefix}-lbl-2a`).textContent = templateConfig.label2a;
    byId(`${prefix}-count-val`).innerHTML = formatBacterialCountHtml(data.bacterial_count || '>105 organisms/ml of the same species');
    byId(`${prefix}-lbl-2b-prefix`).textContent = templateConfig.label2bPrefix;
    byId(`${prefix}-lbl-2b-suffix`).textContent = templateConfig.label2bSuffix;
    byId(`${prefix}-organism`).textContent = data.bacteria_name || '______________';
    byId(`${prefix}-lbl-sens-prefix`).textContent = templateConfig.sensPrefix;
    byId(`${prefix}-lbl-sens-suffix`).textContent = templateConfig.sensSuffix;
    const elStdLine = byId(`${prefix}-line-sensitivity`);
    if (data.sensitivity_standard && data.sensitivity_standard.trim()) {
      elStdLine.style.display = 'block';
      byId(`${prefix}-standard`).textContent = data.sensitivity_standard.trim();
    } else {
      elStdLine.style.display = 'none';
    }

    // Table
    byId(`${prefix}-col-generic`).innerHTML = formatColumnHeader(templateConfig.colGeneric);
    byId(`${prefix}-col-trade`).innerHTML = formatColumnHeader(templateConfig.colTrade);
    byId(`${prefix}-lbl-sensitive`).querySelector('span').textContent = templateConfig.secSensitive;
    byId(`${prefix}-lbl-intermediate`).querySelector('span').textContent = templateConfig.secIntermediate;
    byId(`${prefix}-lbl-resistant`).querySelector('span').textContent = templateConfig.secResistant;
    for (const k of ['sensitive', 'intermediate', 'resistant']) {
      const tbody = byId(`${prefix}-${k}-body`);
      tbody.innerHTML = '';
      for (const item of data[k] || []) {
        if (!item.generic || !item.generic.trim()) continue;
        const tr = document.createElement('tr');
        tr.className = 'data-row';
        tr.innerHTML = `
            <td class="cell-generic">${escapeHtml(item.generic)}</td>
            <td class="cell-trade">${escapeHtml(item.trade || '')}</td>
          `;
        tbody.appendChild(tr);
      }
    }

    // Notes, signatures, address, comment
    byId(`${prefix}-fn-1`).innerHTML = `<strong>N.B.: 1– </strong>${escapeHtml(templateConfig.footnote1)}`;
    byId(`${prefix}-fn-2`).innerHTML = `2– ${escapeHtml(templateConfig.footnote2)}`;
    byId(`${prefix}-md-label`).textContent = templateConfig.medicalDirectorLabel;
    byId(`${prefix}-md-name`).textContent = templateConfig.medicalDirectorName;
    byId(`${prefix}-uc-label`).textContent = templateConfig.unitConsultantLabel;
    byId(`${prefix}-uc-name`).textContent = templateConfig.unitConsultantName;
    byId(`${prefix}-footer-address`).innerHTML = isolatePhoneNumbers(templateConfig.footerAddress);
    const commentBox = byId(`${prefix}-comment-container`);
    const commentTextEl = byId(`${prefix}-comment-text`);
    if (data.comment && data.comment.trim()) {
      commentBox.style.display = 'block';
      commentTextEl.textContent = data.comment.trim();
    } else {
      commentBox.style.display = 'none';
      commentTextEl.textContent = '';
    }
  }

  root.BU = root.BU || {};
  root.BU.print = { fill };
})(window);
