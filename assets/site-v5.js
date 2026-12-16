/* Ankora Linux 5.0.6 ek davranislar: canli GitHub indirme sayaci, AyazDE vitrini, Bilgi Bankasi ve XSS-guvenli Haberler. */
(function () {
  "use strict";
  var doc = document;

  /* Canli GitHub Indirme Istatistigi */
  var dlStatEls = doc.querySelectorAll("[data-ankora-downloads]");
  if (dlStatEls.length && window.fetch) {
    var STAT_KEY = "ankora_dl_stats_v1";
    var applyDlCount = function (total) {
      if (!total || total < 1) return;
      var formatted = Number(total).toLocaleString("tr-TR") + "+";
      dlStatEls.forEach(function (el) { el.textContent = formatted; });
    };
    var usedCache = false;
    try {
      var raw = sessionStorage.getItem(STAT_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.total && Date.now() - (parsed.ts || 0) < 600000) {
          applyDlCount(parsed.total);
          usedCache = true;
        }
      }
    } catch (e) {}
    if (!usedCache) {
      fetch("https://api.github.com/repos/Ankora-Linux/Ankora/releases?per_page=100", {
        headers: { "Accept": "application/vnd.github+json" }
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rels) {
          if (!Array.isArray(rels)) return;
          var sum = 0;
          for (var i = 0; i < rels.length; i++) {
            var assets = rels[i] && rels[i].assets;
            if (!Array.isArray(assets)) continue;
            for (var j = 0; j < assets.length; j++) {
              sum += Number(assets[j].download_count || 0);
            }
          }
          if (sum > 0) {
            applyDlCount(sum);
            try { sessionStorage.setItem(STAT_KEY, JSON.stringify({ total: sum, ts: Date.now() })); } catch (e) {}
          }
        })
        .catch(function () {});
    }
  }

  /* Etkilesimli AyazDE Vitrini */
  var simFaceBtns = doc.querySelectorAll("[data-sim-face]");
  var simAppBtns = doc.querySelectorAll("[data-sim-app]");
  var simPanels = doc.querySelectorAll("[data-sim-panel]");
  var simFaceLabel = doc.getElementById("sim-face-name");
  if (simFaceBtns.length) {
    simFaceBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var face = btn.getAttribute("data-sim-face") || "bostan";
        simFaceBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        doc.documentElement.dataset.theme = face;
        doc.documentElement.dataset.themePref = face;
        try { localStorage.setItem("ankora-theme", face); } catch (e) {}
        if (simFaceLabel) simFaceLabel.textContent = btn.textContent || face;
      });
    });
  }
  if (simAppBtns.length && simPanels.length) {
    simAppBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var appId = btn.getAttribute("data-sim-app");
        simAppBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        simPanels.forEach(function (p) { p.hidden = p.getAttribute("data-sim-panel") !== appId; });
      });
    });
  }

  /* Bilgi Bankasi Kategori Filtresi */
  var kbTabs = doc.querySelectorAll("[data-kb-tab]");
  var kbCards = doc.querySelectorAll("[data-kb-cat]");
  if (kbTabs.length && kbCards.length) {
    kbTabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-kb-tab") || "all";
        kbTabs.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        kbCards.forEach(function (c) { c.hidden = !(cat === "all" || c.getAttribute("data-kb-cat") === cat); });
      });
    });
  }

  /* Guvenli Statik Haber Akisi (XSS-safe) */
  var newsList = doc.getElementById("news-list");
  var newsEmpty = doc.getElementById("news-empty");
  var newsCatBtns = doc.querySelectorAll("[data-news-cat]");
  if (newsList && window.fetch) {
    var allNews = [];
    var activeNewsCat = "all";
    var renderNews = function () {
      newsList.replaceChildren();
      var shown = 0;
      for (var i = 0; i < allNews.length; i++) {
        var item = allNews[i];
        if (!item || typeof item.title !== "string") continue;
        if (activeNewsCat !== "all" && item.category !== activeNewsCat) continue;
        var art = doc.createElement("article");
        art.className = "news-card";
        var meta = doc.createElement("div");
        meta.className = "news-meta";
        var tag = doc.createElement("span");
        tag.className = "news-tag";
        tag.textContent = String(item.category || "Duyuru");
        var dt = doc.createElement("time");
        dt.textContent = String(item.date || "");
        meta.appendChild(tag);
        meta.appendChild(dt);
        var h3 = doc.createElement("h3");
        h3.textContent = item.title;
        var sum = doc.createElement("p");
        sum.textContent = String(item.summary || "");
        art.appendChild(meta);
        art.appendChild(h3);
        art.appendChild(sum);
        if (item.body) {
          var det = doc.createElement("details");
          var sEl = doc.createElement("summary");
          sEl.textContent = "Devamini oku";
          var bEl = doc.createElement("p");
          bEl.textContent = String(item.body);
          bEl.style.marginTop = "8px";
          det.appendChild(sEl);
          det.appendChild(bEl);
          art.appendChild(det);
        }
        newsList.appendChild(art);
        shown++;
      }
      if (newsEmpty) newsEmpty.hidden = shown > 0;
    };
    newsCatBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeNewsCat = btn.getAttribute("data-news-cat") || "all";
        newsCatBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        renderNews();
      });
    });
    fetch("data/news.json", { headers: { "Accept": "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.items)) {
          allNews = data.items;
          renderNews();
        }
      })
      .catch(function () {});
  }
})();
