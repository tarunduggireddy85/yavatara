/* =========================================================
   Yantara — homepage interactions
   (cart/drawer/products live in store.js → window.Yantara)
   ========================================================= */
(function () {
  "use strict";
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = (window.Yantara && window.Yantara.reduceMotion) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Cycle Box "Notify me" → email capture ---------------- */
  document.addEventListener("click", function (e) {
    var notify = e.target.closest("[data-notify]");
    if (!notify) return;
    e.preventDefault();
    var email = $("#email");
    if (email) email.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    var input = $("#email-input");
    if (input) setTimeout(function () { input.focus(); }, reduceMotion ? 0 : 500);
  });

  /* ---------------- How-it-works demo ---------------- */
  (function howItWorks() {
    var root = $("#how-demo");
    if (!root) return;
    var scenes = $$(".scene", root), dots = $$(".dot", root);
    var DURATIONS = [2800, 2600, 3400];
    var i = 0, timer = null, paused = false;

    function paint(n) {
      i = n;
      scenes.forEach(function (s, idx) { s.classList.remove("is-active"); if (idx === n) void s.offsetWidth; });
      scenes[n].classList.add("is-active");
      dots.forEach(function (d, idx) { d.classList.toggle("is-on", idx === n); d.setAttribute("aria-selected", idx === n ? "true" : "false"); });
    }
    function schedule() {
      clearTimeout(timer);
      if (reduceMotion || paused) return;
      timer = setTimeout(function () { paint((i + 1) % scenes.length); schedule(); }, DURATIONS[i]);
    }
    function goto(n) { paint(n); schedule(); }

    dots.forEach(function (d, idx) { d.addEventListener("click", function () { goto(idx); }); });
    $("#how-replay").addEventListener("click", function () { goto(0); });
    ["mouseenter", "touchstart"].forEach(function (ev) { root.addEventListener(ev, function () { paused = true; clearTimeout(timer); }, { passive: true }); });
    ["mouseleave", "touchend"].forEach(function (ev) { root.addEventListener(ev, function () { paused = false; schedule(); }, { passive: true }); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { paused = false; schedule(); } else { paused = true; clearTimeout(timer); } });
      }, { threshold: 0.25 }).observe(root);
    }
    paint(0);
    if (!reduceMotion) schedule();
  })();

  /* ---------------- FAQ accordion ---------------- */
  $$(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item"), panel = $(".faq-a", item);
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
    });
  });

  /* ---------------- Reviews carousel ---------------- */
  (function reviews() {
    var track = $("#reviews-track");
    if (!track) return;
    function step() { var card = $(".review", track); return card ? card.getBoundingClientRect().width + 16 : 300; }
    $("#rev-next").addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }); });
    $("#rev-prev").addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }); });
  })();

  /* ---------------- Email capture ---------------- */
  (function emailCapture() {
    var form = $("#email-form");
    if (!form) return;
    var input = $("#email-input"), ok = $("#email-success"), KEY = "yantara_email";
    if (localStorage.getItem(KEY)) { form.hidden = true; ok.hidden = false; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (input.value || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { input.focus(); input.reportValidity && input.reportValidity(); return; }
      try { localStorage.setItem(KEY, v); } catch (err) {}
      form.hidden = true; ok.hidden = false;
    });
  })();

  /* ---------------- Sticky mobile bar (after hero) ---------------- */
  (function stickyBar() {
    var bar = $("#sticky-bar"), hero = $("#top");
    if (!bar || !hero || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var show = !en.isIntersecting;
        bar.classList.toggle("show", show);
        bar.setAttribute("aria-hidden", show ? "false" : "true");
      });
    }, { threshold: 0, rootMargin: "-120px 0px 0px 0px" }).observe(hero);
  })();
})();
