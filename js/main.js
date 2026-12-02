// Starts the app: loads saved data, switches screens by the URL hash, and handles shortcuts.
(function (root) {
  'use strict';
  const { $, $$ } = root.BU.ui;
  const storage = root.BU.storage;
  const { editor, database, stationery } = root.BU;

  Object.assign(root.BU.state = root.BU.state || {}, {
    antibiotics: storage.loadAntibiotics(localStorage, root.DEFAULT_ANTIBIOTICS),
    organisms: storage.loadOrganisms(localStorage, root.DEFAULT_ORGANISMS),
    template: storage.loadTemplate(localStorage, root.DEFAULT_TEMPLATE_CONFIG),
  });

  const VIEWS = ['report', 'database', 'stationery'];
  function route() {
    const hash = location.hash.slice(1);
    const v = VIEWS.includes(hash) ? hash : 'report';
    $$('.view').forEach(m => { m.hidden = m.id !== 'view-' + v; });
    $$('.tabs a').forEach(a => a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (v === 'report') editor.renderPreview();
    if (v === 'database') database.render();
    if (v === 'stationery') stationery.render();
  }

  document.addEventListener('keydown', e => {
    // e.code is the physical key, so Alt+S/I/R also works with an Arabic keyboard layout.
    const list = { KeyS: 'sensitive', KeyI: 'intermediate', KeyR: 'resistant' }[e.code];
    if (e.altKey && !e.ctrlKey && !e.metaKey && list && !$('#view-report').hidden) {
      e.preventDefault();
      $('#add-' + list).focus();
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.code === 'KeyS') { e.preventDefault(); editor.exportWord(); }
    if (mod && e.code === 'KeyP') { e.preventDefault(); editor.printReport(); }
  });

  editor.init();
  database.init();
  stationery.init();
  root.addEventListener('hashchange', route);
  route();
})(window);
