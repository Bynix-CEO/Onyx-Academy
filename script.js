// Onyx Academy — small interactions. No dependencies.
(function () {
  "use strict";

  var SCHOOL_EMAIL = "onyxacademy2019@gmail.com";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile navigation
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Homepage slideshow (major school activities)
  var show = document.getElementById("slideshow");
  if (show) {
    var slides = Array.prototype.slice.call(show.querySelectorAll(".slide"));
    var dotsBox = document.getElementById("slideDots");
    var prev = document.getElementById("slidePrev");
    var next = document.getElementById("slideNext");
    var current = 0;
    var timer = null;
    var reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(n) {
      if (!slides.length) return;
      current = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === current);
      });
      if (dotsBox) {
        Array.prototype.forEach.call(dotsBox.children, function (d, i) {
          d.classList.toggle("is-active", i === current);
          if (i === current) d.setAttribute("aria-current", "true");
          else d.removeAttribute("aria-current");
        });
      }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      if (reduceMotion || timer || slides.length < 2) return;
      timer = setInterval(function () { go(current + 1); }, 3000);
    }

    if (dotsBox) {
      slides.forEach(function (s, i) {
        var d = document.createElement("button");
        d.type = "button";
        d.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + slides.length);
        d.addEventListener("click", function () { go(i); stop(); start(); });
        dotsBox.appendChild(d);
      });
    }
    if (prev) prev.addEventListener("click", function () { go(current - 1); stop(); start(); });
    if (next) next.addEventListener("click", function () { go(current + 1); stop(); start(); });
    show.addEventListener("mouseenter", stop);
    show.addEventListener("mouseleave", start);
    show.addEventListener("focusin", stop);
    show.addEventListener("focusout", start);
    go(0);
    start();
  }

  // Gallery category filter
  var filterBar = document.getElementById("filterBar");
  if (filterBar) {
    var cats = Array.prototype.slice.call(document.querySelectorAll(".gallery-cat"));
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      Array.prototype.forEach.call(filterBar.querySelectorAll(".filter-btn"), function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      var f = btn.getAttribute("data-filter");
      cats.forEach(function (c) {
        c.hidden = (f !== "all" && c.getAttribute("data-cat") !== f);
      });
    });
  }

  // Inquiry form -> emailed automatically to the school via a free form relay.
  // Falls back to the visitor's own email app if automatic sending fails.
  var form = document.getElementById("inquiryForm");
  if (form) {
    var status = document.getElementById("formStatus");
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultBtnText = submitBtn ? submitBtn.textContent : "";

    function setStatus(msg, kind) {
      if (!status) return;
      status.hidden = false;
      status.textContent = msg;
      status.className = "form-status" + (kind ? " " + kind : "");
    }

    function mailtoFallback(name, phone, klass, message) {
      var subject = "2027 Admission Inquiry — " + klass + " — " + name;
      var body = [
        "Parent / guardian: " + name,
        "Phone: " + phone,
        "Class applying for: " + klass,
        "",
        message || "(No additional message)"
      ].join("\n");
      window.location.href =
        "mailto:" + SCHOOL_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var phone = (data.get("phone") || "").toString().trim();
      var klass = (data.get("class") || "").toString().trim();
      var message = (data.get("message") || "").toString().trim();

      if ((data.get("_honey") || "").toString().trim() !== "") {
        form.reset(); // spam bot: pretend it worked
        setStatus("Thank you! Your inquiry has been received.", "success");
        return;
      }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
      setStatus("Sending your inquiry…", "");

      fetch("https://formsubmit.co/ajax/" + SCHOOL_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          "Parent / guardian": name,
          "Phone": phone,
          "Class applying for": klass,
          "Message": message || "(No additional message)",
          _subject: "2027 Admission Inquiry — " + klass + " — " + name,
          _template: "table",
          _captcha: "false"
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("send failed");
        return res.json();
      }).then(function () {
        form.reset();
        var firstName = name.split(" ")[0] || "there";
        setStatus("Thank you, " + firstName + "! Your inquiry has been sent — the school will call you back.", "success");
      }).catch(function () {
        mailtoFallback(name, phone, klass, message);
        setStatus("Could not send automatically — your email app will open instead so you can still reach us.", "error");
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = defaultBtnText; }
      });
    });
  }
})();
