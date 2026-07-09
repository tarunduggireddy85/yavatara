/* =========================================================
   Yantara — shared store logic (cart, drawer, product data)
   Loaded on every page. Exposes window.Yantara.
   No backend; cart persists in localStorage.
   ========================================================= */
(function () {
  "use strict";

  var FREE_SHIP = 599;
  var SHIP_FEE = 49;                 // flat shipping below the free threshold (demo)
  var CART_KEY = "yantara_cart";

  // Single source of truth for all products (prices also printed in the HTML — keep in sync).
  var PRODUCTS = {
    patch: {
      id: "patch", name: "Menstrual Heat Patch", price: 449, icon: "ic-patch", gel: false,
      unit: "10 single-use patches per box", rating: 4.8, ratingCount: 512,
      benefit: "Wearable warmth for up to 12 hours.",
      tagline: "An ultra-slim heat patch that sticks to your underwear and warms for up to 12 hours — drug-free and invisible under clothes.",
      desc: [
        "Yantara's heat patch gives you a steady, soothing warmth you can wear anywhere — at your desk, in an exam hall, on a long journey. Peel it, stick it to your underwear or over clothing, and go.",
        "Ultra-slim and discreet, it stays put and warms for up to 12 hours. Drug-free and single-use, with nothing to reheat and nothing to carry."
      ],
      features: [
        { i: "ic-warmth", t: "Instant warmth", d: "Warms up within minutes of sticking it on." },
        { i: "ic-comfort", t: "Soothing comfort", d: "A steady, gentle heat through the day." },
        { i: "ic-flex", t: "Flexible & convenient", d: "Bends with your body and moves how you move." },
        { i: "ic-discreet", t: "Discreet & lightweight", d: "Ultra-slim and invisible under clothes." }
      ],
      specs: [
        ["Warmth", "Up to 12 hours"], ["Box", "10 single-use patches"],
        ["Use", "Single-use, drug-free"], ["Placement", "On underwear or over clothing"]
      ],
      howto: "Peel off the film and press the patch onto your underwear or over clothing, as shown on the pack. Use one patch at a time.",
      avoid: "Please avoid use during pregnancy, or if you have diabetes, poor circulation, or damaged or broken skin — as listed on the pack.",
      crossSell: "kit"
    },
    kit: {
      id: "kit", name: "Comfort Kit", price: 699, mrp: 798, icon: "ic-patch", gel: false,
      unit: "Heat patch (10) + gel (50 g)", rating: 4.9, ratingCount: 318, badge: "Most popular · Save ₹99",
      benefit: "The patch + the gel, together.",
      tagline: "Everything for period week in one box — wearable warmth and a little skin care — for ₹99 less than buying them apart.",
      desc: [
        "Our most popular choice. The Comfort Kit pairs the Menstrual Heat Patch for up-to-12-hour warmth with the Hydrating Brightening Gel for a moment of skin care when you need it most.",
        "One box, both essentials, ₹99 saved."
      ],
      features: [
        { i: "ic-warmth", t: "Wearable warmth", d: "The heat patch, for up to 12 hours of comfort." },
        { i: "ic-comfort", t: "Skin-care moment", d: "The Ayurvedic gel for period-week skin." },
        { i: "ic-flex", t: "Best value", d: "₹99 less than buying the two separately." },
        { i: "ic-discreet", t: "Ready to gift", d: "A thoughtful little box for someone you love." }
      ],
      specs: [
        ["Includes", "Heat patch (10) + gel (50 g)"], ["You save", "₹99 vs buying apart"],
        ["Warmth", "Up to 12 hours"], ["Gel", "50 g, paraben- & sulphate-free"]
      ],
      howto: "Use the heat patch as directed on its pack. Smooth the gel over clean skin, morning and night or as you like.",
      crossSell: "gel"
    },
    gel: {
      id: "gel", name: "Hydrating Brightening Gel", price: 349, icon: "ic-gel", gel: true,
      unit: "50 g · paraben- & sulphate-free", rating: 4.7, ratingCount: 204,
      benefit: "Ayurvedic care for period-week skin.",
      tagline: "A light, fast-absorbing Ayurvedic gel with niacinamide, hyaluronic acid and alpha arbutin. Paraben- and sulphate-free.",
      desc: [
        "The self-care half of period week. A gentle, lightweight gel that sinks in fast and leaves skin feeling soft and cared for.",
        "Formulated with niacinamide, hyaluronic acid and alpha arbutin — paraben- and sulphate-free."
      ],
      features: [
        { i: "ic-comfort", t: "Light & hydrating", d: "Fast-absorbing, never greasy." },
        { i: "ic-warmth", t: "Ayurvedic formula", d: "A calm, considered blend." },
        { i: "ic-flex", t: "Everyday use", d: "Morning and night, or whenever you like." },
        { i: "ic-discreet", t: "Clean ingredients", d: "Paraben- and sulphate-free." }
      ],
      specs: [
        ["Size", "50 g"], ["Key actives", "Niacinamide, hyaluronic acid, alpha arbutin"],
        ["Free from", "Parabens & sulphates"], ["Use", "Morning & night"]
      ],
      howto: "Smooth a small amount over clean skin. Use morning and night, or as you like.",
      crossSell: "kit"
    }
  };

  /* ---------------- helpers ---------------- */
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var rupees = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- cart state ---------------- */
  var cart = loadCart();
  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || "{}"), clean = {};
      Object.keys(raw).forEach(function (id) {
        if (PRODUCTS[id] && raw[id] > 0) clean[id] = Math.min(99, raw[id] | 0);
      });
      return clean;
    } catch (e) { return {}; }
  }
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return Object.keys(cart).reduce(function (t, id) { return t + cart[id]; }, 0); }
  function subtotal() { return Object.keys(cart).reduce(function (t, id) { return t + PRODUCTS[id].price * cart[id]; }, 0); }
  function shipFee() { var s = subtotal(); return (s === 0 || s >= FREE_SHIP) ? 0 : SHIP_FEE; }
  function total() { return subtotal() + shipFee(); }

  function addToCart(id, qty) {
    if (!PRODUCTS[id]) return;
    cart[id] = Math.min(99, (cart[id] || 0) + (qty || 1));
    saveCart(); renderCart(); bumpCount();
  }
  function setQty(id, q) {
    if (q <= 0) delete cart[id]; else cart[id] = Math.min(99, q);
    saveCart(); renderCart();
  }
  function clearCart() { cart = {}; saveCart(); renderCart(); }

  /* ---------------- rendering (all guarded — pages may omit pieces) ---------------- */
  function thumbSvg(p) {
    return '<span class="cart-thumb"><svg class="' + (p.gel ? "gel" : "") + '" viewBox="' +
      (p.gel ? "0 0 130 210" : "0 0 260 150") + '" aria-hidden="true"><use href="#' + p.icon + '"/></svg></span>';
  }

  function renderCart() {
    var c = count();
    $$(".cart-count").forEach(function (el) { el.textContent = c; el.setAttribute("data-count", c); });

    var items = $("#cart-items");
    if (items) {
      var ids = Object.keys(cart), empty = ids.length === 0;
      var emptyEl = $("#cart-empty"), footEl = $("#cart-foot");
      if (emptyEl) emptyEl.hidden = !empty;
      if (footEl) footEl.hidden = empty;
      items.innerHTML = "";
      ids.forEach(function (id) {
        var p = PRODUCTS[id], q = cart[id], line = document.createElement("div");
        line.className = "cart-line";
        line.innerHTML = thumbSvg(p) +
          '<div><div class="cart-line-name">' + p.name + '</div>' +
          '<div class="cart-line-price">' + rupees(p.price) + ' each</div></div>' +
          '<div class="cart-line-right"><div class="qty" role="group" aria-label="Quantity of ' + p.name + '">' +
            '<button data-action="dec" data-id="' + id + '" aria-label="Decrease quantity">−</button>' +
            '<span aria-live="polite">' + q + '</span>' +
            '<button data-action="inc" data-id="' + id + '" aria-label="Increase quantity">+</button></div>' +
            '<button class="line-remove" data-action="remove" data-id="' + id + '">Remove</button></div>';
        items.appendChild(line);
      });
    }

    var sub = subtotal();
    var subEl = $("#cart-subtotal"); if (subEl) subEl.textContent = rupees(sub);
    var fill = $("#ship-fill"), msg = $("#ship-msg");
    if (fill) fill.style.width = Math.min(100, Math.round((sub / FREE_SHIP) * 100)) + "%";
    if (msg) {
      if (sub === 0) msg.textContent = "Spend " + rupees(FREE_SHIP) + " to unlock free shipping.";
      else if (sub >= FREE_SHIP) msg.textContent = "🎉 You've unlocked free shipping!";
      else msg.textContent = "You're " + rupees(FREE_SHIP - sub) + " away from free shipping.";
    }
    // let pages react (e.g. checkout summary)
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function bumpCount() {
    $$(".cart-count").forEach(function (el) {
      el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    });
  }

  /* ---------------- cart drawer ---------------- */
  var drawer = $("#cart-drawer"), overlay = $("#overlay"), lastFocus = null;
  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    if (overlay) { overlay.hidden = false; requestAnimationFrame(function () { overlay.classList.add("show"); }); }
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var cb = $("#cart-close"); if (cb) cb.focus();
  }
  function closeDrawer() {
    if (!drawer) return;
    if (overlay) { overlay.classList.remove("show"); setTimeout(function () { overlay.hidden = true; }, 300); }
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var cartToggle = $("#cart-toggle"); if (cartToggle) cartToggle.addEventListener("click", openDrawer);
  var cartClose = $("#cart-close");   if (cartClose) cartClose.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer && drawer.classList.contains("open")) closeDrawer(); });

  // delegated qty controls inside the drawer
  if (drawer) drawer.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]"); if (!btn) return;
    var id = btn.getAttribute("data-id"), a = btn.getAttribute("data-action");
    if (a === "inc") setQty(id, (cart[id] || 0) + 1);
    else if (a === "dec") setQty(id, (cart[id] || 0) - 1);
    else if (a === "remove") setQty(id, 0);
  });

  // delegated add-to-cart (works on any page); opens the drawer for feedback
  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.getAttribute("data-add"), 1); openDrawer(); }
  });

  // drawer "Checkout" → real on-site checkout page
  var checkoutBtn = $("#checkout-btn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", function () { window.location.href = "checkout.html"; });

  /* ---------------- generic niceties (all pages) ---------------- */
  // scroll reveal
  (function reveal() {
    var els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();
  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- expose API ---------------- */
  window.Yantara = {
    PRODUCTS: PRODUCTS, FREE_SHIP: FREE_SHIP, SHIP_FEE: SHIP_FEE,
    rupees: rupees, reduceMotion: reduceMotion,
    getCart: function () { var c = {}; Object.keys(cart).forEach(function (k) { c[k] = cart[k]; }); return c; },
    count: count, subtotal: subtotal, shipFee: shipFee, total: total,
    addToCart: addToCart, setQty: setQty, clearCart: clearCart,
    renderCart: renderCart, openDrawer: openDrawer, closeDrawer: closeDrawer
  };

  renderCart();
})();
