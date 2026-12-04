// Onyx Academy admin dashboard. Requires ../cms.js (window.CMS).
(function () {
  "use strict";

  var PASSCODE_KEY = "onyx_passcode_v1";
  var UNLOCK_KEY = "onyx_admin_ok";
  var DEFAULT_PASSCODE = "onyx2027";

  /* Editable text fields, grouped by dashboard section. Keys match data-cms in ../index.html */
  var TEXT_GROUPS = {
    announce: [
      { key: "announceText", label: "Announcement text", type: "text" }
    ],
    home: [
      { key: "heroBadge", label: "Gold badge under the menu", type: "text" },
      { key: "heroTitle", label: "Main headline", type: "text" },
      { key: "heroLede", label: "Intro paragraph", type: "textarea", rows: 3 },
      { key: "heroFact1", label: "Fact: Classes", type: "text" },
      { key: "heroFact2", label: "Fact: Focus", type: "text" },
      { key: "heroFact3", label: "Fact: Location", type: "text" }
    ],
    about: [
      { key: "aboutP1", label: "About — paragraph 1", type: "textarea", rows: 3 },
      { key: "aboutP2", label: "About — paragraph 2", type: "textarea", rows: 4 },
      { key: "history", label: "History paragraph", type: "textarea", rows: 4 },
      { key: "vision", label: "Vision statement", type: "textarea", rows: 3 },
      { key: "mission", label: "Mission statement", type: "textarea", rows: 3 },
      { key: "codingText", label: "Coding & robotics text", type: "textarea", rows: 4 },
      { key: "bookbuddyText", label: "My Book Buddy text", type: "textarea", rows: 4 },
      { key: "preschoolText", label: "Preschool text", type: "textarea", rows: 5 },
      { key: "enterpriseText", label: "Enterprise project text", type: "textarea", rows: 5 }
    ],
    activities: [
      { key: "actSwim", label: "Swimming description", type: "textarea", rows: 4 },
      { key: "actCulture", label: "Culture days description", type: "textarea", rows: 3 },
      { key: "actTrips", label: "School trips description", type: "textarea", rows: 3 },
      { key: "actCook", label: "Cooking days description", type: "textarea", rows: 3 },
      { key: "actPlaygroup", label: "Playgroup activities description", type: "textarea", rows: 4 }
    ],
    director: [
      { key: "directorName", label: "Director's name", type: "text" },
      { key: "directorMsg", label: "Director's message", type: "textarea", rows: 14 }
    ],
    contact: [
      { key: "address", label: "School address (Visit card)", type: "textarea", rows: 2 }
    ]
  };

  var SETTING_FIELDS = [
    { key: "phoneDisplay", label: "Phone number (as shown, e.g. 0725 535 887)", type: "text" },
    { key: "phoneHref", label: "Phone number for calling (e.g. +254725535887)", type: "text" },
    { key: "email", label: "Email address", type: "text" }
  ];

  /* Photo slots. Keys match data-cms-img in ../index.html */
  var SLOT_GROUPS = {
    hero: [
      { key: "hero1", label: "Slideshow — Swimming" },
      { key: "hero2", label: "Slideshow — Coding & robotics" },
      { key: "hero3", label: "Slideshow — Culture day" },
      { key: "hero4", label: "Slideshow — School trip" },
      { key: "hero5", label: "Slideshow — Graduation" },
      { key: "hero6", label: "Slideshow — Playgroup" },
      { key: "hero7", label: "Slideshow — Our school" }
    ],
    activities: [
      { key: "act1", label: "Swimming photo 1" },
      { key: "act1b", label: "Swimming photo 2" },
      { key: "act1c", label: "Swimming photo 3" },
      { key: "act1d", label: "Swimming photo 4" },
      { key: "act2", label: "Culture day photo 1" },
      { key: "act2b", label: "Culture day photo 2" },
      { key: "act2c", label: "Culture day photo 3" },
      { key: "act3", label: "School trip photo 1" },
      { key: "act3b", label: "School trip photo 2" },
      { key: "act3c", label: "School trip photo 3" },
      { key: "act3d", label: "School trip photo 4" },
      { key: "act4", label: "Cooking photo 1" },
      { key: "act4b", label: "Cooking photo 2" },
      { key: "act4c", label: "Cooking photo 3" },
      { key: "act4d", label: "Cooking photo 4" },
      { key: "act5", label: "Playgroup photo 1" },
      { key: "act5b", label: "Playgroup photo 2" },
      { key: "act5c", label: "Playgroup photo 3" },
      { key: "act5d", label: "Playgroup photo 4" }
    ],
    gallery: [
      { key: "gal1", label: "Gallery — Swimming lesson" },
      { key: "gal2", label: "Gallery — School building" },
      { key: "gal3", label: "Gallery — School trip" },
      { key: "gal4", label: "Gallery — Trip meal" },
      { key: "gal5", label: "Gallery — Cooking" },
      { key: "gal6", label: "Gallery — Computer lesson" },
      { key: "gal7", label: "Gallery — Classroom art" },
      { key: "gal8", label: "Gallery — Floating practice" }
    ],
    director: [{ key: "staffDir", label: "Director's photo" }]
  };

  var defaults = {}; // data-cms defaults parsed from ../index.html

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- login ---------- */
  function getPasscode() {
    try { return localStorage.getItem(PASSCODE_KEY) || DEFAULT_PASSCODE; }
    catch (e) { return DEFAULT_PASSCODE; }
  }
  function isUnlocked() {
    try { return sessionStorage.getItem(UNLOCK_KEY) === "1"; } catch (e) { return false; }
  }
  function setUnlocked(v) {
    try { sessionStorage.setItem(UNLOCK_KEY, v ? "1" : "0"); } catch (e) {}
  }

  /* ---------- defaults from the live site pages ---------- */
  function loadDefaults() {
    var pages = ["index.html", "about.html", "learning.html", "activities.html",
      "gallery.html", "admissions.html", "contact.html"];
    return Promise.all(pages.map(function (p) {
      return fetch("../" + p, { cache: "no-store" })
        .then(function (r) { return r.ok ? r.text() : ""; })
        .catch(function () { return ""; });
    })).then(function (bodies) {
      bodies.forEach(function (html) {
        if (!html) return;
        var doc = new DOMParser().parseFromString(html, "text/html");
        doc.querySelectorAll("[data-cms]").forEach(function (el) {
          defaults[el.getAttribute("data-cms")] = el.textContent.trim().replace(/\s+/g, " ");
        });
      });
      if (!Object.keys(defaults).length) {
        toast("Could not read website defaults — saved edits still work.");
      }
    });
  }

  function currentValue(key) {
    var saved = CMS.getTexts();
    if (saved[key] !== undefined && saved[key] !== "") return saved[key];
    var p = window.__ONYX_PUBLISHED__;
    if (p && p.texts && p.texts[key] !== undefined && p.texts[key] !== "") return p.texts[key];
    return defaults[key] || "";
  }
  function isCustom(key) {
    var saved = CMS.getTexts();
    return saved[key] !== undefined && saved[key] !== "";
  }

  /* ---------- text fields ---------- */
  function renderTextGroups() {
    $all("[data-text-group]").forEach(function (box) {
      var group = box.getAttribute("data-text-group");
      box.innerHTML = "";
      (TEXT_GROUPS[group] || []).forEach(function (f) {
        var wrap = document.createElement("div");
        wrap.className = "field";
        var head = document.createElement("div");
        head.className = "field-head";
        var label = document.createElement("label");
        label.textContent = f.label;
        label.setAttribute("for", "f-" + f.key);
        head.appendChild(label);
        if (isCustom(f.key)) {
          var badge = document.createElement("span");
          badge.className = "changed-badge";
          badge.textContent = "Edited";
          head.appendChild(badge);
          var reset = document.createElement("button");
          reset.type = "button";
          reset.className = "link-btn";
          reset.textContent = "Undo edit";
          reset.setAttribute("data-reset-text", f.key);
          head.appendChild(reset);
        }
        wrap.appendChild(head);
        var input;
        if (f.type === "textarea") {
          input = document.createElement("textarea");
          input.rows = f.rows || 3;
        } else {
          input = document.createElement("input");
          input.type = "text";
        }
        input.id = "f-" + f.key;
        input.value = currentValue(f.key);
        input.setAttribute("data-text-key", f.key);
        wrap.appendChild(input);
        box.appendChild(wrap);
      });
    });
  }

  function renderSettingGroups() {
    var settings = CMS.getSettings();
    $all("[data-setting-group]").forEach(function (box) {
      box.innerHTML = "";
      SETTING_FIELDS.forEach(function (f) {
        var wrap = document.createElement("div");
        wrap.className = "field";
        var label = document.createElement("label");
        label.textContent = f.label;
        label.setAttribute("for", "s-" + f.key);
        var input = document.createElement("input");
        input.type = "text";
        input.id = "s-" + f.key;
        input.value = settings[f.key] || "";
        input.setAttribute("data-setting-key", f.key);
        wrap.appendChild(label);
        wrap.appendChild(input);
        box.appendChild(wrap);
      });
    });
    var vis = $("#announceVisible");
    if (vis) vis.checked = !!settings.announceVisible;
  }

  document.addEventListener("click", function (e) {
    var resetBtn = e.target.closest("[data-reset-text]");
    if (resetBtn) {
      var texts = CMS.getTexts();
      delete texts[resetBtn.getAttribute("data-reset-text")];
      CMS.saveTexts(texts);
      renderTextGroups();
      toast("Edit removed — original text restored.");
      return;
    }
    var saveBtn = e.target.closest("[data-save-group]");
    if (saveBtn) {
      saveGroup(saveBtn.getAttribute("data-save-group"), saveBtn);
    }
  });

  function saveGroup(group, btn) {
    var card = btn.closest(".admin-card");
    var texts = CMS.getTexts();
    var changed = 0;
    card.querySelectorAll("[data-text-key]").forEach(function (input) {
      var key = input.getAttribute("data-text-key");
      var val = input.value.trim();
      if (val === "" || val === (defaults[key] || "")) delete texts[key];
      else { texts[key] = val; changed++; }
    });
    var settings = CMS.getSettings();
    card.querySelectorAll("[data-setting-key]").forEach(function (input) {
      settings[input.getAttribute("data-setting-key")] = input.value.trim();
      changed++;
    });
    CMS.saveTexts(texts);
    CMS.saveSettings(settings);
    renderTextGroups();
    toast(changed ? "Saved — view the website to see it." : "Saved (no changes).");
  }

  var announceBox = $("#announceVisible");
  if (announceBox) {
    announceBox.addEventListener("change", function () {
      var s = CMS.getSettings();
      s.announceVisible = announceBox.checked;
      CMS.saveSettings(s);
      toast(announceBox.checked ? "Announcement bar is ON." : "Announcement bar is OFF.");
    });
  }

  /* ---------- photos ---------- */
  function fileToPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var max = 1200;
        var w = img.width, h = img.height;
        if (Math.max(w, h) > max) {
          var scale = max / Math.max(w, h);
          w = Math.round(w * scale); h = Math.round(h * scale);
        }
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }

  function renderSlotGroups() {
    $all("[data-slot-group]").forEach(function (box) {
      var group = box.getAttribute("data-slot-group");
      box.innerHTML = "";
      var grid = document.createElement("div");
      grid.className = "slot-grid";
      (SLOT_GROUPS[group] || []).forEach(function (slot) {
        var card = document.createElement("div");
        card.className = "slot";
        var preview = document.createElement("div");
        preview.className = "slot-preview";
        preview.textContent = "Loading…";
        var body = document.createElement("div");
        body.className = "slot-body";
        var name = document.createElement("p");
        name.textContent = slot.label;
        var actions = document.createElement("div");
        actions.className = "slot-actions";
        var uploadLabel = document.createElement("label");
        uploadLabel.className = "btn btn-small btn-outline file-btn";
        uploadLabel.textContent = "Upload";
        var fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*";
        fileInput.hidden = true;
        uploadLabel.appendChild(fileInput);
        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "link-btn";
        remove.textContent = "Remove";
        remove.hidden = true;
        actions.appendChild(uploadLabel);
        actions.appendChild(remove);
        body.appendChild(name);
        body.appendChild(actions);
        card.appendChild(preview);
        card.appendChild(body);
        grid.appendChild(card);

        CMS.getImage(slot.key).then(function (dataUrl) {
          preview.innerHTML = "";
          if (dataUrl) {
            var img = document.createElement("img");
            img.src = dataUrl;
            img.alt = slot.label;
            preview.appendChild(img);
            remove.hidden = false;
            uploadLabel.textContent = "Replace";
            uploadLabel.appendChild(fileInput);
          } else {
            preview.textContent = "No photo yet — placeholder shows on the site";
          }
        }).catch(function () { preview.textContent = "Could not load"; });

        fileInput.addEventListener("change", function () {
          var file = fileInput.files && fileInput.files[0];
          if (!file) return;
          preview.textContent = "Uploading…";
          fileToPhoto(file).then(function (dataUrl) {
            return CMS.saveImage(slot.key, dataUrl);
          }).then(function () {
            toast("Photo saved — view the website to see it.");
            renderSlotGroups();
            updateStorageInfo();
          }).catch(function () {
            toast("That file could not be used. Try a JPG or PNG photo.");
            renderSlotGroups();
          });
        });

        remove.addEventListener("click", function () {
          CMS.deleteImage(slot.key).then(function () {
            toast("Photo removed.");
            renderSlotGroups();
            updateStorageInfo();
          });
        });
      });
      box.appendChild(grid);
    });
  }

  /* ---------- notices ---------- */
  function renderNotices() {
    var list = $("#noticeList");
    list.innerHTML = "";
    var notices = CMS.getNotices();
    if (!notices.length) {
      var p = document.createElement("p");
      p.className = "empty-note";
      p.textContent = "No notices yet. The News section is hidden on the website until you add one.";
      list.appendChild(p);
      return;
    }
    notices.forEach(function (n, i) {
      var item = document.createElement("div");
      item.className = "notice-item";
      var h = document.createElement("h4");
      h.textContent = n.title;
      var d = document.createElement("p");
      d.className = "notice-date";
      d.textContent = n.date || "";
      var b = document.createElement("p");
      b.textContent = n.body;
      var del = document.createElement("button");
      del.type = "button";
      del.className = "link-btn";
      del.textContent = "Delete this notice";
      del.addEventListener("click", function () {
        var arr = CMS.getNotices();
        arr.splice(i, 1);
        CMS.saveNotices(arr);
        renderNotices();
        toast("Notice deleted.");
      });
      item.appendChild(h); item.appendChild(d); item.appendChild(b); item.appendChild(del);
      list.appendChild(item);
    });
  }

  var noticeForm = $("#noticeForm");
  if (noticeForm) {
    $("#noticeDate").valueAsDate = new Date();
    noticeForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var arr = CMS.getNotices();
      arr.unshift({
        title: $("#noticeTitle").value.trim(),
        date: $("#noticeDate").value,
        body: $("#noticeBody").value.trim()
      });
      CMS.saveNotices(arr);
      noticeForm.reset();
      $("#noticeDate").valueAsDate = new Date();
      renderNotices();
      toast("Notice added to the website.");
    });
  }

  /* ---------- backup / publish / settings ---------- */
  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || "application/octet-stream" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function collectAll() {
    return CMS.allImages().then(function (images) {
      return {
        app: "onyx-cms",
        version: 1,
        exportedAt: new Date().toISOString(),
        texts: CMS.getTexts(),
        notices: CMS.getNotices(),
        settings: CMS.getSettings(),
        images: images
      };
    });
  }

  var publishBtn = $("#publishBtn");
  if (publishBtn) {
    publishBtn.addEventListener("click", function () {
      collectAll().then(function (data) {
        var js = "/* Onyx Academy published website data — generated from /admin on " +
          data.exportedAt + " */\nwindow.__ONYX_PUBLISHED__ = " +
          JSON.stringify(data) + ";\n";
        download("cms-data.js", js, "text/javascript");
        toast("Publish file downloaded — upload it to your hosting.");
      });
    });
  }

  var exportBtn = $("#exportBtn");
  if (exportBtn) {
    exportBtn.addEventListener("click", function () {
      collectAll().then(function (data) {
        download("onyx-backup-" + new Date().toISOString().slice(0, 10) + ".json",
          JSON.stringify(data), "application/json");
        toast("Backup downloaded.");
      });
    });
  }

  var importFile = $("#importFile");
  if (importFile) {
    importFile.addEventListener("change", function () {
      var file = importFile.files && importFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          if (!data || data.app !== "onyx-cms") throw new Error("wrong file");
          CMS.saveTexts(data.texts || {});
          CMS.saveNotices(data.notices || []);
          CMS.saveSettings(Object.assign({}, CMS.DEFAULT_SETTINGS, data.settings || {}));
          var images = data.images || {};
          var keys = Object.keys(images);
          var chain = Promise.resolve();
          keys.forEach(function (k) {
            chain = chain.then(function () { return CMS.saveImage(k, images[k]); });
          });
          chain.then(function () {
            renderTextGroups(); renderSettingGroups(); renderSlotGroups(); renderNotices();
            updateStorageInfo();
            toast("Backup restored.");
          });
        } catch (e) {
          toast("That file is not a valid Onyx backup.");
        }
        importFile.value = "";
      };
      reader.readAsText(file);
    });
  }

  var resetBtn = $("#resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (!confirm("Remove ALL dashboard edits on this device? The website returns to its original content.")) return;
      CMS.resetAll().then(function () {
        renderTextGroups(); renderSettingGroups(); renderSlotGroups(); renderNotices();
        updateStorageInfo();
        toast("All edits removed.");
      });
    });
  }

  var passcodeForm = $("#passcodeForm");
  if (passcodeForm) {
    passcodeForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = $("#newPasscode").value.trim();
      if (v.length < 4) { toast("Passcode must be at least 4 characters."); return; }
      try { localStorage.setItem(PASSCODE_KEY, v); } catch (err) {}
      $("#newPasscode").value = "";
      toast("Passcode changed.");
    });
  }

  function updateStorageInfo() {
    var el = $("#storageInfo");
    if (!el) return;
    var bytes = 0;
    try {
      ["onyx_texts_v1", "onyx_notices_v1", "onyx_settings_v1"].forEach(function (k) {
        bytes += (localStorage.getItem(k) || "").length;
      });
    } catch (e) {}
    CMS.allImages().then(function (images) {
      var n = Object.keys(images).length;
      var imgBytes = 0;
      Object.keys(images).forEach(function (k) { imgBytes += (images[k] || "").length; });
      var total = ((bytes + imgBytes) / 1024).toFixed(0);
      el.textContent = "Storage on this device: ~" + total + " KB used (" + n + " photo" +
        (n === 1 ? "" : "s") + " stored).";
    }).catch(function () {
      el.textContent = "Storage: text edits only (photo storage unavailable).";
    });
  }

  /* ---------- boot ---------- */
  var loginOverlay = $("#loginOverlay");
  var loginForm = $("#loginForm");

  if (window.location.protocol === "file:") {
    $("#serverWarning").hidden = false;
  }

  if (isUnlocked()) loginOverlay.hidden = true;

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if ($("#passcodeInput").value === getPasscode()) {
        setUnlocked(true);
        loginOverlay.hidden = true;
        $("#loginError").hidden = true;
        $("#passcodeInput").value = "";
      } else {
        $("#loginError").hidden = false;
      }
    });
    $("#passcodeInput").focus();
  }

  var logoutBtn = $("#logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      setUnlocked(false);
      loginOverlay.hidden = false;
      $("#passcodeInput").focus();
    });
  }

  loadDefaults().then(function () {
    renderTextGroups();
    renderSettingGroups();
    renderSlotGroups();
    renderNotices();
    updateStorageInfo();
  });
})();
