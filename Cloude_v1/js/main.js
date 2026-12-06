/* ============================================================
   Etzold GmbH – Main interactions
   Header, navigation, language switching, reveal animations,
   parallax, counters, form handling
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Form configuration ---------- */
  const CONFIG = {
    // TODO: replace with the real endpoint, e.g. https://formspree.io/f/YOUR_FORM_ID
    formEndpoint: "https://formspree.io/f/YOUR_FORMSPREE_FORM_ID",
    recipientEmail: "info@etzold-gmbh.de",
    fallbackMailto: "mailto:info@etzold-gmbh.de"
  };

  /* ---------- Header state ---------- */
  var header = document.getElementById("header");
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");

  function onScrollHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", function () {
    onScrollHeader();
  }, { passive: true });
  onScrollHeader();

  /* ---------- Mobile navigation ---------- */
  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (navToggle) {
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Menü öffnen");
    }
  }
  function toggleNav() {
    if (!nav) return;
    var isOpen = nav.classList.toggle("is-open");
    if (navToggle) {
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      navToggle.setAttribute("aria-label", isOpen ? "Menü schließen" : "Menü öffnen");
    }
  }
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (nav && nav.classList.contains("is-open")) closeNav();
      else toggleNav();
    });
  }
  document.addEventListener("click", function (e) {
    if (nav && nav.classList.contains("is-open")) {
      if (!nav.contains(e.target) && e.target !== navToggle) closeNav();
    }
  });

  /* ---------- Language switching ---------- */
  function initLanguageSwitch() {
    var buttons = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var lang = btn.getAttribute("data-lang-btn");
          if (window.EtzoldI18N && typeof window.EtzoldI18N.setLanguage === "function") {
            window.EtzoldI18N.setLanguage(lang);
          }
        });
      })(buttons[i]);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    var groups = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var parent = el.parentElement;
      if (!parent) continue;
      var group = null;
      for (var j = 0; j < groups.length; j++) {
        if (groups[j].parent === parent) {
          group = groups[j];
          break;
        }
      }
      if (!group) {
        group = { parent: parent, elements: [] };
        groups.push(group);
      }
      group.elements.push(el);
    }
    groups.forEach(function (group) {
      group.elements.forEach(function (el, idx) {
        el.style.setProperty("--d", (idx * 0.09).toFixed(2) + "s");
      });
    });
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Parallax ---------- */
  function initParallax() {
    var all = document.querySelectorAll("[data-parallax]");
    if (!all.length) return;
    var speeds = {};
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var speed = parseFloat(el.getAttribute("data-parallax"));
      speeds[el] = isNaN(speed) ? 0.15 : speed;
    }
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      for (var el in speeds) {
        if (!speeds.hasOwnProperty(el)) continue;
        var node = null;
        for (var j = 0; j < all.length; j++) { if (all[j] === el) { node = all[j]; break; } }
        if (!node) continue;
        var rect = node.getBoundingClientRect();
        var center = rect.top + rect.height / 2 - vh / 2;
        var y = center * speeds[el];
        if (y !== 0) node.style.translate = "0px " + y.toFixed(1) + "px";
      }
      ticking = false;
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;
    function animate(el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      if (isNaN(target)) return;
      var start = null;
      var duration = 1800;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Form handling ---------- */
  function getCurrentLang() {
    if (window.EtzoldI18N && typeof window.EtzoldI18N.getInitialLanguage === "function") {
      return window.EtzoldI18N.getInitialLanguage();
    }
    return document.documentElement.lang || "de";
  }

  function initForm() {
    var form = document.getElementById("inquiryForm");
    if (!form) return;
    var status = document.getElementById("formStatus");
    var errorEl = document.querySelector(".form__status-error");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var statusBox = document.getElementById("formStatus");
      var errorBox = document.querySelector(".form__status-error");
      var t = (window.EtzoldI18N && window.EtzoldI18N.translate) ? window.EtzoldI18N.translate(getCurrentLang(), "contact.error") : "Bitte prüfen Sie Ihre Angaben und senden Sie das Formular erneut.";

      var name = form.name ? form.name.value.trim() : "";
      var email = form.email ? form.email.value.trim() : "";
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !emailOk) {
        if (errorBox) { errorBox.hidden = false; errorBox.textContent = t; }
        if (statusBox) statusBox.hidden = true;
        return;
      }

      var data = new FormData();
      data.append("name", name);
      data.append("email", email);
      if (form.company) data.append("company", form.company.value.trim());
      if (form.phone) data.append("phone", form.phone.value.trim());
      if (form.projectType) data.append("projectType", form.projectType.value);
      if (form.description) data.append("description", form.description.value.trim());
      data.append("lang", getCurrentLang());

      var endpoint = CONFIG.formEndpoint;
      var useFallback = endpoint.indexOf("YOUR_FORMSPREE_FORM_ID") !== -1;

      function sendMailto() {
        var subject = encodeURIComponent("Etzold GmbH – Neue Anfrage: " + name);
        var body = encodeURIComponent(
          "Name: " + name + "\n" +
          "E-Mail: " + email + "\n" +
          "Firma: " + (form.company ? form.company.value.trim() : "") + "\n" +
          "Telefon: " + (form.phone ? form.phone.value.trim() : "") + "\n" +
          "Projektart: " + (form.projectType && form.projectType.options[form.projectType.selectedIndex] ? form.projectType.options[form.projectType.selectedIndex].text : "") + "\n" +
          "Beschreibung: " + (form.description ? form.description.value.trim() : "") + "\n" +
          "Datum: " + new Date().toLocaleString("de-DE") + "\n"
        );
        window.location.href = "mailto:" + CONFIG.recipientEmail + "?subject=" + subject + "&body=" + body;
      }

      if (useFallback) { sendMailto(); return; }

      window.fetch(endpoint, { method: "POST", body: data, headers: { "Accept": "application/json" } })
        .then(function (res) { return res.json(); })
        .then(function () {
          if (statusBox) { statusBox.hidden = false; statusBox.scrollIntoView({ behavior: "smooth", block: "center" }); }
          if (errorBox) errorBox.hidden = true;
          form.reset();
        })
        .catch(function () { sendMailto(); });
    });
  }

  /* ---------- Init ---------- */
  function init() {
    initLanguageSwitch();
    initReveals();
    initParallax();
    initCounters();
    initForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
