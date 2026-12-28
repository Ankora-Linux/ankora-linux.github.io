/* Ankora Linux web davranislari: canli GitHub indirme sayaci, Bilgi Bankasi ve XSS-guvenli Haberler. */
(function () {
  "use strict";
  var doc = document;

  /* Dogrudan En Guncel Kararli Canli ISO Indirme Baglantisi */
  var isoLinks = doc.querySelectorAll("a[data-direct-iso], a.head-cta[href*='.iso'], a.btn-1[href*='.iso']");
  if (isoLinks.length && window.fetch) {
    var ISO_KEY = "ankora_latest_iso_v2";
    var EXP_RE = /(?:^|[\s._(-])(debian|exp|experimental|beta|alpha|rc\d*|preview|nightly|dev)(?:$|[\s._)-])/i;
    var isExperimentalRelease = function (rel, assetName) {
      if (!rel || rel.prerelease || rel.draft) return true;
      var marker = String(rel.tag_name || "") + " " + String(rel.name || "") + " " + String(assetName || "");
      return EXP_RE.test(marker);
    };
    var applyIsoUrl = function (url, tag) {
      if (!url || url.indexOf("https://github.com/Ankora-Linux/Ankora/releases/download/") !== 0) return;
      if (EXP_RE.test(url) || EXP_RE.test(String(tag || ""))) return;
      isoLinks.forEach(function (a) {
        a.setAttribute("href", url);
        a.setAttribute("download", "");
        if (tag) a.setAttribute("data-iso-tag", tag);
      });
    };
    var isoCached = false;
    try {
      var isoRaw = sessionStorage.getItem(ISO_KEY);
      if (isoRaw) {
        var isoParsed = JSON.parse(isoRaw);
        if (isoParsed && isoParsed.url && !EXP_RE.test(isoParsed.url) && Date.now() - (isoParsed.ts || 0) < 300000) {
          applyIsoUrl(isoParsed.url, isoParsed.tag);
          isoCached = true;
        }
      }
    } catch (e) {}
    if (!isoCached) {
      fetch("https://api.github.com/repos/Ankora-Linux/Ankora/releases/latest", {
        headers: { "Accept": "application/vnd.github+json" }
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rel) {
          if (!rel || !Array.isArray(rel.assets) || isExperimentalRelease(rel, "")) return;
          for (var i = 0; i < rel.assets.length; i++) {
            var asset = rel.assets[i];
            if (asset && typeof asset.name === "string" && /\.iso$/i.test(asset.name) && asset.browser_download_url && !isExperimentalRelease(rel, asset.name)) {
              applyIsoUrl(asset.browser_download_url, rel.tag_name || "");
              try { sessionStorage.setItem(ISO_KEY, JSON.stringify({ url: asset.browser_download_url, tag: rel.tag_name || "", ts: Date.now() })); } catch (e) {}
              break;
            }
          }
        })
        .catch(function () {});
    }
  }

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
      var rawCat = String(item.category || "Duyuru");
      var catText = catLabels[rawCat] || rawCat;

      var top = doc.createElement("div");
      var meta = doc.createElement("div");
      meta.className = "news-meta";
      var tag = doc.createElement("span");
      tag.className = "news-tag";
      tag.textContent = catText;
      var dt = doc.createElement("time");
      dt.textContent = String(item.date || "");
      meta.appendChild(tag);
      meta.appendChild(dt);

      var h3 = doc.createElement("h3");
      h3.textContent = item.title;
      var sum = doc.createElement("p");
      sum.textContent = String(item.summary || "");

      top.appendChild(meta);
      top.appendChild(h3);
      top.appendChild(sum);
      art.appendChild(top);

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
        var link = doc.createElement("a");
        link.href = "haberler.html";
        link.textContent = "Haberi oku →";
        foot.appendChild(link);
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

  /* AyazDE 4 Yuz Galerisi */
  var faceTabs = doc.querySelectorAll("[data-face-tab]");
  var faceImg = doc.getElementById("face-stage-img");
  var faceTitle = doc.getElementById("face-stage-title");
  var faceDesc = doc.getElementById("face-stage-desc");
  var faceBadge = doc.getElementById("face-stage-badge");
  if (faceTabs.length && faceImg) {
    faceTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        faceTabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        var src = tab.getAttribute("data-face-src");
        var alt = tab.getAttribute("data-face-alt");
        var title = tab.getAttribute("data-face-title");
        var desc = tab.getAttribute("data-face-desc");
        var badge = tab.getAttribute("data-face-badge");
        if (src) faceImg.setAttribute("src", src);
        if (alt) faceImg.setAttribute("alt", alt);
        if (faceTitle && title) faceTitle.textContent = title;
        if (faceDesc && desc) faceDesc.textContent = " · " + desc;
        if (faceBadge && badge) faceBadge.textContent = badge;
      });
    });
  }
})();
