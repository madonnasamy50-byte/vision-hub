/* Vision Hub storefront — bilingual (English default / Arabic). No framework, no build step. */
(() => {
  "use strict";

  const S = window.STORE;
  const P = window.PRODUCTS;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  // web stock (stock.js): 0 pieces = sold out; a colour missing from the file has no limit except 10 per order
  const STOCK = window.STOCK || {};
  let RESERVED = new Set();   // colours whose remaining pieces are all out with other customers
  const applyStock = () => P.forEach(p => {
    if (p.variants.every(v => `${p.id}|${v.code}` in STOCK)) p.soldOut = false;   // counted colour by colour
    p.variants.forEach(v => { const n = STOCK[`${p.id}|${v.code}`]; if (n !== undefined) v.soldOut = n <= 0; });
  });
  applyStock();
  // the last piece of a colour is for buying only, so it never leaves the shop on a try-on
  const lastPiece = (id, code) => STOCK[`${id}|${code}`] === 1;
  const maxQty = (id, code) => Math.min(10, Math.max(0, STOCK[`${id}|${code}`] ?? 10));
  // best sellers: "best" is the position in the section (1, 2, 3...)
  const bestSellers = () => P.filter(p => p.best && !allOut(p)).sort((a, b) => a.best - b.best);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("vh_" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vh_" + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };

  /* ---------------- language ---------------- */
  let lang = new URLSearchParams(location.search).get("lang") || store.get("lang", S.defaultLang || "en");
  if (lang !== "ar") lang = "en";
  const AR = () => lang === "ar";
  const L = (en, ar) => AR() ? ar : en;
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = AR() ? "rtl" : "ltr";
    $$("[data-en]").forEach(el => { el.textContent = el.dataset[lang]; });
    $$("[data-en-ph]").forEach(el => { el.placeholder = el.dataset[lang + "Ph"]; });
    $$("[data-en-label]").forEach(el => { el.setAttribute("aria-label", el.dataset[lang + "Label"]); });
    $("#langBtn").textContent = AR() ? "EN" : "عربي";
    $("#langBtn").setAttribute("aria-label", AR() ? "Switch to English" : "التحويل للعربي");
    document.title = L("Vision Hub | Eyeglasses & Sunglasses", "Vision Hub | نظارات طبية وشمسية");
    renderChrome();
  }

  /* ---------------- helpers ---------------- */
  const money = n => AR() ? Number(n).toLocaleString("en-US") + " ج.م" : "EGP " + Number(n).toLocaleString("en-US");
  const pct = p => Math.round((1 - p.price / p.was) * 100);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const variant = (p, code) => p.variants.find(v => v.code === code) || p.variants[0];
  // sold out: "soldOut": true on a model (all colours) or on one colour inside variants
  const isOut = (p, v) => !!(p.soldOut || (v || p.variants[0]).soldOut);
  const allOut = p => !!(p.soldOut || p.variants.every(v => v.soldOut));
  const outBadge = `<span class="soldout"><b>${L("Sold out", "نفذت الكمية")}</b></span>`;

  const SHAPES = {
    square: ["Square", "مربعة"], round: ["Round", "دائرية"], cat: ["Cat-Eye", "كات آي"], aviator: ["Aviator", "أفييتور"],
    rect: ["Rectangular", "مستطيلة"], hex: ["Hexagonal", "سداسية"], metal: ["Metal Full-Frame", "معدن فول فريم"],
    rimless: ["Rimless", "فريمليس"], classic: ["Classic", "كلاسيك"]
  };
  const shapeName = k => L(...SHAPES[k]);
  const title = p => AR() ? `${p.type === "sun" ? "نظارة شمس" : "نظارة طبية"} ${SHAPES[p.shape][1]}`
    : `${SHAPES[p.shape][0]} ${p.type === "sun" ? "Sunglasses" : "Optical Frame"}`;
  const forWho = p => p.gender === "w" ? L("Women", "حريمي") : p.gender === "m" ? L("Men", "رجالي") : L("Men & Women", "رجالي وحريمي");

  /* Arabic colour name → English */
  const EN_COL = {
    "أسود": "Black", "رمادي": "Grey", "رمادي غامق": "Dark Grey", "رمادي معدني": "Gunmetal Grey", "كحلي": "Navy",
    "أزرق": "Blue", "سماوي": "Sky Blue", "بني": "Brown", "بني غامق": "Dark Brown", "هافانا": "Havana",
    "بني هافانا": "Tortoise Brown", "عسلي": "Honey", "نبيتي": "Burgundy", "عنابي": "Burgundy", "أحمر": "Red",
    "وردي": "Pink", "بنفسجي": "Purple", "ليلكي": "Lilac", "أخضر": "Green", "أخضر غامق": "Dark Green",
    "أصفر": "Yellow", "فضي": "Silver", "ذهبي": "Gold", "نحاسي": "Copper", "شفاف": "Crystal Clear"
  };
  function enWord(w) {
    w = w.trim();
    if (w.endsWith(" شفاف") && w !== "شفاف") return "Transparent " + enWord(w.replace(/ شفاف$/, ""));
    if (w.endsWith(" مخطط")) return "Striped " + enWord(w.replace(/ مخطط$/, ""));
    if (w.endsWith(" منقوش")) return enWord(w.replace(/ منقوش$/, "")) + " Pattern";
    if (w === "شفاف") return "Clear";
    return EN_COL[w] || w;
  }
  const LENS_EN = { "رمادي": "Grey", "متدرجة": "Gradient", "خضراء": "Green", "بني": "Brown", "زرقاء": "Blue" };
  function enColour(ar) {
    if (ar.includes("، عدسة ")) { const [f, l] = ar.split("، عدسة "); return `${enColour(f)}, ${LENS_EN[l.trim()] || l} Lens`; }
    if (EN_COL[ar]) return EN_COL[ar];
    if (ar.includes("متدرج إلى")) { const [a, b] = ar.split("متدرج إلى"); return `${enWord(a)} to ${enWord(b)} Gradient`; }
    const parts = ar.split(/ و(?=\S)/);
    if (parts.length > 1) return parts.map(enWord).join(" & ");
    return enWord(ar);
  }
  const colName = v => AR() ? v.color : enColour(v.color);

  /* image sizes: WordPress keeps resized copies; try the light one first, fall back to the original */
  function sizes(url, wanted) {
    if (!url.includes("visionhubeg.com")) return [url]; // our own uploaded photos: use as-is
    const m = url.match(/^(.*?)(-scaled)?\.(png|jpe?g|webp)$/i);
    if (!m) return [url];
    return [...wanted.map(w => `${m[1]}-${w}x${w}.${m[3]}`), url];
  }
  const SIZES = { card: [1024], big: [1024], small: [300, 1024] };
  function imgTag(url, alt, cls = "", kind = "card", eager = false) {
    const list = sizes(url, SIZES[kind]);
    return `<img class="${cls}" src="${list[0]}" data-fb='${JSON.stringify(list.slice(1))}' alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.dataset.fb) return;
    const fb = JSON.parse(img.dataset.fb);
    if (!fb.length) { img.classList.add("img-missing"); return; }
    img.dataset.fb = JSON.stringify(fb.slice(1));
    img.src = fb[0];
  }, true);
  function setImg(img, url, kind = "card") {
    const list = sizes(url, SIZES[kind]);
    img.classList.remove("img-missing");
    img.dataset.fb = JSON.stringify(list.slice(1));
    img.src = list[0];
  }

  /* colour name → swatch paint */
  const HEX = {
    "أسود": "#141414", "رمادي": "#8a8d91", "رمادي غامق": "#4a4c50", "رمادي معدني": "#6c6f73", "كحلي": "#1d2845",
    "أزرق": "#2d5fa3", "سماوي": "#8cc8e8", "بني": "#7b4b2a", "بني غامق": "#4a2c1a", "هافانا": "#7a4521",
    "بني هافانا": "#7a4521", "عسلي": "#c08a3e", "نبيتي": "#6b1830", "عنابي": "#6b1830", "أحمر": "#b3242c",
    "وردي": "#e9a9ba", "بنفسجي": "#6a3f8f", "ليلكي": "#c7b2e0", "أخضر": "#3f7a5a", "أخضر غامق": "#24493a",
    "أصفر": "#e0b93c", "فضي": "#c9cbcf", "ذهبي": "#c9a45c", "نحاسي": "#b26a3c", "شفاف": "#eef1f3"
  };
  const TORT = "radial-gradient(circle at 30% 30%,#c58a45 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#2a160a 0 22%,transparent 23%),radial-gradient(circle at 40% 80%,#a8682c 0 14%,transparent 15%),#5a3216";
  function paintOne(word) {
    word = word.trim();
    let clear = false;
    if (word.endsWith(" شفاف") && word !== "شفاف") { clear = true; word = word.replace(/ شفاف$/, ""); }
    const striped = word.endsWith(" مخطط"); if (striped) word = word.replace(/ مخطط$/, "");
    if (word.endsWith(" منقوش")) word = word.replace(/ منقوش$/, "");
    if (word === "هافانا" || word === "بني هافانا") return { bg: TORT };
    const c = HEX[word] || "#999";
    if (striped) return { bg: `repeating-linear-gradient(135deg,${c} 0 3px,#d9d9d9 3px 6px)` };
    return { bg: c, clear: clear || word === "شفاف" };
  }
  function swatchStyle(colour) {
    colour = colour.split("، عدسة ")[0]; // lens note is text only, the swatch shows the frame
    let parts, mode = "split";
    if (colour.includes("متدرج إلى")) { parts = colour.split("متدرج إلى"); mode = "fade"; }
    else parts = colour.split(/ و(?=\S)/);
    const p = parts.map(paintOne);
    if (p.length === 1) return `background:${p[0].bg}`;
    const a = p[0].bg.startsWith("#") ? p[0].bg : "#5a3216", b = p[1].bg.startsWith("#") ? p[1].bg : "#5a3216";
    if (p[0].bg === TORT || p[1].bg === TORT) return `background:linear-gradient(180deg,${a} 50%,transparent 50%),${TORT}`;
    return mode === "fade" ? `background:linear-gradient(180deg,${a},${b})` : `background:linear-gradient(135deg,${a} 50%,${b} 50%)`;
  }
  const swatches = (p, active, size = "sm") => `
    <div class="swatches swatches--${size}" role="radiogroup" aria-label="${L("Colours", "الألوان")}">
      ${p.variants.map(v => `<button class="sw${isOut(p, v) ? " sw--out" : ""}" role="radio" aria-checked="${v.code === active}" aria-label="${esc(colName(v))}${isOut(p, v) ? " · " + L("Sold out", "نفذت الكمية") : ""}" title="${esc(colName(v))} · ${esc(v.code)}${isOut(p, v) ? " · " + L("Sold out", "نفذت الكمية") : ""}" data-code="${esc(v.code)}"><i style="${swatchStyle(v.color)}"></i></button>`).join("")}
    </div>`;

  /* ---------------- state ---------------- */
  // a bag or try-on list saved on an earlier visit is brought in line with today's stock
  const inStock = i => byId[i.id] && !isOut(byId[i.id], variant(byId[i.id], i.code));
  const fitCart = list => list.filter(inStock).map(i => ({ ...i, qty: Math.min(i.qty, maxQty(i.id, i.code)) }));
  const fitTray = list => list.filter(i => inStock(i) && !lastPiece(i.id, i.code));
  let cart = fitCart(store.get("cart", []));
  let tray = fitTray(store.get("tray", []));
  const saveCart = () => { store.set("cart", cart); renderCartBits(); };
  const saveTray = () => { store.set("tray", tray); renderTrayBits(); };

  /* ---------------- pixel ---------------- */
  if (S.metaPixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", S.metaPixelId); fbq("track", "PageView");
  }
  if (S.clarityId) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, "clarity", "script", S.clarityId);
  }
  // Clarity only: page and form steps, so recordings can be filtered by how far a visitor got
  const step = ev => { try { window.clarity && clarity("event", ev); } catch { } };
  const PAGE_NAMES = { shop: "Shop", offers: "Offers", p: "Product", checkout: "Checkout", "try-home": "Home Try-On", about: "About", done: "Thank you" };
  const FORM_NAMES = { orderForm: "Checkout", tryForm: "Home Try-On" };
  let lastPage = null, startedForm = null;
  const trackPage = part => {
    const name = part ? PAGE_NAMES[part] || "Not found" : "Home";
    if (location.hash === lastPage) return;
    lastPage = location.hash; startedForm = null;
    step("Page - " + name);
    try { window.clarity && clarity("set", "language", lang); } catch { }
  };
  const track = (ev, data) => {
    try { window.fbq && fbq("track", ev, { currency: "EGP", ...data }); } catch { }
    try { window.clarity && clarity("event", ev); } catch { }   // same events show up as filters in Clarity
  };

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(html) {
    const t = $("#toast"); t.innerHTML = html; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------------- cart ---------------- */
  const stockToast = max => toast(L(`Only ${max} available in this colour`, `المتاح من اللون ده ${max} بس`));
  function addToCart(id, code, qty = 1, open = false) {
    const p = byId[id]; const v = variant(p, code);
    if (isOut(p, v)) { toast(L("Sorry, this one is sold out", "للأسف النظارة دي نفذت")); return; }
    const line = cart.find(i => i.id === id && i.code === v.code);
    const max = maxQty(id, v.code), had = line ? line.qty : 0;
    if (had >= max) { stockToast(max); if (open) openCart(); return; }
    qty = Math.min(qty, max - had);
    line ? line.qty += qty : cart.push({ id, code: v.code, qty });
    saveCart();
    track("AddToCart", { value: p.price * qty, content_ids: [id + "-" + v.code], content_type: "product" });
    $("#cartBtn").classList.remove("bump"); void $("#cartBtn").offsetWidth; $("#cartBtn").classList.add("bump");
    if (open) openCart();
    else toast(`<span>${L("Added to bag", "اتضافت للسلة")}: ${esc(p.model)} · ${esc(colName(v))}</span><button class="toast__act" data-open-cart>${L("View bag", "عرض السلة")}</button>`);
  }
  const cartTotal = items => items.reduce((s, i) => s + byId[i.id].price * i.qty, 0);
  const cartWas = items => items.reduce((s, i) => s + byId[i.id].was * i.qty, 0);
  const cartQty = () => cart.reduce((s, i) => s + i.qty, 0);

  function renderCartBits() {
    const n = cartQty(), b = $("#cartCount");
    b.textContent = n; b.hidden = !n;
    const body = $("#cartBody"), foot = $("#cartFoot");
    $("#cartTitle").textContent = L("Your bag", "عربة التسوق");
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><p>${L("Your bag is empty.", "السلة فاضية.")}</p><a class="btn btn--ghost" href="#/shop" data-close>${L("Shop eyewear", "تصفّح النظارات")}</a></div>`;
      foot.innerHTML = ""; return;
    }
    body.innerHTML = cart.map((i, idx) => {
      const p = byId[i.id], v = variant(p, i.code);
      return `<div class="line">
        <a class="line__img" href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" data-close>${imgTag(v.img[0], p.model, "", "small")}</a>
        <div class="line__info">
          <a href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" data-close class="line__name">${esc(title(p))}</a>
          <span class="line__meta">${esc(p.model)} · ${esc(colName(v))}</span>
          <div class="line__row">
            <div class="qty" data-idx="${idx}"><button data-q="-1" aria-label="${L("Decrease", "أقل")}">−</button><span>${i.qty}</span><button data-q="1" aria-label="${L("Increase", "أكتر")}">+</button></div>
            <span class="line__price">${money(p.price * i.qty)}</span>
          </div>
        </div>
        <button class="line__rm" data-rm="${idx}" aria-label="${L("Remove", "حذف")}">×</button>
      </div>`;
    }).join("");
    const save = cartWas(cart) - cartTotal(cart);
    foot.innerHTML = `
      <div class="sum-row"><span>${L("Total", "الإجمالي")}</span><strong>${money(cartTotal(cart))}</strong></div>
      ${save > 0 ? `<div class="sum-save">${L("You save", "وفّرت")} ${money(save)}</div>` : ""}
      <a class="btn btn--gold btn--block" href="#/checkout" data-close>${L("Checkout", "إتمام الطلب")}</a>
      <p class="drawer__note">${L("Cash on delivery · Shipping across Egypt", "الدفع عند الاستلام · الشحن لكل المحافظات")}</p>`;
  }
  function openCart() {
    $("#cartDrawer").classList.add("open"); $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false; document.body.classList.add("lock");
  }
  function closeAll() {
    $("#cartDrawer").classList.remove("open"); $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#overlay").hidden = true; document.body.classList.remove("lock");
    $("#mobileNav").hidden = true;
  }

  /* ---------------- try at home tray ---------------- */
  const MAX = S.tryHome.maxFrames;
  const inTray = (id, code) => tray.some(t => t.id === id && t.code === code);
  function toggleTray(id, code) {
    const p = byId[id], v = variant(p, code);
    if (inTray(id, v.code)) { tray = tray.filter(t => !(t.id === id && t.code === v.code)); saveTray(); return false; }
    if (isOut(p, v)) { toast(L("Sorry, this one is sold out", "للأسف النظارة دي نفذت")); return null; }
    if (lastPiece(id, v.code)) { toast(L("This is the last piece, so it's available to buy only", "دي آخر قطعة، فمتاحة للشراء بس")); return null; }
    if (tray.length >= MAX) { toast(L(`You can pick up to ${MAX} frames for Home Try-On. Remove one first.`, `تقدر تختار ${MAX} نظارات بس للتجربة المنزلية. شيل واحدة الأول.`)); return null; }
    tray.push({ id, code: v.code }); saveTray();
    track("AddToWishlist", { content_ids: [id + "-" + v.code] });
    return true;
  }
  function renderTrayBits() {
    const b = $("#tryCount"); b.textContent = tray.length; b.hidden = !tray.length;
    const el = $("#tryTray");
    const route = location.hash.split("?")[0];
    if (!tray.length || route === "#/try-home" || route === "#/checkout" || route === "#/done") { el.hidden = true; document.body.classList.remove("has-tray"); }
    else {
      const slots = Array.from({ length: MAX }, (_, k) => {
        const t = tray[k]; if (!t) return `<span class="slot"></span>`;
        const p = byId[t.id], v = variant(p, t.code);
        return `<span class="slot slot--full">${imgTag(v.img[0], p.model, "", "small")}</span>`;
      }).join("");
      el.innerHTML = `<div class="try-tray__in">
        <div class="try-tray__txt"><strong>${L("Home Try-On", "التجربة المنزلية")}</strong><span>${L(`${tray.length} of ${MAX} frames`, `${tray.length} من ${MAX} نظارات`)}</span></div>
        <div class="try-tray__slots">${slots}</div>
        <a class="btn btn--gold btn--sm" href="#/try-home">${L("Book try-on", "احجز التجربة")}</a></div>`;
      el.hidden = false; document.body.classList.add("has-tray");
    }
    $$("[data-id][data-code]").forEach(el => {
      const held = RESERVED.has(`${el.dataset.id}|${el.dataset.code}`);
      $$(".soldout b, .btn--out", el).forEach(x => x.textContent = held ? L("Reserved for now", "محجوزة حاليًا") : L("Sold out", "نفذت الكمية"));
      // low-stock line: real count from the live stock, shown for the last 1 or 2 pieces only
      const n = STOCK[`${el.dataset.id}|${el.dataset.code}`], low = n === 1 || n === 2;
      $$("[data-low]", el).forEach(x => { x.hidden = !low; x.textContent = low ? L(`Only ${n} left in stock`, `فاضل ${n} بس في الستوك`) : ""; });
    });
    $$("[data-try]").forEach(btn => {
      const card = btn.closest("[data-id]");
      const on = inTray(card.dataset.id, card.dataset.code);
      const last = lastPiece(card.dataset.id, card.dataset.code);
      btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on); btn.disabled = last;
      if (btn.dataset.label !== undefined) btn.querySelector("span").textContent = last ? L("Last piece · Buy only", "آخر قطعة · للشراء بس") : on ? L("In your try-on list ✓", "في قائمة التجربة ✓") : L("Try it at home", "جرّبها في البيت");
    });
  }

  /* ---------------- product card ---------------- */
  function card(p, eager = false) {
    const v = p.variants.find(x => !x.soldOut) || p.variants[0];
    return `<article class="card${isOut(p, v) ? " is-out" : ""}" data-id="${p.id}" data-code="${esc(v.code)}">
      <a class="card__media" href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" aria-label="${esc(title(p) + " " + p.model)}">
        ${imgTag(v.img[0], `${title(p)} ${p.model} ${colName(v)}`, "card__img", "card", eager)}
        ${v.img[1] ? imgTag(v.img[1], "", "card__img2") : ""}
        <span class="tag" dir="ltr">-${pct(p)}%</span>
        ${p.best ? `<span class="tag tag--dark">${L("Best seller", "الأكثر مبيعًا")}</span>` : ""}
        ${outBadge}<span class="low" data-low hidden></span>
      </a>
      ${swatches(p, v.code)}
      <div class="card__info">
        <a href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" class="card__title">${esc(title(p))}</a>
        <div class="card__model"><span>${esc(p.model)}</span> · <span class="card__colour">${esc(colName(v))}</span>${p.variants.length > 1 ? ` <em>· ${p.variants.length} ${L("colours", "ألوان")}</em>` : ""}</div>
        <div class="price"><strong>${money(p.price)}</strong><s>${money(p.was)}</s></div>
      </div>
      <button class="card__add" data-add>${L("Add to bag", "أضف للسلة")}</button>
      <button class="card__add card__try" data-try data-label aria-pressed="false"><span>${L("Try it at home", "جرّبها في البيت")}</span></button>
    </article>`;
  }
  const grid = (list, eagerN = 0) => `<div class="grid">${list.map((p, i) => card(p, i < eagerN)).join("")}</div>`;

  function selectCardVariant(cardEl, code) {
    const p = byId[cardEl.dataset.id], v = variant(p, code);
    cardEl.dataset.code = v.code;
    cardEl.classList.toggle("is-out", isOut(p, v));
    setImg($(".card__img", cardEl), v.img[0]);
    const i2 = $(".card__img2", cardEl);
    if (i2) v.img[1] ? (setImg(i2, v.img[1]), i2.hidden = false) : (i2.hidden = true);
    $(".card__img", cardEl).alt = `${title(p)} ${p.model} ${colName(v)}`;
    $(".card__colour", cardEl).textContent = colName(v);
    $$("a[href^='#/p/']", cardEl).forEach(a => a.href = `#/p/${p.id}?c=${encodeURIComponent(v.code)}`);
    $$(".sw", cardEl).forEach(s => s.setAttribute("aria-checked", s.dataset.code === v.code));
    renderTrayBits();
  }

  /* ---------------- description ---------------- */
  const SHAPE_COPY = {
    square: ["Clean lines and a confident presence; adds definition to the face and works beautifully on round and oval faces.", "خطوط واضحة وحضور قوي؛ بتدي ملامح الوش تحديد وثقة، ومناسبة جدًا للوش الدائري والبيضاوي."],
    round: ["A soft round frame with a retro touch; balances square and long faces for a calm, refined look.", "إطار دائري ناعم بلمسة ريترو؛ بيوازن الوش المربع والطويل ويدي إطلالة هادية وراقية."],
    cat: ["Upswept corners that lift the eyes with a feminine, daring edge; ideal for oval and heart-shaped faces.", "زوايا مرفوعة لفوق بتبرز العينين وتدي لمسة أنوثة وجرأة؛ اختيار مثالي للوش البيضاوي وشكل القلب."],
    aviator: ["The timeless icon; light, classic and flattering on most face shapes.", "التصميم الأيقوني الخالد؛ خفيف وكلاسيك وبيليق على أغلب أشكال الوش."],
    rect: ["Practical, polished rectangular lines; made for long workdays and suits round and oval faces.", "خطوط مستطيلة عملية وراقية؛ مناسبة للشغل واليوم الطويل، وبتليق على الوش الدائري والبيضاوي."],
    hex: ["Geometric angles that stand out without trying too hard; a confident fashion statement.", "زوايا هندسية مختلفة بتلفت النظر من غير مبالغة؛ لمسة موضة واثقة."],
    metal: ["A slim, lightweight full metal frame; a clean, elegant look that lasts for years.", "إطار معدن كامل رفيع وخفيف؛ شكل نضيف وأنيق يعيش معاك سنين."],
    rimless: ["No frame around the lens; the lightest feel on the face and a very refined look.", "من غير إطار حوالين العدسة؛ أخف إحساس على الوش وشكل شيك جدًا."],
    classic: ["A balanced classic design that suits most face shapes and goes with any style.", "تصميم كلاسيك متوازن يناسب أغلب أشكال الوش ويتلبس مع أي ستايل."]
  };
  const TYPE_COPY = {
    sun: ["Sunglasses from the Zercon collection with an elegant finish, made to complete your look at work, on the road or out with friends.", "نظارة شمس من مجموعة Zercon بتشطيب أنيق، تكمّل لبسك في الشغل والسفر والخروج."],
    optical: ["An optical frame from the Zercon collection, ready for prescription lenses made to your measurements; after ordering, send us your prescription on WhatsApp and we'll confirm lens options and prices with you.", "إطار طبي من مجموعة Zercon، تقدر تركّب عليه عدسات طبية بمقاسك؛ بعد الطلب ابعت لنا الروشتة على واتساب ونأكد معاك نوع العدسات وسعرها."]
  };

  /* ---------------- views ---------------- */
  const sectionHead = (eyebrow, h, link) => `<div class="sec-head"><div><span class="eyebrow">${eyebrow}</span><h2>${h}</h2></div>${link ? `<a class="link-arrow" href="${link[1]}"${link[1].startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${link[0]}</a>` : ""}</div>`;
  const OFF = S.offerPct || 20;
  const offerLabel = () => L(S.offerLabelEn || `${OFF}% off all eyewear`, S.offerLabel);


  /* ---------------- top banner slides ---------------- */
  const BANNERS = () => [
    { theme: "wine", img: "assets/img/products/banner-aviator-black.webp?v=2", alt: "Zercon black aviator sunglasses", href: "#/offers",
      kicker: L("❄ Winter Collection 2026", "❄ مجموعة شتاء ٢٠٢٦"),
      title: L(`WINTER SALE<br>${OFF}% OFF`, `عروض الشتا<br>خصم ${OFF}%`),
      sub: L("ON SUNGLASSES AND EYEGLASSES", "على النظارات الشمسية والطبية"),
      cta: L("Shop the sale", "تسوّق العروض") },
    { theme: "champagne", light: true, img: "assets/img/products/banner-es25647-gold.webp", alt: "Zercon ES 25647 gold rimless", href: "#/try-home",
      kicker: L("Home Try-On", "التجربة المنزلية"),
      title: L(`TRY ${MAX} FRAMES<br>AT HOME`, `جرّب ${MAX} نظارات<br>في بيتك`),
      sub: L("PAY ONLY FOR THE ONE YOU KEEP", "وادفع بس تمن اللي هتخليها"),
      cta: L("Start Home Try-On", "ابدأ التجربة المنزلية") }
  ];
  // split a title into animated words (each word rises in, one after another)
  const animWords = html => { let i = 0; return html.split("<br>").map(line => line.trim().split(/\s+/).map(w => `<span class="w" style="--i:${i++}"><span>${w}</span></span>`).join(" ")).join("<br>"); };
  let slideT;
  function showSlide(i) {
    const s = $$(".banner .slide"); if (!s.length) return;
    const cur = s.findIndex(x => x.classList.contains("is-on"));
    const n = (i + s.length) % s.length;
    s.forEach((x, k) => x.classList.toggle("is-on", k === n));
    $$(".banner__dots button").forEach((d, k) => { d.classList.remove("on"); if (k === n) { void d.offsetWidth; d.classList.add("on"); } });
    $(".banner").classList.toggle("is-light", s[n].hasAttribute("data-light"));
    return cur;
  }
  function startBanner() {
    clearInterval(slideT);
    if ($(".banner")) $(".banner").classList.toggle("is-auto", !(reduceMotionBanner || innerWidth <= 900));
    if (!$(".banner") || reduceMotionBanner || innerWidth <= 900) return; // on phones slides have different heights, so no auto-advance (avoids the page jumping)
    slideT = setInterval(() => { if (!document.hidden) showSlide($$(".banner .slide").findIndex(x => x.classList.contains("is-on")) + 1); }, 6000);
  }
  document.addEventListener("pointermove", e => {
    if (reduceMotionBanner || e.pointerType !== "mouse") return;
    const b = $(".banner"); if (!b) return;
    const r = b.getBoundingClientRect(); if (e.clientY > r.bottom) return;
    const x = (e.clientX / innerWidth - .5), y = ((e.clientY - r.top) / r.height - .5);
    b.style.setProperty("--px", (x * 26).toFixed(1) + "px"); b.style.setProperty("--py", (y * 18).toFixed(1) + "px");
  }, { passive: true });
  const reduceMotionBanner = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function viewHome() {
    const best = bestSellers();
    const hero = byId["es-3709"] || P[0];
    const newSun = P.filter(p => p.type === "sun" && p.model.startsWith("ES")).slice(0, 8);
    const optical = P.filter(p => p.type === "optical" && p.variants.length > 1).slice(0, 8);
    const pick = id => byId[id] ? byId[id].variants[0].img[0] : P[0].variants[0].img[0];
    return `
    <section class="banner${BANNERS()[0].theme === "image" ? " is-light" : ""}" aria-roledescription="carousel" aria-label="${L("Offers", "العروض")}">
      <div class="banner__track">
        ${BANNERS().map((b, k) => b.theme === "image" ? `<div class="slide slide--image${k ? "" : " is-on"}" data-light role="group" aria-roledescription="slide" aria-label="${k + 1} / ${BANNERS().length}">
          <a class="slide__full" href="${b.href}"><img src="${b.img}" alt="${esc(b.alt)}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></a>
        </div>` : `<div class="slide slide--${b.theme}${k ? "" : " is-on"}"${b.light ? " data-light" : ""} role="group" aria-roledescription="slide" aria-label="${k + 1} / ${BANNERS().length}">
          <span class="slide__glow" aria-hidden="true"></span>
          <a class="slide__media" href="${b.href}"><span class="slide__float" data-parallax><img src="${b.img}" alt="${esc(b.alt)}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">${b.light ? "" : `<span class="slide__shine" style="-webkit-mask-image:url(${b.img});mask-image:url(${b.img})"></span>`}</span></a>
          <div class="slide__text">
            <span class="slide__kicker">${b.kicker}</span>
            <h1 class="slide__title">${animWords(b.title)}</h1>
            <p class="slide__sub">${b.sub}</p>
            <a class="slide__cta" href="${b.href}">${b.cta}</a>
          </div>
        </div>`).join("")}
      </div>
      <button class="banner__arrow banner__arrow--prev" data-slide="-1" aria-label="${L("Previous", "السابق")}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="banner__arrow banner__arrow--next" data-slide="1" aria-label="${L("Next", "التالي")}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      <div class="banner__dots">${BANNERS().map((_, k) => `<button class="${k ? "" : "on"}" data-goto="${k}" aria-label="${k + 1}"></button>`).join("")}</div>
    </section>

    <section class="trust">
      <div><b>${L("Cash on delivery", "الدفع عند الاستلام")}</b><span>${L("Pay when your glasses arrive", "ادفع لما النظارة توصلك")}</span></div>
      <div><b>${L("Home Try-On", "تجربة منزلية")}</b><span>${L(`Up to ${MAX} frames · All Egypt`, `لحد ${MAX} نظارات · لكل المحافظات`)}</span></div>
      <div><b>${L("Prescription lenses", "عدسات طبية بمقاسك")}</b><span>${L("Send your prescription, we prepare them", "ابعت الروشتة ونجهزها")}</span></div>
      <div class="trust__visit"><b><a href="#/?s=visit">${L("Visit our store", "فرعنا")}</a></b><span>${esc(L(S.addressEn, S.address))}</span></div>
    </section>

    <section class="wrap">
      <div class="cats">
        <a class="cat cat--photo" href="#/shop?type=optical"><img src="assets/img/cat-eyeglasses.webp?v=1" alt="" loading="lazy" decoding="async" style="object-position:46% 50%"><span><small>${L("Frames", "إطارات")}</small>${L("Eyeglasses", "نظارات طبية")}</span></a>
        <a class="cat cat--photo" href="#/shop?type=sun"><img src="assets/img/cat-sunglasses.webp?v=1" alt="" loading="lazy" decoding="async" style="object-position:58% 50%"><span><small>${L("All seasons", "صيف وشتا")}</small>${L("Sunglasses", "نظارات شمسية")}</span></a>
      </div>
    </section>

    <section class="wrap">
      ${sectionHead(L("Most loved", "الأكثر طلبًا"), L("Our customers' picks", "اختيارات عملائنا"), [L("All best sellers", "كل الأكثر مبيعًا"), "#/shop?best=1"])}
      <div class="best-grid">${grid(best.slice(0, 12), 4)}</div>
    </section>

    <section class="offer-band" data-pct="${OFF}%">
      <div class="offer-band__in">
        <span class="eyebrow eyebrow--light">${L("❄ Winter offer · limited time", "❄ عرض الشتا · لفترة محدودة")}</span>
        <h2>${esc(offerLabel())}</h2>
        <p>${L("Optical and sun, every model and every colour. The price you see is the final frame price.", "طبية وشمسية، كل الموديلات وكل الألوان. السعر اللي تشوفه هو السعر النهائي للإطار.")}</p>
        <a class="btn btn--gold" href="#/offers">${L("See the offers", "شوف العروض")}</a>
      </div>
    </section>


    ${(S.videos || []).length ? `<section class="wrap reels-sec">
      ${sectionHead(L("Vision Hub in motion", "فيجن هب بالفيديو"), L("See the frames up close", "شوف النظارات على الطبيعة"), [L("Follow on Instagram", "تابعنا على إنستجرام"), S.instagram])}
      <div class="reels">${S.videos.map((id, k) => `<button class="reel" data-video="${esc(id)}" aria-label="${L("Play video", "شغّل الفيديو")} ${k + 1}">
        <img src="${S.mediaBase}${encodeURIComponent(id)}.jpg" alt="" loading="lazy" decoding="async">
        <span class="reel__play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg></span>
      </button>`).join("")}</div>
    </section>` : ""}
    <section class="wrap">
      ${sectionHead(L("Winter sun", "شمس الشتا"), L("Sunglasses for bright winter days", "نظارات شمس لأيام الشتا المشمسة"), [L("All sunglasses", "كل الشمسية"), "#/shop?type=sun"])}
      ${grid(newSun)}
    </section>

    <section class="try-feature">
      <div class="try-feature__text">
        <span class="eyebrow">${L("Exclusive service", "خدمة حصرية")}</span>
        <h2>${L("Try at home<br><em>before you decide.</em>", "جرّب في البيت<br><em>قبل ما تقرر.</em>")}</h2>
        <ol class="steps">
          <li><b>${L(`Pick up to ${MAX} frames`, `اختار لحد ${MAX} نظارات`)}</b><span>${L("Tap the house icon on any frame.", "دوس على علامة البيت على أي نظارة.")}</span></li>
          <li><b>${L("We bring them to you", "بنوصلهم لحد عندك")}</b><span>${L("Try them in front of your own mirror, with your family.", "جرّبهم براحتك قدام المراية ومع أهلك.")}</span></li>
          <li><b>${L("Keep only the one you love", "خلّي اللي عجبتك بس")}</b><span>${L("You pay its price + shipping only; the rest go back with the courier.", "بتدفع سعر النظارة + الشحن بس، والباقي يرجع مع المندوب.")}</span></li>
        </ol>
        <a class="btn btn--dark" href="#/try-home">${L("Start Home Try-On", "ابدأ التجربة المنزلية")}</a>
      </div>
      <div class="try-feature__art">
        ${["es-3404", "sa815", "an2002", "es-3d-10188", "es-3707"].filter(id => byId[id]).map(id => `<div>${imgTag(byId[id].variants[0].img[0], "")}</div>`).join("")}
      </div>
    </section>

    <section class="wrap">
      ${sectionHead(L("Optical frames", "إطارات طبية"), L("In colours to choose from", "بألوان تختار منها"), [L("All eyeglasses", "كل الطبية"), "#/shop?type=optical"])}
      ${grid(optical)}
    </section>


    ${S.storeVideo ? `<section class="visit" id="visit">
      <div class="visit__in">
        <div class="visit__text">
          <span class="eyebrow eyebrow--light">${L("Visit our store", "زورنا في الفرع")}</span>
          <h2>${L("Come try them<br><em>in person.</em>", "تعالى جرّبهم<br><em>على الطبيعة.</em>")}</h2>
          <p>${L("Our showroom is waiting for you, with every frame on display and our team ready to help you find the one. Watch the video to see exactly how to reach us.", "المعرض بتاعنا مستنيك، كل النظارات معروضة وفريقنا جاهز يساعدك تلاقي اللي تليق عليك. اتفرج على الفيديو وهتعرف توصلنا بالظبط.")}</p>
          <div class="visit__addr">
            <svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
            <div><b>${esc(L(S.addressEn, S.address))}</b><span>${L("New Cairo", "القاهرة الجديدة")}</span></div>
          </div>
          <div class="visit__cta">
            <a class="btn btn--gold" href="${esc(S.mapsUrl)}" target="_blank" rel="noopener">${L("Get directions", "افتح الموقع على الخريطة")}</a>
            <a class="btn btn--line-light" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(L("Hi Vision Hub, I'd like to visit the store.", "أهلاً فيجن هب، حابب أزوركم في الفرع."))}" target="_blank" rel="noopener">${L("Message us on WhatsApp", "كلّمنا واتساب")}</a>
          </div>
        </div>
        <div class="visit__phone">
          <button class="reel visit__reel" data-video="${esc(S.storeVideo)}" aria-label="${L("Play the directions video", "شغّل فيديو الوصول للفرع")}">
            <img src="${S.mediaBase}${encodeURIComponent(S.storeVideo)}.jpg" alt="" loading="lazy" decoding="async">
            <span class="reel__play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg></span>
            <span class="visit__badge">${L("How to find us", "إزاي توصلنا")}</span>
          </button>
        </div>
      </div>
    </section>` : ""}
    <section class="wrap shapes-sec">
      ${sectionHead(L("Shop by shape", "دوّر بالشكل"), L("Which shape suits you?", "إيه الشكل اللي يليق عليك؟"))}
      <div class="shape-chips">${Object.keys(SHAPES).map(k => `<a href="#/shop?shape=${k}">${shapeName(k)}</a>`).join("")}</div>
    </section>`;
  }


  function viewAbout() {
    const card = (icon, t, d) => `<div class="feat"><span class="feat__ic">${icon}</span><h3>${t}</h3><p>${d}</p></div>`;
    const ic = {
      leaf: `<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19l7-7"/></svg>`,
      gem: `<svg viewBox="0 0 24 24"><path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/></svg>`,
      star: `<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>`,
      lock: `<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`
    };
    return `
    <section class="about-hero">
      <img src="assets/img/products/banner-zercon.webp" alt="Zercon — The Art of Exceptional Eyewear. Exclusively owned by Vision Hub in Egypt & the Middle East" fetchpriority="high">
    </section>

    <section class="wrap narrow about-intro">
      <span class="eyebrow">${L("About us", "من نحن")}</span>
      <h1 class="page-title">${L("Vision Hub — the home of <em>Zercon</em> in Egypt.", "فيجن هب: بيت <em>زيركون</em> في مصر.")}</h1>
      <p>${L("Vision Hub is an eyewear house for people who see their glasses as part of who they are. From our showroom at The Market Mall in the Fifth Settlement, we bring you optical frames and sunglasses chosen one by one for their design, their comfort and the way they're made.", "فيجن هب بيت للنظارات لكل حد شايف إن نظارته جزء من شخصيته. من المعرض بتاعنا في ذا ماركت مول بالتجمع الخامس، بنقدّملك إطارات طبية ونظارات شمس متختارة واحدة واحدة على أساس التصميم والراحة وطريقة الصنع.")}</p>
      <p>${L("At the heart of our collection is <b>Zercon</b>, a line of premium eyewear that Vision Hub owns exclusively in Egypt and the Middle East. You won't find it in any other store.", "وفي قلب مجموعتنا <b>زيركون</b>، خط نظارات بريميوم بتملكه فيجن هب حصريًا في مصر والشرق الأوسط. مش هتلاقيه في أي محل تاني.")}</p>
    </section>

    <section class="zercon-band">
      <div class="zercon-band__in">
        <div class="zercon-band__text">
          <span class="eyebrow eyebrow--light">${L("The material", "الخامة")}</span>
          <h2>${L("Crafted from<br><em>natural acetate.</em>", "مصنوعة من<br><em>أسيتات طبيعي.</em>")}</h2>
          <p>${L("Zercon frames are made from natural acetate, a premium material that comes from plant fibres rather than ordinary plastic. It's the material chosen by the world's finest eyewear houses, and for good reason.", "إطارات زيركون مصنوعة من الأسيتات الطبيعي، وهي خامة بريميوم أصلها ألياف نباتية مش بلاستيك عادي. دي نفس الخامة اللي بتختارها أرقى بيوت النظارات في العالم، وليها أسبابها.")}</p>
          <ul class="ticks">
            <li>${L("<b>Colour that lives inside the material.</b> The patterns and tones are layered into the acetate itself, not painted on, so they don't fade or peel.", "<b>اللون جوه الخامة نفسها.</b> النقشات والألوان متطبّقة جوه الأسيتات مش مرشوشة عليه، علشان كده مش بتبهت ولا تتقشر.")}</li>
            <li>${L("<b>Warm, light and comfortable.</b> Acetate feels soft on the skin and sits comfortably all day.", "<b>دافية وخفيفة ومريحة.</b> الأسيتات ملمسه ناعم على البشرة ومريح طول اليوم.")}</li>
            <li>${L("<b>Made to fit you.</b> The frame can be gently heat-adjusted so it sits perfectly on your face.", "<b>بتتظبط على وشّك.</b> الإطار ممكن يتظبط بالحرارة بهدوء علشان يقعد على وشّك مظبوط.")}</li>
            <li>${L("<b>Built to last.</b> A strong, flexible material with a deep, polished shine that stays beautiful for years.", "<b>معمولة تعيش.</b> خامة قوية ومرنة ولمعتها عميقة، وبتفضل حلوة سنين.")}</li>
          </ul>
        </div>
        <div class="zercon-band__img">${imgTag("assets/img/products/banner-tortoise.webp", "Zercon natural acetate frame", "", "big")}</div>
      </div>
    </section>

    <section class="wrap">
      ${sectionHead(L("Why Zercon", "ليه زيركون"), L("The art of exceptional eyewear", "فن النظارة الاستثنائية"))}
      <div class="feats">
        ${card(ic.lock, L("Exclusively at Vision Hub", "حصريًا في فيجن هب"), L("Zercon is owned exclusively by Vision Hub in Egypt and the Middle East. Every Zercon frame you buy comes from us.", "زيركون ملك فيجن هب حصريًا في مصر والشرق الأوسط. كل نظارة زيركون بتشتريها جاية من عندنا."))}
        ${card(ic.leaf, L("Natural acetate", "أسيتات طبيعي"), L("A plant-based premium material with rich, lasting colour and a warm, comfortable feel.", "خامة بريميوم أصلها نباتي، ألوانها غنية وبتعيش، وملمسها دافي ومريح."))}
        ${card(ic.gem, L("Uncompromised quality", "جودة من غير تنازلات"), L("Polished finishes, solid hinges and careful details, checked by our team before any frame reaches you.", "تشطيب لامع ومفصلات ثابتة وتفاصيل مدروسة، وفريقنا بيراجع كل إطار قبل ما يوصلك."))}
        ${card(ic.star, L("Limited edition", "إصدارات محدودة"), L("Designs come in limited quantities, so your frame stays distinctive.", "التصميمات بتنزل بكميات محدودة، علشان نظارتك تفضل مميزة."))}
      </div>
    </section>

    <section class="wrap narrow about-cta">
      <h2>${L("Find your Zercon.", "لاقي الزيركون بتاعتك.")}</h2>
      <p class="muted">${L("Shop online, try up to " + MAX + " frames at home, or visit us at " + S.addressEn + ".", "تسوّق أونلاين، أو جرّب لحد " + MAX + " نظارات في البيت، أو زورنا في " + S.address + ".")}</p>
      <div class="hero__cta" style="justify-content:center">
        <a class="btn btn--gold" href="#/shop">${L("Shop the collection", "تسوّق المجموعة")}</a>
        <a class="btn btn--line" href="#/?s=visit">${L("Visit our store", "زورنا في الفرع")}</a>
      </div>
    </section>`;
  }

  /* colours that read as girly (pink / purple / lilac / red) stay out of the men's filter; a variant can also set gender itself */
  const girly = v => v.gender === "w" || (v.gender !== "m" && /وردي|بنفسجي|ليلكي|أحمر/.test(v.color));
  function parseQuery(q) { return Object.fromEntries(new URLSearchParams(q || "")); }
  function filterList(f) {
    let list = P.slice();
    if (f.best) list = list.filter(p => p.best);
    if (f.type) list = list.filter(p => p.type === f.type);
    if (f.gender === "w") list = list.filter(p => p.gender !== "m");
    if (f.gender === "m") list = list.filter(p => p.gender !== "w")
      .map(p => ({ ...p, variants: p.variants.filter(v => !girly(v)) }))
      .filter(p => p.variants.length);
    if (f.shape) list = list.filter(p => p.shape === f.shape);
    if (f.q) {
      const q = f.q.trim().toLowerCase().replace(/\s+/g, " ");
      const n = s => s.toLowerCase().replace(/[\s-]+/g, "");
      list = list.filter(p => {
        const hay = [p.model, ...SHAPES[p.shape], p.type === "sun" ? "sunglasses sun نظارة شمس شمسية" : "optical eyeglasses frame نظارة طبية",
          p.gender === "w" ? "women حريمي" : p.gender === "m" ? "men رجالي" : "men women unisex رجالي حريمي",
          ...p.variants.map(v => v.color + " " + enColour(v.color) + " " + v.code)].join(" ").toLowerCase();
        return q.split(" ").every(w => hay.includes(w) || n(hay).includes(n(w)));
      });
    }
    if (f.sort === "low") list.sort((a, b) => a.price - b.price);
    else if (f.sort === "high") list.sort((a, b) => b.price - a.price);
    else if (f.sort === "colors") list.sort((a, b) => b.variants.length - a.variants.length);
    else list.sort((a, b) => ((a.best || Infinity) === (b.best || Infinity) ? 0 : (a.best || Infinity) - (b.best || Infinity)));
    list.sort((a, b) => allOut(a) - allOut(b)); // sold-out models go to the end
    return list;
  }
  function viewShop(f, offers = false) {
    const list = filterList(f);
    const qs = o => "#/" + (offers ? "offers" : "shop") + "?" + new URLSearchParams(Object.fromEntries(Object.entries({ ...f, ...o }).filter(([, v]) => v))).toString();
    const chip = (label, key, val) => `<a class="chip ${(f[key] || "") === val ? "on" : ""}" href="${qs({ [key]: val })}">${label}</a>`;
    let h = f.best ? L("Best sellers", "الأكثر مبيعًا") : L("All eyewear", "كل النظارات");
    if (f.type) h = (f.best ? h + " · " : "") + (f.type === "sun" ? L("Sunglasses", "نظارات شمسية") : L("Eyeglasses", "نظارات طبية"));
    if (f.gender) h += " · " + (f.gender === "w" ? L("Women", "حريمي") : L("Men", "رجالي"));
    if (f.shape && SHAPES[f.shape]) h += " · " + shapeName(f.shape);
    if (f.q) h = `${L("Search results", "نتائج البحث")}: “${esc(f.q)}”`;
    return `
    ${offers ? `<section class="offers-hero"><span class="eyebrow eyebrow--light">${L("Offers", "العروض")}</span><h1>${esc(offerLabel())}</h1><p>${L("The discount is already applied to the price on every frame, with the original price struck through next to it.", "الخصم محسوب في السعر اللي قدامك على كل نظارة. السعر القديم مشطوب جنبه.")}</p></section>` : ""}
    <section class="wrap shop${f.best ? " shop--best" : ""}">
      <div class="shop__head">
        <h1 class="page-title">${offers ? L("All offers", "كل العروض") : h}</h1>
        <span class="muted">${list.length} ${L("models", "موديل")}</span>
      </div>
      <div class="filters">
        <div class="chips">${chip(L("All", "الكل"), "type", "")}${chip(L("Optical", "طبية"), "type", "optical")}${chip(L("Sun", "شمسية"), "type", "sun")}</div>
        <div class="chips">${chip(L("Everyone", "الجميع"), "gender", "")}${chip(L("Women", "حريمي"), "gender", "w")}${chip(L("Men", "رجالي"), "gender", "m")}</div>
        <div class="chips chips--scroll">${chip(L("All shapes", "كل الأشكال"), "shape", "")}${Object.keys(SHAPES).map(k => chip(shapeName(k), "shape", k)).join("")}</div>
        <label class="sort">${L("Sort", "ترتيب")}
          <select id="sortSel">
            <option value="">${L("Best sellers", "الأكثر مبيعًا")}</option>
            <option value="low" ${f.sort === "low" ? "selected" : ""}>${L("Price: low to high", "السعر: من الأقل")}</option>
            <option value="high" ${f.sort === "high" ? "selected" : ""}>${L("Price: high to low", "السعر: من الأعلى")}</option>
            <option value="colors" ${f.sort === "colors" ? "selected" : ""}>${L("Most colours", "ألوان أكتر")}</option>
          </select>
        </label>
      </div>
      ${list.length ? grid(list, 4) : `<div class="empty"><p>${L("No frames match these filters.", "مفيش نظارات بالمواصفات دي.")}</p><a class="btn btn--ghost" href="#/shop">${L("Clear filters", "امسح الفلاتر")}</a></div>`}
    </section>`;
  }

  function viewProduct(id, q) {
    const p = byId[id]; if (!p) return viewNotFound();
    const v = variant(p, q.c);
    track("ViewContent", { value: p.price, content_ids: [p.id + "-" + v.code], content_type: "product" });
    const related = P.filter(x => x.id !== p.id && x.type === p.type && (x.shape === p.shape || x.gender === p.gender)).slice(0, 4);
    const nC = p.variants.length;
    return `
    <section class="wrap pdp${isOut(p, v) ? " is-out" : ""}" data-id="${p.id}" data-code="${esc(v.code)}">
      <nav class="crumbs"><a href="#/">${L("Home", "الرئيسية")}</a><span>/</span><a href="#/shop?type=${p.type}">${p.type === "sun" ? L("Sunglasses", "نظارات شمسية") : L("Eyeglasses", "نظارات طبية")}</a><span>/</span><b>${esc(p.model)}</b></nav>
      <div class="pdp__grid">
        <div class="gallery">
          <div class="gallery__main">${imgTag(v.img[0], `${title(p)} ${p.model} ${colName(v)}`, "gallery__img", "big", true)}<span class="tag" dir="ltr">-${pct(p)}%</span>${outBadge}</div>
          <div class="gallery__thumbs">${v.img.map((u, k) => `<button class="thumb ${k ? "" : "on"}" data-img="${k}">${imgTag(u, "", "", "small")}</button>`).join("")}</div>
        </div>
        <div class="pdp__info">
          <span class="eyebrow">Zercon · ${esc(p.model)}</span>
          <h1>${esc(title(p))}</h1>
          <div class="price price--lg"><strong>${money(p.price)}</strong><s>${money(p.was)}</s><span class="save">${L("Save", "وفّر")} ${money(p.was - p.price)}</span></div>
          <div class="pdp__colour"><span>${L("Colour", "اللون")}:</span> <b class="pdp__colour-name">${esc(colName(v))}</b> <small class="muted">(${nC} ${nC > 1 ? L("colours", "ألوان") : L("colour", "لون")})</small></div>
          ${swatches(p, v.code, "lg")}
          <p class="pdp__desc">${L(...TYPE_COPY[p.type])} ${L(...SHAPE_COPY[p.shape])}</p>
          <p class="low low--lg" data-low hidden></p>
          <div class="buy">
            <div class="qty qty--lg" id="pdpQty"><button data-pq="-1" aria-label="${L("Decrease", "أقل")}">−</button><span>1</span><button data-pq="1" aria-label="${L("Increase", "أكتر")}">+</button></div>
            <button class="btn btn--line btn--grow" data-pdp-add>${L("Add to bag", "أضف للسلة")}</button>
          </div>
          <button class="btn btn--gold btn--block btn--big" data-buy-now>${L("Buy now · Cash on delivery", "اشتري الآن · الدفع عند الاستلام")}</button>
          <div class="btn btn--block btn--big btn--out">${L("Sold out", "نفذت الكمية")}</div>
          <button class="btn btn--try btn--block" data-try data-label><span>${L("Try it at home", "جرّبها في البيت")}</span></button>
          <ul class="specs">
            <li><span>${L("Model", "الموديل")}</span><b class="spec-model">${esc(p.model)} · ${esc(v.code)}</b></li>
            <li><span>${L("Type", "النوع")}</span><b>${p.type === "sun" ? L("Sunglasses", "نظارة شمس") : L("Optical frame", "إطار طبي")}</b></li>
            <li><span>${L("Shape", "الشكل")}</span><b>${shapeName(p.shape)}</b></li>
            <li><span>${L("For", "مناسبة لـ")}</span><b>${forWho(p)}</b></li>
          </ul>
          <details class="acc" open><summary>${L("Shipping & payment", "الشحن والدفع")}</summary><p>${L("We ship across Egypt and you pay cash on delivery. We'll call you to confirm your order and address before shipping.", "الشحن لكل محافظات مصر والدفع عند الاستلام. هنكلمك نأكد الطلب والعنوان قبل الشحن.")}</p></details>
          ${p.type === "optical" ? `<details class="acc"><summary>${L("Prescription lenses", "العدسات الطبية")}</summary><p>${L("This price is for the frame. If you need prescription lenses, send your prescription on WhatsApp after ordering and we'll share lens options and prices before preparing them.", "السعر ده للإطار. لو محتاج عدسات بمقاسك ابعت الروشتة على واتساب بعد الطلب ونقولك الأنواع والأسعار قبل التجهيز.")}</p></details>` : ""}
          <details class="acc"><summary>${L("Want to see it in person?", "عايز تشوفها على الطبيعة؟")}</summary><p>${L(`Visit us at ${esc(S.addressEn)}, or add it to your <a href="#/try-home">Home Try-On</a> and try it at home.`, `زورنا في ${esc(S.address)}، أو اطلبها ضمن <a href="#/try-home">التجربة المنزلية</a> وجرّبها في بيتك.`)}</p></details>
        </div>
      </div>
    </section>
    ${related.length ? `<section class="wrap">${sectionHead(L("You may also like", "ممكن تعجبك كمان"), L("Similar styles", "موديلات قريبة"))}${grid(related)}</section>` : ""}`;
  }

  const GOVS = [["Cairo", "القاهرة"], ["Giza", "الجيزة"], ["Alexandria", "الإسكندرية"], ["Qalyubia", "القليوبية"], ["Sharqia", "الشرقية"], ["Dakahlia", "الدقهلية"], ["Gharbia", "الغربية"], ["Monufia", "المنوفية"], ["Beheira", "البحيرة"], ["Kafr El Sheikh", "كفر الشيخ"], ["Damietta", "دمياط"], ["Port Said", "بورسعيد"], ["Ismailia", "الإسماعيلية"], ["Suez", "السويس"], ["Faiyum", "الفيوم"], ["Beni Suef", "بني سويف"], ["Minya", "المنيا"], ["Asyut", "أسيوط"], ["Sohag", "سوهاج"], ["Qena", "قنا"], ["Luxor", "الأقصر"], ["Aswan", "أسوان"], ["Red Sea", "البحر الأحمر"], ["Matrouh", "مطروح"], ["North Sinai", "شمال سيناء"], ["South Sinai", "جنوب سيناء"], ["New Valley", "الوادي الجديد"]];
  const TRY_GOVS = (S.tryHome && S.tryHome.governorates && S.tryHome.governorates.length) ? GOVS.filter(g => S.tryHome.governorates.includes(g[0])) : GOVS;
  // shipping price for a governorate (select value is the Arabic name); null = not chosen yet
  const shipFor = (govAr, items) => {
    if (!govAr) return null;
    const g = GOVS.find(x => x[1] === govAr), z = g && (S.shippingZones || []).find(x => x.govs.includes(g[0]));
    const fee = z ? z.fee : (S.shippingFee || 0);
    return S.freeShippingOver && cartTotal(items) >= S.freeShippingOver ? 0 : fee;
  };
  const TRY_AREA_EN = TRY_GOVS.map(g => g[0]).join(" & "), TRY_AREA_AR = TRY_GOVS.map(g => g[1]).join(" و");
  const formFields = (extra = "", govs = GOVS) => `
    <div class="field"><label for="f_name">${L("Full name", "الاسم بالكامل")}</label><input id="f_name" name="name" required autocomplete="name"></div>
    <div class="field"><label for="f_phone">${L("Mobile number", "رقم الموبايل")}</label><input id="f_phone" name="phone" required inputmode="tel" autocomplete="tel" dir="ltr" pattern="^(\\+?20|0)?1[0125][0-9]{8}$" placeholder="01xxxxxxxxx"><small class="err">${L("Enter a valid Egyptian mobile number (11 digits)", "اكتب رقم موبايل مصري صحيح (11 رقم)")}</small></div>
    <div class="field-row">
      <div class="field"><label for="f_gov">${L("Governorate", "المحافظة")}</label><select id="f_gov" name="gov" required><option value="">${L("Select", "اختار")}</option>${govs.map(g => `<option value="${g[1]}">${L(...g)}</option>`).join("")}</select>${govs.length < GOVS.length ? `<small class="muted">${L(`Home Try-On is available in ${TRY_AREA_EN} only`, `التجربة المنزلية متاحة في ${TRY_AREA_AR} بس`)}</small>` : ""}</div>
      <div class="field"><label for="f_area">${L("Area", "المنطقة")}</label><input id="f_area" name="area" required></div>
    </div>
    <div class="field"><label for="f_addr">${L("Full address", "العنوان بالتفصيل")}</label><input id="f_addr" name="address" required placeholder="${L("Street, building no., floor, apartment, landmark", "الشارع، رقم العمارة، الدور، الشقة، علامة مميزة")}" autocomplete="street-address"></div>
    ${extra}
    <div class="field"><label for="f_notes">${L("Notes (optional)", "ملاحظات (اختياري)")}</label><textarea id="f_notes" name="notes" rows="2"></textarea></div>`;

  let buyNow = null; // {id, code, qty} — bypasses the cart
  function viewCheckout() {
    const items = buyNow ? [buyNow] : cart;
    if (!items.length) return `<section class="wrap narrow"><div class="empty"><h1 class="page-title">${L("Your bag is empty", "السلة فاضية")}</h1><a class="btn btn--gold" href="#/shop">${L("Shop eyewear", "تسوّق النظارات")}</a></div></section>`;
    track("InitiateCheckout", { value: cartTotal(items), num_items: items.reduce((s, i) => s + i.qty, 0) });
    const ship = 0;
    return `
    <section class="wrap checkout">
      <h1 class="page-title">${L("Checkout", "إتمام الطلب")}</h1>
      <div class="checkout__grid">
        <form id="orderForm" data-clarity-mask="true" class="form" novalidate>
          <h3>${L("Delivery details", "بيانات التوصيل")}</h3>
          ${formFields()}
          <div class="pay"><h3>${L("Payment method", "طريقة الدفع")}</h3>
            <label class="radio on"><input type="radio" name="pay" value="cod" checked> <span><b>${L("Cash on delivery", "الدفع عند الاستلام")}</b><small>${L("Pay the courier in cash when your order arrives", "ادفع كاش للمندوب لما الطلب يوصلك")}</small></span></label>
          </div>
          <button class="btn btn--gold btn--block btn--big" type="submit">${L("Place order", "تأكيد الطلب")} · <span data-grand>${money(cartTotal(items) + ship)}</span></button>
          <p class="muted small">${L("We'll call you on this number to confirm your order.", "هنكلمك على الرقم ده نأكد معاك الأوردر.")}</p>
        </form>
        <aside class="summary">
          <h3>${L("Your order", "طلبك")} ${buyNow ? `<a class="small" href="#/checkout" data-clear-buynow>(${L("back to bag", "رجوع للسلة")})</a>` : ""}</h3>
          ${items.map(i => { const p = byId[i.id], v = variant(p, i.code); return `<div class="sline">${imgTag(v.img[0], p.model, "", "small")}<div><b>${esc(title(p))}</b><span>${esc(p.model)} · ${esc(colName(v))} × ${i.qty}</span></div><strong>${money(p.price * i.qty)}</strong></div>`; }).join("")}
          <div class="sum-row"><span>${L("Subtotal", "المجموع")}</span><span>${money(cartTotal(items))}</span></div>
          <div class="sum-row"><span>${L("Shipping", "الشحن")}</span><span data-ship>${L("Choose governorate", "اختار المحافظة")}</span></div>
          <div class="sum-row sum-row--total"><span>${L("Total", "الإجمالي")}</span><strong data-grand>${money(cartTotal(items) + ship)}</strong></div>
          <div class="sum-save">${L("You save", "وفّرت")} ${money(cartWas(items) - cartTotal(items))}</div>
        </aside>
      </div>
    </section>`;
  }

  function viewTryHome() {
    const slots = Array.from({ length: MAX }, (_, k) => {
      const t = tray[k];
      if (!t) return `<a class="tslot tslot--empty" href="#/shop"><span>+</span><small>${L("Add a frame", "أضف نظارة")}</small></a>`;
      const p = byId[t.id], v = variant(p, t.code);
      return `<div class="tslot">${imgTag(v.img[0], p.model, "", "small")}<b>${esc(p.model)}</b><small>${esc(colName(v))}</small><button data-untray="${k}" aria-label="${L("Remove", "شيل")}">×</button></div>`;
    }).join("");
    const suggestions = bestSellers().filter(p => !tray.some(t => t.id === p.id) && !lastPiece(p.id, (p.variants.find(v => !v.soldOut) || p.variants[0]).code)).slice(0, 8);
    return `
    <section class="try-hero">
      <span class="eyebrow eyebrow--light">${L("Home Try-On", "التجربة المنزلية")}</span>
      <h1>${L(`Pick up to ${MAX} frames<br><em>and try them at home.</em>`, `اختار لحد ${MAX} نظارات<br><em>وجرّبهم في بيتك.</em>`)}</h1>
      <p>${L("You pay for the glasses you keep + shipping only. The rest go back with the courier.", "هتدفع سعر النظارة اللي هتختارها + الشحن بس. والباقي يرجع مع المندوب.")}</p>
      <p><strong>${TRY_GOVS.length < GOVS.length ? L(`Available in ${TRY_AREA_EN} only.`, `متاحة في ${TRY_AREA_AR} بس.`) : L("Available in all governorates.", "متاحة لكل المحافظات.")}</strong></p>
    </section>
    <section class="wrap narrow">
      <div class="paybox">
        <h2 class="h-sm">${L("What will you pay?", "هتدفع كام؟")}</h2>
        <div class="paybox__eq">
          <div><b>${L("Price of the glasses", "سعر النظارة")}</b><small>${L("only the pair you keep", "اللي هتختارها بس")}</small></div>
          <i>+</i>
          <div><b>${L("Shipping", "الشحن")}</b></div>
        </div>
        <p class="paybox__note">${L("If you don't keep any of the glasses, you pay shipping only.", "لو مفيش نظارة عجبتك، هتدفع الشحن بس.")}</p>
      </div>
      <ol class="steps steps--row">
        <li><b>${L("1. Pick", "١. اختار")}</b><span>${L("Tap the house icon on any frame on the site.", "دوس على علامة البيت على أي نظارة في الموقع.")}</span></li>
        <li><b>${L("2. Book", "٢. احجز")}</b><span>${L("Enter your address and number below.", "اكتب عنوانك ورقمك تحت.")}</span></li>
        <li><b>${L("3. Try & choose", "٣. جرّب واختار")}</b><span>${L("The courier waits while you choose. Pay for the glasses you keep + shipping only.", "المندوب يستناك تختار، وتدفع سعر النظارة اللي هتاخدها + الشحن بس.")}</span></li>
      </ol>
      <h2 class="h-sm">${L("Your try-on frames", "نظاراتك للتجربة")} (${tray.length}/${MAX})</h2>
      <div class="tslots">${slots}</div>
      ${tray.length ? `
      <form id="tryForm" data-clarity-mask="true" class="form form--card" novalidate>
        <h3>${L("Visit details", "بيانات الزيارة")}</h3>
        ${formFields(`<div class="field"><label for="f_time">${L("Best time to visit", "أنسب وقت للزيارة")}</label><select id="f_time" name="time"><option value="أي وقت">${L("Any time", "أي وقت")}</option><option value="الصبح (10 – 2)">${L("Morning (10 – 2)", "الصبح (10 – 2)")}</option><option value="بعد الضهر (2 – 6)">${L("Afternoon (2 – 6)", "بعد الضهر (2 – 6)")}</option><option value="بالليل (6 – 10)">${L("Evening (6 – 10)", "بالليل (6 – 10)")}</option></select></div>`, TRY_GOVS)}
        <div class="sum-row"><span>${L("Shipping", "الشحن")}</span><strong data-try-ship>${L("Choose governorate", "اختار المحافظة")}</strong></div>
        <div class="sum-row sum-row--total"><span>${L("You pay on delivery", "هتدفع عند الاستلام")}</span><strong data-try-total>${L("Glasses you keep + shipping", "سعر النظارة + الشحن")}</strong></div>
        <p class="muted small">${L("If you don't keep any of the glasses, you pay shipping only.", "لو مفيش نظارة عجبتك، هتدفع الشحن بس.")}</p>
        <button class="btn btn--gold btn--block btn--big" type="submit">${L("Book Home Try-On", "احجز التجربة المنزلية")}</button>
        <p class="muted small">${L("We'll call you on this number to confirm your booking.", "هنكلمك على الرقم ده نأكد معاك الحجز.")}</p>
      </form>` : `<div class="empty"><p>${L("You haven't picked any frames yet. Tap the house icon on any frame.", "لسه مختارتش نظارات للتجربة. دوس على علامة البيت على أي نظارة.")}</p></div>`}
    </section>
    <section class="wrap">${sectionHead(L("Suggestions", "اقتراحات"), L("Start with our best sellers", "ابدأ بالأكثر طلبًا"), [L("All eyewear", "كل النظارات"), "#/shop"])}${grid(suggestions)}</section>`;
  }

  function viewDone(q) {
    const tryK = q.k === "try";
    return `<section class="wrap narrow done">
      <div class="done__mark">✓</div>
      <h1 class="page-title">${tryK ? L("Your Home Try-On is booked", "تم حجز التجربة المنزلية") : L("We've received your order", "تم استلام طلبك")}</h1>
      <p>${L("Order number", "رقم الطلب")}: <b dir="ltr">${esc(q.n || "")}</b></p>
      <p><strong>${tryK ? L("We'll call you to confirm your booking and visit time.", "هنكلمك نأكد معاك الحجز وميعاد الزيارة.") : L("We'll call you to confirm your order.", "هنكلمك نأكد معاك الأوردر.")}</strong></p>
      <a class="btn btn--line" href="#/shop">${L("Continue shopping", "كمّل تسوّق")}</a>
    </section>`;
  }
  const viewNotFound = () => `<section class="wrap narrow"><div class="empty"><h1 class="page-title">${L("Page not found", "الصفحة مش موجودة")}</h1><a class="btn btn--gold" href="#/">${L("Home", "الرئيسية")}</a></div></section>`;

  /* ---------------- order submission ---------------- */
  function validate(form) {
    let ok = true;
    $$("input,select", form).forEach(el => {
      const bad = !el.checkValidity();
      el.closest(".field")?.classList.toggle("invalid", bad);
      if (bad) step(`${FORM_NAMES[form.id]} - error in ${el.name}`);   // field name only, never what was typed
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }
  async function api(path, opt = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
    try { const x = await fetch(path, { ...opt, signal: c.signal }); return { status: x.status, data: await x.json() }; }
    catch { return null; } finally { clearTimeout(t); }
  }
  function setStock(data) {
    if (!data || !data.free) return false;
    const before = JSON.stringify([STOCK, [...RESERVED]]);
    Object.assign(STOCK, data.free); RESERVED = new Set(data.reserved || []);
    applyStock();
    return before !== JSON.stringify([STOCK, [...RESERVED]]);
  }
  const reserve = async (no, kind, items, name) => {
    const x = await api("/api/reserve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ no, kind, name, items: items.map(i => ({ key: `${i.id}|${i.code}`, qty: i.qty })) }) });
    return x && x.status === 409 ? x.data : null;
  };
  // someone else took a piece while this customer was filling the form: update the list, keep what they typed
  function stockChanged(kind, typed, data) {
    setStock(data);
    const names = (data.out || []).map(k => { const [id, code] = k.split("|"), p = byId[id]; return p ? `${esc(p.model)} · ${esc(colName(variant(p, code)))}` : ""; }).filter(Boolean).join(L(", ", "، "));
    if (kind === "try") { tray = fitTray(tray); saveTray(); }
    else if (buyNow) { buyNow = fitCart([buyNow])[0] || null; }
    cart = fitCart(cart); saveCart();
    route.keepScroll = true; route();
    const f = $("#tryForm") || $("#orderForm");
    if (f) { Object.entries(typed).forEach(([k, v]) => { if (f.elements[k] && k !== "pay") f.elements[k].value = v; }); f.elements.gov.dispatchEvent(new Event("change", { bubbles: true })); }
    const at = f || $("#app section");
    at.insertAdjacentHTML("afterbegin", `<p class="stock-note" role="alert">${L(`Someone just booked: ${names}. We updated your list; check it and try again.`, `حد لسه حاجز: ${names}. حدّثنا اختياراتك، راجعها وجرّب تاني.`)}</p>`);
    at.scrollIntoView({ behavior: "smooth", block: "start" });
    step("Stock ran out at booking");
  }
  // live stock from the database; stock.js is used until it arrives, or if it cannot be reached
  async function refreshStock() {
    const x = await api("/api/stock");
    if (!x || x.status !== 200 || !setStock(x.data)) return;
    const c = fitCart(cart), t = fitTray(tray);
    if (JSON.stringify(c) !== JSON.stringify(cart)) { cart = c; saveCart(); }
    if (JSON.stringify(t) !== JSON.stringify(tray)) { tray = t; saveTray(); }
    if (!$("#orderForm") && !$("#tryForm") && !document.querySelector("video")?.currentTime) { route.keepScroll = true; route(); }
  }
  // Orders go to the Google Sheet through orderWebhook only (no WhatsApp).
  let sending = false;
  async function sendOrder(kind, form, items) {
    if (sending) return;
    const d = Object.fromEntries(new FormData(form));
    const no = "VH-" + Date.now().toString(36).toUpperCase().slice(-6);
    const sub = cartTotal(items), ship = shipFor(d.gov, kind === "order" ? items : []) || 0, total = kind === "order" ? sub + ship : sub;
    // hold the pieces first; only a clear "not enough left" stops the order, a connection problem never does
    const btn = $("button[type=submit]", form); sending = true; btn.disabled = true;
    const res = await reserve(no, kind, items, d.name);
    sending = false; btn.disabled = false;
    if (res) { stockChanged(kind, d, res); return; }
    if (kind === "try") d.time = `${d.time} | الشحن ${ship} ج.م`;   // shown next to the visit time in the orders sheet
    if (S.orderWebhook) {
      fetch(S.orderWebhook, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ no, kind, lang, ...d, items: items.map(i => ({ model: byId[i.id].model, code: i.code, color: variant(byId[i.id], i.code).color, qty: i.qty || 1, price: byId[i.id].price })), subtotal: sub, shipping: ship, total, date: new Date().toISOString() }) }).catch(() => { });
    }
    if (kind === "order") track("Purchase", { value: total, num_items: items.reduce((s, i) => s + i.qty, 0) });
    else track("Lead", { value: ship });
    if (kind === "order") { if (buyNow) buyNow = null; else { cart = []; saveCart(); } }
    else { tray = []; saveTray(); }
    location.hash = `#/done?n=${no}&k=${kind === "order" ? "order" : "try"}`;
  }

  /* ---------------- chrome: top bar & footer ---------------- */
  function renderChrome() {
    $("#topbar").innerHTML = `<div class="marquee"><span>❄ ${L("Winter Collection", "مجموعة الشتاء")}</span><i>✦</i><span>${esc(offerLabel())}</span><i>✦</i><span>${L("Cash on delivery", "الدفع عند الاستلام")}</span><i>✦</i><span>${L(`Try up to ${MAX} frames at home`, `جرّب لحد ${MAX} نظارات في البيت`)}</span><i>✦</i><span>${L("Shipping across Egypt", "الشحن لكل المحافظات")}</span></div>`;
    $("#footer").innerHTML = `
      <div class="footer__in">
        <div class="footer__brand"><a href="#/" class="logo-foot" aria-label="Vision Hub"><img src="assets/img/logo-full-light.png" alt="Vision Hub" width="110" height="112"></a><p>${L("Refined eyeglasses and sunglasses. Choose your colour and try them at home.", "نظارات طبية وشمسية بتصميمات راقية. اختار لونك وجرّب في بيتك.")}</p></div>
        <div><h4>${L("Shop", "تسوّق")}</h4><a href="#/shop?best=1">${L("Best sellers", "الأكثر مبيعًا")}</a><a href="#/shop?type=optical">${L("Eyeglasses", "نظارات طبية")}</a><a href="#/shop?type=sun">${L("Sunglasses", "نظارات شمسية")}</a><a href="#/offers">${L("Offers", "العروض")}</a><a href="#/try-home">${L("Home Try-On", "التجربة المنزلية")}</a><a href="#/about">${L("About us & Zercon", "من نحن وزيركون")}</a></div>
        <div><h4>${L("Contact us", "تواصل معنا")}</h4><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">WhatsApp: <span dir="ltr">${esc(S.phone)}</span></a><a href="tel:${esc(S.phone)}">${L("Call", "اتصل")}: <span dir="ltr">${esc(S.phone)}</span></a><a href="${esc(S.mapsUrl)}" target="_blank" rel="noopener">${esc(L(S.addressEn, S.address))}</a></div>
        <div><h4>${L("Follow us", "تابعنا")}</h4><a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a><a href="${esc(S.facebook)}" target="_blank" rel="noopener">Facebook</a></div>
      </div>
      <div class="footer__bottom">© ${new Date().getFullYear()} Vision Hub. ${L("All rights reserved.", "كل الحقوق محفوظة.")}</div>`;
  }


  /* ---------------- winter: falling snow ---------------- */
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function snow(host, color, density) {
    if (!S.winter || reduceMotion || !host || host.querySelector(":scope > canvas.snow")) return;
    const cv = document.createElement("canvas"); cv.className = "snow"; cv.setAttribute("aria-hidden", "true");
    host.prepend(cv);
    const ctx = cv.getContext("2d"); let w, h, flakes = [], dpr = Math.min(devicePixelRatio || 1, 2), raf, visible = true;
    const make = (y) => ({ x: Math.random() * w, y: y ?? Math.random() * h, r: 0.6 + Math.random() * 2.2, s: 0.25 + Math.random() * 0.7, d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.6 });
    function size() {
      w = host.clientWidth; h = host.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(w * h / 1e4 * density * (w < 600 ? 0.6 : 1)); flakes = Array.from({ length: Math.min(n, 140) }, () => make());
    }
    function tick() {
      if (!host.isConnected) return cancelAnimationFrame(raf);
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        for (const f of flakes) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
          if (f.y > h + 4) Object.assign(f, make(-4));
          ctx.globalAlpha = f.o; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    }
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(host);
    new ResizeObserver(size).observe(host); size(); tick();
  }
  function winterize() {
    if (!S.winter) return;
    document.body.classList.add("winter");
    $$(".offer-band, .offers-hero, .try-hero, .footer, .visit, .banner").forEach(el => snow(el, "#ffffff", 0.9));
  }

  /* ---------------- router ---------------- */
  function route() {
    const [path, qs] = location.hash.replace(/^#/, "").split("?");
    const q = parseQuery(qs);
    const parts = (path || "/").split("/").filter(Boolean);
    let html;
    if (!parts.length) html = viewHome();
    else if (parts[0] === "shop") html = viewShop(q);
    else if (parts[0] === "offers") html = viewShop(q, true);
    else if (parts[0] === "p") html = viewProduct(parts[1], q);
    else if (parts[0] === "checkout") html = viewCheckout();
    else if (parts[0] === "try-home") html = viewTryHome();
    else if (parts[0] === "about") html = viewAbout();
    else if (parts[0] === "done") html = viewDone(q);
    else html = viewNotFound();
    if (parts[0] !== "checkout" && parts[0] !== "done") buyNow = null;
    app.innerHTML = html;
    closeAll(); $("#search").hidden = true; $("#toast").classList.remove("show");
    $$(".nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === location.hash));
    renderTrayBits(); renderCartBits(); winterize(); startBanner();
    trackPage(parts[0]);
    if (!route.keepScroll) window.scrollTo(0, 0);
    route.keepScroll = false;
    if (q.s) { const el = document.getElementById(q.s); if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 60); }
  }
  route.keepScroll = true;
  window.addEventListener("hashchange", () => { route(); try { window.fbq && fbq("track", "PageView"); } catch { } });

  /* ---------------- events (delegated) ---------------- */
  document.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("#langBtn")) {
      lang = AR() ? "en" : "ar"; store.set("lang", lang);
      applyLang(); route.keepScroll = true; route(); return;
    }
    const sw = t.closest(".sw");
    if (sw) {
      e.preventDefault();
      const host = sw.closest("[data-id]");
      if (host.classList.contains("pdp")) {
        const p = byId[host.dataset.id], v = variant(p, sw.dataset.code);
        history.replaceState(null, "", `#/p/${p.id}?c=${encodeURIComponent(v.code)}`);
        host.dataset.code = v.code;
        host.classList.toggle("is-out", isOut(p, v));
        const qs = $("#pdpQty span"); qs.textContent = Math.max(1, Math.min(+qs.textContent, maxQty(p.id, v.code)));
        setImg($(".gallery__img", host), v.img[0], "big");
        $(".gallery__img", host).alt = `${title(p)} ${p.model} ${colName(v)}`;
        $(".gallery__thumbs", host).innerHTML = v.img.map((u, k) => `<button class="thumb ${k ? "" : "on"}" data-img="${k}">${imgTag(u, "", "", "small")}</button>`).join("");
        $(".pdp__colour-name", host).textContent = colName(v);
        $(".spec-model", host).textContent = `${p.model} · ${v.code}`;
        $$(".sw", host).forEach(s => s.setAttribute("aria-checked", s.dataset.code === v.code));
        renderTrayBits();
      } else selectCardVariant(host, sw.dataset.code);
      return;
    }
    const vid = t.closest("[data-video]");
    if (vid) {
      const id = vid.dataset.video;
      // stop any other playing video, then play this one in place
      $$(".reel--on video").forEach(v => v.pause());
      vid.outerHTML = `<div class="reel reel--on"><video src="${S.mediaBase}${encodeURIComponent(id)}.mp4" poster="${S.mediaBase}${encodeURIComponent(id)}.jpg" controls autoplay playsinline preload="auto"></video></div>`;
      return;
    }
    const sl = t.closest("[data-slide]");
    if (sl) { const cur = $$(".banner .slide").findIndex(x => x.classList.contains("is-on")); const dir = AR() ? -1 : 1; showSlide(cur + (+sl.dataset.slide) * dir); startBanner(); return; }
    const gt = t.closest("[data-goto]");
    if (gt) { showSlide(+gt.dataset.goto); startBanner(); return; }
    const th = t.closest(".thumb");
    if (th) {
      const host = th.closest(".pdp"), p = byId[host.dataset.id], v = variant(p, host.dataset.code);
      setImg($(".gallery__img", host), v.img[+th.dataset.img], "big");
      $$(".thumb", host).forEach(b => b.classList.toggle("on", b === th));
      return;
    }
    if (t.closest("[data-add]")) { const c = t.closest("[data-id]"); addToCart(c.dataset.id, c.dataset.code); return; }
    if (t.closest("[data-pdp-add]")) { const c = t.closest(".pdp"); addToCart(c.dataset.id, c.dataset.code, +$("#pdpQty span").textContent, true); return; }
    if (t.closest("[data-buy-now]")) {
      const c = t.closest(".pdp");
      if (isOut(byId[c.dataset.id], variant(byId[c.dataset.id], c.dataset.code))) return;
      buyNow = { id: c.dataset.id, code: c.dataset.code, qty: +$("#pdpQty span").textContent };
      location.hash = "#/checkout"; return;
    }
    if (t.closest("[data-clear-buynow]")) { buyNow = null; route(); e.preventDefault(); return; }
    const pq = t.closest("[data-pq]");
    if (pq) { const s = $("#pdpQty span"); const c = pq.closest(".pdp"), max = maxQty(c.dataset.id, c.dataset.code), n = +s.textContent + +pq.dataset.pq; if (n > max && max) stockToast(max); s.textContent = Math.max(1, Math.min(max, n)); return; }
    const tr = t.closest("[data-try]");
    if (tr) {
      e.preventDefault();
      const c = tr.closest("[data-id]"); const r = toggleTray(c.dataset.id, c.dataset.code);
      if (r === true) toast(`${L("Added to Home Try-On", "اتضافت للتجربة المنزلية")} (${tray.length}/${MAX})<a class="toast__act" href="#/try-home">${L("Book", "احجز")}</a>`);
      return;
    }
    const un = t.closest("[data-untray]");
    if (un) { tray.splice(+un.dataset.untray, 1); saveTray(); route.keepScroll = true; route(); return; }
    const q = t.closest(".qty[data-idx] button");
    if (q) { const i = +q.parentElement.dataset.idx; cart[i].qty += +q.dataset.q; if (cart[i].qty < 1) cart.splice(i, 1); else { const max = maxQty(cart[i].id, cart[i].code); if (cart[i].qty > max) { cart[i].qty = max; stockToast(max); } } saveCart(); return; }
    const rm = t.closest("[data-rm]");
    if (rm) { cart.splice(+rm.dataset.rm, 1); saveCart(); return; }
    if (t.closest("[data-open-cart]") || t.closest("#cartBtn")) { openCart(); return; }
    if (t.closest("[data-close]") || t.id === "overlay") { closeAll(); return; }
    if (t.closest("#menuBtn")) { const m = $("#mobileNav"); m.hidden = !m.hidden; return; }
    if (t.closest("#searchBtn")) { const s = $("#search"); s.hidden = !s.hidden; if (!s.hidden) $("#searchInput").focus(); return; }
    if (t.closest("#mobileNav a")) { $("#mobileNav").hidden = true; }
  });
  document.addEventListener("focusin", e => {
    const f = e.target.form;
    if (f && FORM_NAMES[f.id] && startedForm !== f.id) { startedForm = f.id; step(FORM_NAMES[f.id] + " - started form"); }
  });
  document.addEventListener("change", e => {
    if (e.target.id === "f_gov" && e.target.value && e.target.form && FORM_NAMES[e.target.form.id]) step(FORM_NAMES[e.target.form.id] + " - saw shipping price");
    if (e.target.id === "f_gov" && e.target.form && e.target.form.id === "orderForm") {
      const items = buyNow ? [buyNow] : cart, sh = shipFor(e.target.value, items);
      $$("[data-ship]").forEach(x => x.textContent = sh == null ? L("Choose governorate", "اختار المحافظة") : (sh ? money(sh) : L("Free", "مجاني")));
      $$("[data-grand]").forEach(x => x.textContent = money(cartTotal(items) + (sh || 0)));
    }
    if (e.target.id === "f_gov" && e.target.form && e.target.form.id === "tryForm") {
      const sh = shipFor(e.target.value, []);
      $("[data-try-ship]").textContent = sh == null ? L("Choose governorate", "اختار المحافظة") : money(sh);
      $("[data-try-total]").textContent = sh == null ? L("Glasses you keep + shipping", "سعر النظارة + الشحن") : L(`Glasses you keep + ${money(sh)}`, `سعر النظارة + ${money(sh)}`);
    }
    if (e.target.id === "sortSel") {
      const [path, qs] = location.hash.split("?"); const q = parseQuery(qs);
      e.target.value ? q.sort = e.target.value : delete q.sort;
      location.hash = path + "?" + new URLSearchParams(q);
    }
  });
  $("#searchInput").addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.value.trim()) { location.hash = "#/shop?q=" + encodeURIComponent(e.target.value.trim()); e.target.value = ""; }
    if (e.key === "Escape") $("#search").hidden = true;
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
  document.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f)) return;
    if (f.id === "orderForm") sendOrder("order", f, buyNow ? [buyNow] : cart);
    if (f.id === "tryForm") sendOrder("try", f, tray.map(t => ({ ...t, qty: 1 })));
  });
  document.addEventListener("input", e => { const fl = e.target.closest(".field.invalid"); if (fl && e.target.checkValidity()) fl.classList.remove("invalid"); });
  window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 10), { passive: true });

  applyLang();
  route();
  refreshStock();
})();
