/* =========================================================
   Yantara — checkout (summary, validation, confirmation)
   Demo only: no server, no real payment.
   ========================================================= */
(function () {
  "use strict";
  var Y = window.Yantara;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var rupees = Y.rupees;
  var placed = false;

  var form = $("#co-form"), empty = $("#co-empty"), confirm = $("#co-confirm");

  /* ---------------- order summary ---------------- */
  function lineHTML(p, q, cls) {
    return '<div class="' + cls + '">' +
      '<span class="cart-thumb"><svg class="' + (p.gel ? "gel" : "") + '" viewBox="' + (p.gel ? "0 0 130 210" : "0 0 260 150") + '" aria-hidden="true"><use href="#' + p.icon + '"/></svg><span class="co-qty-badge">' + q + '</span></span>' +
      '<div class="co-item-body"><div class="co-item-name">' + p.name + '</div><div class="co-item-unit">' + p.unit + '</div></div>' +
      '<div class="co-item-price">' + rupees(p.price * q) + '</div></div>';
  }

  function renderSummary() {
    if (placed) return;
    var cart = Y.getCart(), ids = Object.keys(cart);
    if (ids.length === 0) {
      form.hidden = true; confirm.hidden = true; empty.hidden = false;
      return;
    }
    empty.hidden = true; confirm.hidden = true; form.hidden = false;

    $("#co-items").innerHTML = ids.map(function (id) { return lineHTML(Y.PRODUCTS[id], cart[id], "co-item"); }).join("");
    var sub = Y.subtotal(), ship = Y.shipFee(), total = Y.total();
    $("#co-subtotal").textContent = rupees(sub);
    $("#co-ship").textContent = ship === 0 ? "FREE" : rupees(ship);
    $("#co-total").textContent = rupees(total);
    $("#co-place-total").textContent = rupees(total);
  }
  document.addEventListener("cart:change", renderSummary);
  renderSummary();

  $("#co-edit").addEventListener("click", function (e) { e.preventDefault(); Y.openDrawer(); });

  /* ---------------- payment method toggle ---------------- */
  var payUpi = $("#pay-upi"), payCard = $("#pay-card");
  $$('input[name="pay"]').forEach(function (r) {
    r.addEventListener("change", function () {
      var v = $('input[name="pay"]:checked').value;
      payUpi.hidden = v !== "upi";
      payCard.hidden = v !== "card";
    });
  });

  /* ---------------- input formatting ---------------- */
  function digitsOnly(el, max) {
    el.addEventListener("input", function () {
      var v = el.value.replace(/\D/g, "");
      if (max) v = v.slice(0, max);
      el.value = v;
    });
  }
  digitsOnly($("#co-phone"), 10);
  digitsOnly($("#co-pin"), 6);
  digitsOnly($("#co-cvv"), 3);
  $("#co-card").addEventListener("input", function () {
    var v = this.value.replace(/\D/g, "").slice(0, 16);
    this.value = v.replace(/(.{4})/g, "$1 ").trim();
  });
  $("#co-exp").addEventListener("input", function () {
    var v = this.value.replace(/\D/g, "").slice(0, 4);
    this.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
  });

  /* ---------------- validation ---------------- */
  function setErr(id, msg) {
    var field = $("#" + id).closest(".field");
    var span = document.querySelector('.field-error[data-for="' + id + '"]');
    if (field) field.classList.toggle("invalid", !!msg);
    if (span) span.textContent = msg || "";
    return !msg;
  }
  function val(id) { return ($("#" + id).value || "").trim(); }

  function validate() {
    var ok = true, first = null;
    function check(id, cond, msg) {
      var good = setErr(id, cond ? "" : msg);
      if (!good && !first) first = $("#" + id);
      ok = ok && good;
    }
    check("co-email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("co-email")), "Please enter a valid email.");
    check("co-phone", /^[6-9]\d{9}$/.test(val("co-phone")), "Enter a valid 10-digit mobile number.");
    check("co-name", val("co-name").length >= 2, "Please enter your name.");
    check("co-address", val("co-address").length >= 4, "Please enter your address.");
    check("co-city", val("co-city").length >= 2, "Please enter your city.");
    check("co-state", val("co-state").length >= 2, "Please enter your state.");
    check("co-pin", /^\d{6}$/.test(val("co-pin")), "Enter a valid 6-digit PIN code.");

    var pay = $('input[name="pay"]:checked').value;
    if (pay === "upi") {
      check("co-upi", /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(val("co-upi")), "Enter a valid UPI ID (e.g. name@bank).");
    } else if (pay === "card") {
      check("co-card", val("co-card").replace(/\s/g, "").length === 16, "Enter a valid 16-digit card number.");
      check("co-exp", /^(0[1-9]|1[0-2])\/\d{2}$/.test(val("co-exp")), "Use MM/YY.");
      check("co-cvv", /^\d{3}$/.test(val("co-cvv")), "3-digit CVV.");
    }
    if (first) first.focus();
    return ok;
  }

  /* ---------------- place order ---------------- */
  function orderNumber() { return "YT-" + Date.now().toString(36).toUpperCase().slice(-6); }
  function etaText() {
    var fmt = function (d) { return d.getDate() + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]; };
    var a = new Date(), b = new Date();
    a.setDate(a.getDate() + 3); b.setDate(b.getDate() + 5);
    return fmt(a) + " – " + fmt(b);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var cart = Y.getCart(), ids = Object.keys(cart);
    if (ids.length === 0) { renderSummary(); return; }

    // capture before clearing the cart
    var total = Y.total();
    $("#cf-items").innerHTML = ids.map(function (id) { return lineHTML(Y.PRODUCTS[id], cart[id], "cf-item"); }).join("");
    $("#cf-name").textContent = val("co-name").split(" ")[0] || "friend";
    $("#cf-email").textContent = val("co-email");
    $("#cf-order").textContent = orderNumber();
    $("#cf-eta").textContent = etaText();
    $("#cf-total").textContent = rupees(total);

    placed = true;
    Y.clearCart();               // empties cart (guard keeps confirmation visible)
    form.hidden = true; empty.hidden = true; confirm.hidden = false;
    window.scrollTo({ top: 0, behavior: Y.reduceMotion ? "auto" : "smooth" });
  });
})();
