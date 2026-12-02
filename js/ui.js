// Small DOM helpers shared by the screens: lookups, escaping, toast, confirm dialog, combobox.
(function (root) {
  'use strict';

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Wraps the matched part of a name in <mark>.
  function mark(text, q) {
    const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2000);
  }

  // Resolves true when the person picks the confirm button.
  function confirmDialog(title, body, okLabel) {
    const d = $('#confirm');
    $('#confirm-title').textContent = title;
    $('#confirm-body').textContent = body;
    $('#confirm-ok').textContent = okLabel;
    d.returnValue = '';
    d.showModal();
    return new Promise(resolve => d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }));
  }

  function setRadio(group, value) {
    $$(`[role=radio][data-group="${group}"]`).forEach(b => b.setAttribute('aria-checked', String(b.dataset.value === value)));
  }

  // A text input with a listbox under it. Enter picks the highlighted item, arrows move, Escape closes.
  // choose(item, typedText) gets the picked item, or null with the typed text for "add as typed".
  function combobox(input, list, { items, render, choose, empty }) {
    const api = { active: 0, current: [] };
    api.open = () => {
      api.current = items(input.value);
      api.active = 0;
      list.innerHTML = api.current.length
        ? api.current.map((it, i) => `<li role="option" id="${list.id}-${i}" aria-selected="${i === 0}">${render(it, input.value.trim())}</li>`).join('')
        : `<li class="m-empty">${empty(input.value.trim())}</li>`;
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      if (api.current.length) input.setAttribute('aria-activedescendant', `${list.id}-0`);
      else input.removeAttribute('aria-activedescendant');
    };
    api.close = () => {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    };
    api.move = d => {
      if (!api.current.length) return;
      api.active = (api.active + d + api.current.length) % api.current.length;
      $$('li', list).forEach((li, i) => li.setAttribute('aria-selected', String(i === api.active)));
      list.children[api.active].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', `${list.id}-${api.active}`);
    };
    input.addEventListener('input', api.open);
    input.addEventListener('focus', api.open);
    input.addEventListener('blur', () => setTimeout(api.close, 150));
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) api.open(); else api.move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); api.move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(api.current[api.active] || null, input.value.trim()); api.close(); }
      else if (e.key === 'Escape') api.close();
    });
    list.addEventListener('mousedown', e => {
      const li = e.target.closest('li[role=option]');
      if (!li && !e.target.closest('[data-free]')) return;
      e.preventDefault();
      choose(li ? api.current[[...list.children].indexOf(li)] : null, input.value.trim());
      api.close();
    });
    return api;
  }

  root.BU = root.BU || {};
  root.BU.ui = { $, $$, esc, mark, toast, confirmDialog, setRadio, combobox };
})(window);
