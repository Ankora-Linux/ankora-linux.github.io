/* Ankora Linux 5.0.6 web davranislari: canli GitHub indirme sayaci, Bilgi Bankasi ve XSS-guvenli Haberler. */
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
  var homeNewsList = doc.getElementById("home-news-list");
  var newsEmpty = doc.getElementById("news-empty");
  var newsCatBtns = doc.querySelectorAll("[data-news-cat]");
  var catLabels = {
    Surum: "Sürüm",
    Duyuru: "Duyuru",
    Topluluk: "Topluluk",
    Guvenlik: "Güvenlik"
  };

  if ((newsList || homeNewsList) && window.fetch) {
    var allNews = [];
    var activeNewsCat = "all";
    var buildNewsCard = function (item, withBody) {
      var art = doc.createElement("article");
      art.className = "news-card";
      var meta = doc.createElement("div");
      meta.className = "news-meta";
      var tag = doc.createElement("span");
      tag.className = "news-tag";
      var rawCat = String(item.category || "Duyuru");
      tag.textContent = catLabels[rawCat] || rawCat;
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
      if (withBody && item.body) {
        var det = doc.createElement("details");
        var sEl = doc.createElement("summary");
        sEl.textContent = "Devamını oku";
        var bEl = doc.createElement("p");
        bEl.textContent = String(item.body);
        bEl.style.marginTop = "8px";
        det.appendChild(sEl);
        det.appendChild(bEl);
        art.appendChild(det);
      } else if (!withBody) {
        var foot = doc.createElement("div");
        foot.className = "news-foot";
        var footLabel = doc.createElement("span");
        footLabel.textContent = "Haberi oku";
        var arrow = doc.createElement("a");
        arrow.className = "news-arrow";
        arrow.href = "haberler.html";
        arrow.setAttribute("aria-label", item.title);
        arrow.textContent = "↗";
        foot.appendChild(footLabel);
        foot.appendChild(arrow);
        art.appendChild(foot);
      }
      return art;
    };

    var homeNewsCatBtns = doc.querySelectorAll("[data-home-news-cat]");
    var activeHomeCat = "all";

    var renderNews = function () {
      if (newsList) {
        newsList.replaceChildren();
        var shown = 0;
        for (var i = 0; i < allNews.length; i++) {
          var item = allNews[i];
          if (!item || typeof item.title !== "string") continue;
          if (activeNewsCat !== "all" && item.category !== activeNewsCat) continue;
          newsList.appendChild(buildNewsCard(item, true));
          shown++;
        }
        if (newsEmpty) newsEmpty.hidden = shown > 0;
      }
      if (homeNewsList) {
        homeNewsList.replaceChildren();
        var count = 0;
        for (var k = 0; k < allNews.length && count < 3; k++) {
          var hItem = allNews[k];
          if (!hItem || typeof hItem.title !== "string") continue;
          if (activeHomeCat !== "all" && hItem.category !== activeHomeCat) continue;
          homeNewsList.appendChild(buildNewsCard(hItem, false));
          count++;
        }
      }
    };

    newsCatBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeNewsCat = btn.getAttribute("data-news-cat") || "all";
        newsCatBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        renderNews();
      });
    });

    homeNewsCatBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeHomeCat = btn.getAttribute("data-home-news-cat") || "all";
        homeNewsCatBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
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

  /* Yukari cik dugmesi */
  var toTopBtn = doc.getElementById("to-top-btn");
  if (toTopBtn) {
    var toggleTop = function () {
      if (window.scrollY > 420) toTopBtn.classList.add("is-visible");
      else toTopBtn.classList.remove("is-visible");
    };
    window.addEventListener("scroll", toggleTop, { passive: true });
    toTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    toggleTop();
  }
})();
