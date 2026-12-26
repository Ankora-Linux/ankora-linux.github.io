/* Ankora Linux 5.2.0 Spark: Sekmeli ekran goruntusu galerisi, hizli tema gecisi ve SHA256 kopyalama. */
(function () {
  var lang = (document.documentElement.getAttribute('lang') || 'tr').slice(0, 2).toLowerCase();
  var COPY = {
    tr: { ok: 'Kopyalandı.', fail: 'Otomatik kopyalanamadı; kutudan seçip kopyalayın.' },
    en: { ok: 'Copied.', fail: 'Could not copy automatically; select from the box.' },
    de: { ok: 'Kopiert.', fail: 'Automatisches Kopieren fehlgeschlagen; bitte aus dem Feld kopieren.' },
    es: { ok: 'Copiado.', fail: 'No se pudo copiar automáticamente; seleccione desde el recuadro.' },
    ru: { ok: 'Скопировано.', fail: 'Не удалось скопировать автоматически; выделите текст в поле.' }
  };
  var msg = COPY[lang] || COPY.tr;

  function selectShot(key) {
    var img = document.getElementById('gallery-stage-img');
    var titleEl = document.getElementById('gallery-stage-title');
    var descEl = document.getElementById('gallery-stage-desc');
    var badgeEl = document.getElementById('gallery-stage-badge');
    var barTitle = document.getElementById('gallery-win-title');
    var barMeta = document.getElementById('gallery-win-meta');

    var items = document.querySelectorAll('[data-gallery-key]');
    var chosen = null;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var isMatch = el.getAttribute('data-gallery-key') === key;
      el.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      if (isMatch && !chosen && el.getAttribute('data-src')) {
        chosen = el;
      }
    }
    if (!chosen || !img) return;
    img.src = chosen.getAttribute('data-src');
    img.alt = chosen.getAttribute('data-alt') || '';
    var w = chosen.getAttribute('data-w');
    var h = chosen.getAttribute('data-h');
    if (w) img.setAttribute('width', w);
    if (h) img.setAttribute('height', h);
    if (titleEl) titleEl.textContent = chosen.getAttribute('data-title') || '';
    if (descEl) descEl.textContent = ' · ' + (chosen.getAttribute('data-desc') || '');
    if (badgeEl) badgeEl.textContent = chosen.getAttribute('data-badge') || '';
    if (barTitle) barTitle.textContent = 'AyazDE · ' + (chosen.getAttribute('data-title') || '');
    if (barMeta) barMeta.textContent = chosen.getAttribute('data-res') || '1366 × 645';
  }

  document.addEventListener('click', function (ev) {
    var tab = ev.target && ev.target.closest ? ev.target.closest('[data-gallery-key]') : null;
    if (tab) {
      selectShot(tab.getAttribute('data-gallery-key'));
      return;
    }

    var modeBtn = ev.target && ev.target.closest ? ev.target.closest('[data-toggle-mode]') : null;
    if (modeBtn) {
      var currentMode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      var nextMode = currentMode === 'dark' ? 'light' : 'dark';
      var target = document.querySelector('[data-set-theme="' + nextMode + '"]');
      if (target) target.click();
      return;
    }

    var copyBtn = ev.target && ev.target.closest ? ev.target.closest('[data-copy-sha]') : null;
    if (copyBtn) {
      var inputId = copyBtn.getAttribute('data-copy-sha');
      var input = inputId ? document.getElementById(inputId) : null;
      var status = document.getElementById('sha-status');
      if (!input) return;
      var val = input.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          if (status) status.textContent = msg.ok;
        }).catch(function () {
          input.select();
          if (status) status.textContent = msg.fail;
        });
      } else {
        input.select();
        if (status) status.textContent = msg.fail;
      }
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    var active = document.activeElement;
    if (!active || !active.classList || !active.classList.contains('gallery-tab')) return;
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.gallery-tab'));
    var idx = tabs.indexOf(active);
    if (idx < 0) return;
    var nextIdx = ev.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
    ev.preventDefault();
    tabs[nextIdx].focus();
    selectShot(tabs[nextIdx].getAttribute('data-gallery-key'));
  });
})();
