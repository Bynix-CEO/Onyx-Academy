/* Onyx Academy CMS — shared library for the website (frontend) and /admin (dashboard).
 *
 * How it works:
 *  - Default content lives in index.html itself.
 *  - Published changes (cms-data.js, created via Admin > Download publish file)
 *    override the defaults for every visitor.
 *  - The owner's draft edits (browser localStorage / IndexedDB) override those,
 *    so they can preview before publishing.
 */
(function () {
  "use strict";

  var LS_TEXTS = "onyx_texts_v1";
  var LS_NOTICES = "onyx_notices_v1";
  var LS_SETTINGS = "onyx_settings_v1";
  var DB_NAME = "onyx_cms";
  var DB_STORE = "images";

  var DEFAULT_SETTINGS = {
    phoneDisplay: "0725 535 887",
    phoneHref: "+254725535887",
    email: "onyxacademy2019@gmail.com",
    announceVisible: false
  };

  function readJSON(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  function published() { return window.__ONYX_PUBLISHED__ || null; }

  function getTexts() { return readJSON(LS_TEXTS, {}); }
  function saveTexts(obj) { return writeJSON(LS_TEXTS, obj || {}); }
  function getNotices() {
    var local = readJSON(LS_NOTICES, null);
    if (local !== null) return local;
    var p = published();
    return (p && p.notices) || [];
  }
  function saveNotices(arr) { return writeJSON(LS_NOTICES, arr || []); }
  function getSettings() {
    var s = readJSON(LS_SETTINGS, {});
    var p = published();
    var out = {};
    Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
      if (s[k] !== undefined) out[k] = s[k];
      else if (p && p.settings && p.settings[k] !== undefined) out[k] = p.settings[k];
      else out[k] = DEFAULT_SETTINGS[k];
    });
    return out;
  }
  function saveSettings(obj) { return writeJSON(LS_SETTINGS, obj || {}); }

  function effectiveText(key, htmlDefault) {
    var t = readJSON(LS_TEXTS, {});
    if (t[key] !== undefined && t[key] !== "") return t[key];
    var p = published();
    if (p && p.texts && p.texts[key] !== undefined && p.texts[key] !== "") return p.texts[key];
    return htmlDefault;
  }

  /* IndexedDB for photos (localStorage is too small for images). */
  function openDb() {
    return new Promise(function (resolve, reject) {
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function () { req.result.createObjectStore(DB_STORE); };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      } catch (e) { reject(e); }
    });
  }
  function idbTx(mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(DB_STORE, mode);
        var store = tx.objectStore(DB_STORE);
        var out;
        try { out = fn(store); } catch (e) { reject(e); return; }
        tx.oncomplete = function () { db.close(); resolve(out && out.result !== undefined ? out.result : out); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function idbGet(key) {
    return idbTx("readonly", function (s) {
      return new Promise(function (res, rej) {
        var r = s.get(key);
        r.onsuccess = function () { res(r.result || null); };
        r.onerror = function () { rej(r.error); };
      });
    }).then(function (v) { return v instanceof Promise ? v : v; });
  }
  function idbSet(key, val) { return idbTx("readwrite", function (s) { return s.put(val, key); }); }
  function idbDel(key) { return idbTx("readwrite", function (s) { return s.delete(key); }); }
  function idbAll() {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var out = {};
        var tx = db.transaction(DB_STORE, "readonly");
        var cursor = tx.objectStore(DB_STORE).openCursor();
        cursor.onsuccess = function () {
          var c = cursor.result;
          if (c) { out[c.key] = c.value; c.continue(); }
          else { db.close(); resolve(out); }
        };
        cursor.onerror = function () { reject(cursor.error); };
      });
    });
  }
  function idbClear() { return idbTx("readwrite", function (s) { return s.clear(); }); }

  function effectiveImage(key) {
    return idbGet(key).then(function (local) {
      if (local) return local;
      var p = published();
      if (p && p.images && p.images[key]) return p.images[key];
      return null;
    });
  }

  /* Frontend: apply everything to index.html. Safe to call on any page. */
  function applyToFrontend() {
    var settings = getSettings();

    document.querySelectorAll("[data-cms]").forEach(function (el) {
      var key = el.getAttribute("data-cms");
      var val = effectiveText(key, el.textContent);
      if (val !== undefined && val !== null && String(val) !== el.textContent) {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-cms-phone]").forEach(function (el) {
      var prefix = el.getAttribute("data-cms-phone") || "";
      el.textContent = prefix + settings.phoneDisplay;
      if (el.tagName === "A") el.setAttribute("href", "tel:" + settings.phoneHref);
    });
    document.querySelectorAll("[data-cms-email]").forEach(function (el) {
      el.textContent = settings.email;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + settings.email);
    });

    var bar = document.getElementById("announceBar");
    if (bar) {
      var dismissed = false;
      try { dismissed = sessionStorage.getItem("onyx_announce_dismissed") === "1"; } catch (e) {}
      if (settings.announceVisible && !dismissed) {
        bar.hidden = false;
      } else {
        bar.hidden = true;
      }
      var x = bar.querySelector("[data-dismiss]");
      if (x && !x.dataset.bound) {
        x.dataset.bound = "1";
        x.addEventListener("click", function () {
          bar.hidden = true;
          try { sessionStorage.setItem("onyx_announce_dismissed", "1"); } catch (e) {}
        });
      }
    }

    var figs = document.querySelectorAll("[data-cms-img]");
    figs.forEach(function (fig) {
      var key = fig.getAttribute("data-cms-img");
      effectiveImage(key).then(function (dataUrl) {
        if (!dataUrl) return;
        // Replace photos/placeholders but keep captions.
        fig.querySelectorAll("img, span, em").forEach(function (n) { n.remove(); });
        var img = document.createElement("img");
        img.src = dataUrl;
        img.alt = fig.getAttribute("data-cms-label") || "Onyx Academy photo";
        img.loading = "lazy";
        fig.insertBefore(img, fig.firstChild);
        fig.classList.add("has-photo");
      }).catch(function () {});
    });

    var news = document.getElementById("news");
    var grid = document.getElementById("newsGrid");
    if (news && grid) {
      var notices = getNotices();
      grid.innerHTML = "";
      if (notices.length) {
        news.hidden = false;
        notices.forEach(function (n) {
          var card = document.createElement("article");
          card.className = "news-card";
          var d = document.createElement("p");
          d.className = "news-date";
          d.textContent = n.date || "";
          var t = document.createElement("h3");
          t.textContent = n.title || "";
          var b = document.createElement("p");
          b.className = "news-body";
          b.textContent = n.body || "";
          card.appendChild(d); card.appendChild(t); card.appendChild(b);
          grid.appendChild(card);
        });
      } else {
        news.hidden = true;
      }
    }
  }

  function resetAll() {
    try {
      localStorage.removeItem(LS_TEXTS);
      localStorage.removeItem(LS_NOTICES);
      localStorage.removeItem(LS_SETTINGS);
    } catch (e) {}
    return idbClear().catch(function () {});
  }

  window.CMS = {
    getTexts: getTexts, saveTexts: saveTexts,
    getNotices: getNotices, saveNotices: saveNotices,
    getSettings: getSettings, saveSettings: saveSettings,
    effectiveText: effectiveText,
    getImage: effectiveImage, saveImage: idbSet, deleteImage: idbDel, allImages: idbAll,
    applyToFrontend: applyToFrontend,
    resetAll: resetAll,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyToFrontend);
  } else {
    applyToFrontend();
  }
})();
