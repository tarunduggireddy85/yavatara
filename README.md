# Yantara — sample e-commerce store

A polished, front-end-only demo store for **Yantara** ("Women's Wellness"), built to show what the
real D2C site could look and feel like. It sells a **Menstrual Heat Patch**, a **Hydrating Brightening
Gel**, and a **Comfort Kit** bundle.

There is **no backend**. The cart, per-product pages, checkout and email sign-up all run in the browser —
a full on-site checkout collects shipping details, takes a (demo) payment choice, and shows an order
confirmation. Everything is designed mobile-first (period-day, phone-in-hand) and works by simply opening
`index.html`.

---

## 1. Run it locally

**The easy way:** double-click `index.html`. It opens in your browser and everything works
(cart, product pages, checkout, animations) straight from the file — no install, no build step.

**Optional local server** (only needed if a browser blocks something over `file://`):

```bash
# from inside this folder
python -m http.server 8000
# then open http://localhost:8000
```

or, if you have Node:

```bash
npx serve .
```

---

## 2. Deploy for free (Netlify Drop)

1. Go to **https://app.netlify.com/drop**
2. Drag this **entire folder** (the one containing `index.html`, `styles.css` and the `.js` files) onto the page.
3. Netlify uploads it and gives you a live URL in a few seconds. Done.
4. (Optional) Create a free Netlify account to keep the site, rename the URL, or connect a custom domain.

> Any static host works the same way — GitHub Pages, Cloudflare Pages, Vercel, or your own hosting.
> Just upload the folder as-is; there is nothing to compile.

---

## 3. What's inside

```
yantara/                 ← all files live at one level (no subfolders)
├── index.html           # home page (hero, shop, how-it-works, FAQ, …)
├── product.html         # product detail page — driven by ?id=patch|kit|gel
├── checkout.html        # full checkout: contact, shipping, payment, confirmation
├── styles.css           # design tokens + all styling, mobile-first
├── store.js             # shared: product data, cart, drawer (used by every page)
├── main.js              # home-page interactions (how-it-works demo, FAQ, reviews, …)
├── product.js           # renders the product detail page
├── checkout.js          # checkout summary, validation, confirmation
└── README.md            # this file
```

> Everything sits at the top level on purpose — so it drops straight onto GitHub (Pages serves
> `index.html` from the repo root) or Netlify with no folder juggling.

- **Product data** (names, prices, ids, descriptions, ratings) lives in one place: the `PRODUCTS`
  object near the top of `store.js`. The prices printed on the home page are also written in
  `index.html` — update both. The product pages and checkout read everything from `store.js`.
- **Product pages** share one template: `product.html?id=patch` (or `kit` / `gel`). The shop cards on
  the home page link straight to them.
- **Brand colours & fonts** are CSS custom properties in `:root` at the top of `styles.css`.
- **Images** are hand-drawn CSS/SVG illustrations (no stock photos). Each one is marked in the HTML
  with `<!-- TODO: replace with real product photo -->`.

---

## 4. ✅ Before-launch TODO checklist

Everything below is a **placeholder** and must be reviewed/replaced before this goes live. Each item is
also marked with a `TODO` comment in the code.

### Product photography
- [ ] Replace the SVG **patch** illustration with real product photos (hero, shop card, cart thumbnail).
- [ ] Replace the SVG **gel tube** illustration with real photos (shop card, gel spotlight, cart thumbnail).
- [ ] Replace the **Comfort Kit** illustration with a real "patch + gel" photo.

### Prices & offers  (`index.html` + `PRODUCTS` in `store.js`)
- [ ] Menstrual Heat Patch — confirm final MRP (currently **₹449**).
- [ ] Hydrating Brightening Gel — confirm final MRP (currently **₹349**).
- [ ] Comfort Kit — confirm price & saving (currently **₹699**, shown as save ₹99 vs ₹798).
- [ ] Free-shipping threshold (currently **₹599** — `FREE_SHIP` in `store.js` and the announcement bar). A flat `SHIP_FEE` of **₹49** applies below it at checkout.
- [ ] Announcement bar text ("Free shipping above ₹599 · COD available · Ships in 24 hrs").

### Social proof (samples — must be replaced)
- [ ] Hero rating **"4.8 · Loved by 500+ women"** — replace with the real figure.
- [ ] The **5 reviews** carousel — replace with real, permissioned customer reviews (block is marked
      `SAMPLE REVIEWS` in `index.html`). Names/cities/star counts are invented.
- [ ] Per-product star ratings on the shop cards (4.8 / 4.9 / 4.7 are placeholders).

### Contact & legal (footer)
- [ ] **Phone number** in the footer (currently `+91 00000 00000`).
- [ ] **FSSAI licence number** (currently `00000000000000`).
- [ ] Confirm the marketing line: "Marketed by Yantara, Barasat, West Bengal".
- [ ] Confirm the Instagram handle **@yantara.wellness** and link.
- [ ] Real **policy pages** — Privacy, Returns & Refunds, Shipping, Contact (all currently link to `#`).

### Payments & orders
- [ ] Wire up a real payment gateway / order API. `checkout.html` collects the address and a payment
      choice (COD / UPI / Card) and shows a confirmation, but **no payment is taken and no order is
      saved** — `checkout.js` (the `submit` handler) is where you'd POST the order and hand off to
      the gateway. The card/UPI fields are demo inputs only.

---

## 5. Copy & compliance guardrails (please keep)

The wording is deliberately careful and should stay that way:

- Comfort-and-warmth language **only** — the patch *warms*, *soothes*, *keeps you comfortable*. It does
  **not** "treat", "cure" or "relieve pain", and no medical conditions are named.
- Always **"up to 12 hours"**, never a flat "12 hours".
- Headlines describe the **situation**, not the reader's body.
- The comparison table compares against a hot water bag and doing nothing — **never against medicines**.
- The "who should avoid it" FAQ (pregnancy, diabetes, poor circulation, damaged skin) mirrors the pack —
  keep it in sync with the printed carton.

---

## 6. Good to know

- **Accessibility:** semantic HTML, alt text/labels on illustrations, visible keyboard focus, skip link,
  and colours checked for WCAG AA contrast. Tap targets are ≥44px.
- **Motion:** all animations (the warmth glow, the Peel→Stick→Wear demo, scroll reveals) are disabled
  automatically for visitors who set **"reduce motion"** in their OS.
- **Persistence:** the cart and the email sign-up are stored in the browser's `localStorage`, so they
  survive a refresh. Clearing site data resets them.
- **No tracking / no dependencies:** the only external request is Google Fonts (Fraunces + Nunito Sans).
