/* Ankora Linux: Karanlik, Aydinlik ve Sistem tema anahtari. */
(function () {
  var root = document.documentElement;
  var lang = (root.getAttribute('lang') || 'tr').slice(0, 2).toLowerCase();
  var LABELS = {
    tr: { light: 'Aydınlık', dark: 'Karanlık', auto: 'Sistem' },
    en: { light: 'Light', dark: 'Dark', auto: 'System' },
    de: { light: 'Hell', dark: 'Dunkel', auto: 'System' },
    es: { light: 'Claro', dark: 'Oscuro', auto: 'Sistema' },
    ru: { light: 'Светлая', dark: 'Тёмная', auto: 'Система' }
  };
  var names = LABELS[lang] || LABELS.tr;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function normalize(val) {
    if (val === 'dark' || val === 'bakir' || val === 'arduvaz') return 'dark';
    if (val === 'auto' || val === 'system') return 'auto';
    return 'light';
  }

  function readPref() {
    var v = null;
    try {
      v = window.localStorage.getItem('ankora-theme');
    } catch (e) {}
    if (!v) {
      var m = (document.cookie || '').match(/(?:^|; )ankora-theme=([^;]*)/);
      if (m) {
        try {
          v = decodeURIComponent(m[1]);
        } catch (e) {
          v = m[1];
        }
      }
    }
    return normalize(v || 'auto');
  }

  function writePref(pref) {
    try {
      window.localStorage.setItem('ankora-theme', pref);
    } catch (e) {}
    try {
      document.cookie = 'ankora-theme=' + encodeURIComponent(pref) + ';path=/;max-age=31536000;SameSite=Lax';
    } catch (e) {}
  }

  function resolveMode(pref) {
    if (pref === 'auto') {
      return mq && mq.matches ? 'dark' : 'light';
    }
    return pref;
  }

  function syncUI(pref, mode) {
    root.dataset.themePref = pref;
    root.dataset.theme = mode;

    var lbl = document.querySelector('[data-theme-label]');
    if (lbl) {
      lbl.textContent = pref === 'auto' ? names.auto : names[mode];
    }

    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      var val = normalize(btns[i].getAttribute('data-set-theme'));
      btns[i].setAttribute('aria-pressed', val === pref ? 'true' : 'false');
    }

    var useEl = document.querySelector('[data-theme-btn] use');
    if (useEl) {
      var href = useEl.getAttribute('href') || '';
      var base = href.split('#')[0];
      if (base) {
        useEl.setAttribute('href', base + (mode === 'dark' ? '#i-moon' : '#i-sun'));
      }
    }
  }

  var current = readPref();
  syncUI(current, resolveMode(current));

  document.addEventListener('click', function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest('[data-set-theme]') : null;
    if (!target) return;
    ev.stopImmediatePropagation();
    ev.preventDefault();
    current = normalize(target.getAttribute('data-set-theme'));
    writePref(current);
    syncUI(current, resolveMode(current));
    var panel = document.getElementById('theme-panel');
    var btn = document.querySelector('[data-theme-btn]');
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var panel = document.getElementById('theme-panel');
    var btn = document.querySelector('[data-theme-btn]');
    if (panel && !panel.hidden) {
      panel.hidden = true;
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    }
  });

  if (mq) {
    var onChange = function () {
      if (current === 'auto') {
        syncUI('auto', resolveMode('auto'));
      }
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
    } else if (mq.addListener) {
      mq.addListener(onChange);
    }
  }
})();
