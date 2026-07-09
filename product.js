/* =========================================================
   Yantara — product detail page (reads ?id=patch|kit|gel)
   ========================================================= */
(function () {
  "use strict";
  var Y = window.Yantara;
  var $ = function (s) { return document.querySelector(s); };
  var rupees = Y.rupees;

  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  var id = param("id") || "patch";
  var p = Y.PRODUCTS[id];

  if (!p) {
    $("#pdp-notfound").hidden = false;
    document.title = "Product not found — Yantara";
    return;
  }

  document.title = p.name + " — Yantara";
  $("#bc-name").textContent = p.name;

  /* ---- gallery ---- */
  var art = $("#pdp-art");
  if (id === "kit") {
    // the bundle shows both the patch and the gel
    art.outerHTML =
      '<div class="kit-art pdp-kit-art" role="img" aria-label="' + p.name + ': heat patch plus hydrating gel">' +
        '<svg class="kit-patch" viewBox="0 0 260 150"><use href="#ic-patch"/></svg>' +
        '<svg class="kit-gel" viewBox="0 0 130 210"><use href="#ic-gel"/></svg>' +
      '</div>';
  } else {
    $("#pdp-use").setAttribute("href", "#" + p.icon);
    art.setAttribute("viewBox", p.gel ? "0 0 130 210" : "0 0 260 150");
    art.setAttribute("aria-label", p.name);
    if (p.gel) { art.classList.add("gel"); $("#pdp-glow").hidden = true; }
  }

  /* ---- headline block ---- */
  if (p.badge) { var b = $("#pdp-badge"); b.textContent = p.badge; b.hidden = false; }
  $("#pdp-name").textContent = p.name;

  function stars(r) {
    var full = Math.round(r), s = "";
    for (var i = 0; i < 5; i++) s += i < full ? "★" : '<span class="star-off">★</span>';
    return s;
  }
  $("#pdp-rating").innerHTML =
    '<span class="stars" aria-hidden="true">' + stars(p.rating) + '</span>' +
    '<strong>' + p.rating.toFixed(1) + '</strong>' +
    '<span class="rating-count">· ' + p.ratingCount + ' reviews</span>';
  $("#pdp-rating").setAttribute("aria-label", "Rated " + p.rating + " out of 5 from " + p.ratingCount + " reviews");

  $("#pdp-tagline").textContent = p.tagline;
  $("#pdp-price").textContent = rupees(p.price);
  if (p.mrp && p.mrp > p.price) {
    var mrpEl = $("#pdp-mrp"); mrpEl.textContent = rupees(p.mrp); mrpEl.hidden = false;
    var saveEl = $("#pdp-save"); saveEl.textContent = "Save " + rupees(p.mrp - p.price); saveEl.hidden = false;
  }
  $("#pdp-unit").textContent = p.unit;

  /* ---- quantity + buy ---- */
  var qty = 1, qVal = $("#q-val");
  function setQ(n) { qty = Math.max(1, Math.min(99, n)); qVal.textContent = qty; }
  $("#q-dec").addEventListener("click", function () { setQ(qty - 1); });
  $("#q-inc").addEventListener("click", function () { setQ(qty + 1); });
  $("#pdp-add").addEventListener("click", function () { Y.addToCart(id, qty); Y.openDrawer(); });
  $("#pdp-buy").addEventListener("click", function () { Y.addToCart(id, qty); window.location.href = "checkout.html"; });

  $("#pdp").hidden = false;

  /* ---- details ---- */
  $("#pdp-desc").innerHTML = p.desc.map(function (t) { return "<p>" + t + "</p>"; }).join("");

  $("#pdp-features").innerHTML = p.features.map(function (f) {
    return '<div class="pdp-feature"><span class="benefit-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#' + f.i + '"/></svg></span>' +
      '<div><h3>' + f.t + '</h3><p>' + f.d + '</p></div></div>';
  }).join("");

  $("#pdp-howto-text").textContent = p.howto;

  var advisory = p.avoid || (id === "kit" ? Y.PRODUCTS.patch.avoid : "");
  if (advisory) { $("#pdp-advisory-text").textContent = advisory; $("#pdp-advisory").hidden = false; }

  $("#pdp-specs").innerHTML = p.specs.map(function (row) {
    return "<tr><th scope=\"row\">" + row[0] + "</th><td>" + row[1] + "</td></tr>";
  }).join("");
  $("#pdp-details").hidden = false;

  /* ---- related (cross-sell) ---- */
  var rel = Y.PRODUCTS[p.crossSell];
  if (rel) {
    var vb = rel.gel ? "0 0 130 210" : "0 0 260 150";
    $("#related-card").innerHTML =
      '<a class="related-media" href="product.html?id=' + rel.id + '" aria-label="View ' + rel.name + '">' +
        '<svg class="' + (rel.gel ? "gel" : "") + '" viewBox="' + vb + '" aria-hidden="true"><use href="#' + rel.icon + '"/></svg>' +
      '</a>' +
      '<div class="related-body">' +
        (rel.badge ? '<span class="related-badge">' + rel.badge + '</span>' : '') +
        '<h3><a href="product.html?id=' + rel.id + '">' + rel.name + '</a></h3>' +
        '<p>' + rel.benefit + '</p>' +
        '<div class="related-foot"><span class="price">' + rupees(rel.price) + '</span>' +
        '<button class="btn btn-primary" data-add="' + rel.id + '">Add to cart</button></div>' +
      '</div>';
    $("#pdp-related").hidden = false;
  }
})();
