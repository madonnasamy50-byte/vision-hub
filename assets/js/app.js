/* Vision Hub storefront — no framework, no build step. */
(() => {
  "use strict";

  const S = window.STORE;
  const P = window.PRODUCTS;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");

  /* ---------------- helpers ---------------- */
  const money = n => Number(n).toLocaleString("en-US") + " " + S.currency;
  const pct = p => Math.round((1 - p.price / p.was) * 100);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const variant = (p, code) => p.variants.find(v => v.code === code) || p.variants[0];

  const SHAPES = {
    square: "مربعة", round: "دائرية", cat: "كات آي", aviator: "أفييتور", rect: "مستطيلة",
    hex: "سداسية", metal: "معدن فول فريم", rimless: "فريمليس", classic: "كلاسيك"
  };
  const TYPES = { sun: "نظارة شمس", optical: "نظارة طبية" };
  const title = p => `${TYPES[p.type]} ${SHAPES[p.shape]}`;
  const forWho = p => p.gender === "w" ? "حريمي" : p.gender === "m" ? "رجالي" : "رجالي وحريمي";

  /* image sizes: WordPress keeps resized copies; try the light one first, fall back to the original */
  function sizes(url, wanted) {
    const m = url.match(/^(.*?)(-scaled)?\.(png|jpe?g|webp)$/i);
    if (!m) return [url];
    return [...wanted.map(w => `${m[1]}-${w}x${w}.${m[3]}`), url];
  }
  const SIZES = { card: [1024], big: [1024], small: [300, 1024] };
  function imgTag(url, alt, cls = "", kind = "card", eager = false) {
    const list = sizes(url, SIZES[kind]);
    return `<img class="${cls}" src="${list[0]}" data-fb='${JSON.stringify(list.slice(1))}' alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  // global fallback handler for every product image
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
    const pattern = word.endsWith(" منقوش"); if (pattern) word = word.replace(/ منقوش$/, "");
    if (word === "هافانا" || word === "بني هافانا") return { bg: TORT };
    const c = HEX[word] || "#999";
    if (striped) return { bg: `repeating-linear-gradient(135deg,${c} 0 3px,#d9d9d9 3px 6px)` };
    if (clear) return { bg: c, clear: true };
    return { bg: c, clear: word === "شفاف" };
  }
  function swatchStyle(colour) {
    let parts, mode = "split";
    if (colour.includes("متدرج إلى")) { parts = colour.split("متدرج إلى"); mode = "fade"; }
    else parts = colour.split(/ و(?=\S)/);
    const p = parts.map(paintOne);
    if (p.length === 1) return `background:${p[0].bg}` + (p[0].clear ? ";--clear:1" : "");
    const a = p[0].bg.startsWith("#") ? p[0].bg : "#5a3216", b = p[1].bg.startsWith("#") ? p[1].bg : "#5a3216";
    if (p[0].bg === TORT || p[1].bg === TORT) return `background:linear-gradient(180deg,${a} 50%,transparent 50%),${TORT}`;
    return mode === "fade" ? `background:linear-gradient(180deg,${a},${b})` : `background:linear-gradient(135deg,${a} 50%,${b} 50%)`;
  }
  const swatches = (p, active, size = "sm") => `
    <div class="swatches swatches--${size}" role="radiogroup" aria-label="الألوان">
      ${p.variants.map(v => `<button class="sw" role="radio" aria-checked="${v.code === active}" aria-label="${esc(v.color)}" title="${esc(v.color)} · ${esc(v.code)}" data-code="${esc(v.code)}"><i style="${swatchStyle(v.color)}"></i></button>`).join("")}
    </div>`;

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("vh_" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vh_" + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  let cart = store.get("cart", []).filter(i => byId[i.id]);
  let tray = store.get("tray", []).filter(i => byId[i.id]);
  const saveCart = () => { store.set("cart", cart); renderCartBits(); };
  const saveTray = () => { store.set("tray", tray); renderTrayBits(); };

  /* ---------------- pixel ---------------- */
  if (S.metaPixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", S.metaPixelId); fbq("track", "PageView");
  }
  const track = (ev, data) => { try { window.fbq && fbq("track", ev, { currency: "EGP", ...data }); } catch { } };

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(html) {
    const t = $("#toast"); t.innerHTML = html; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------------- cart ---------------- */
  function addToCart(id, code, qty = 1, open = false) {
    const p = byId[id]; const v = variant(p, code);
    const line = cart.find(i => i.id === id && i.code === v.code);
    line ? line.qty = Math.min(line.qty + qty, 10) : cart.push({ id, code: v.code, qty });
    saveCart();
    track("AddToCart", { value: p.price * qty, content_ids: [id + "-" + v.code], content_type: "product" });
    $("#cartBtn").classList.remove("bump"); void $("#cartBtn").offsetWidth; $("#cartBtn").classList.add("bump");
    if (open) openCart();
    else toast(`<span>اتضافت للسلة: ${esc(p.model)} · ${esc(v.color)}</span><button class="toast__act" data-open-cart>عرض السلة</button>`);
  }
  const cartTotal = items => items.reduce((s, i) => s + byId[i.id].price * i.qty, 0);
  const cartWas = items => items.reduce((s, i) => s + byId[i.id].was * i.qty, 0);
  const cartQty = () => cart.reduce((s, i) => s + i.qty, 0);

  function renderCartBits() {
    const n = cartQty(), b = $("#cartCount");
    b.textContent = n; b.hidden = !n;
    const body = $("#cartBody"), foot = $("#cartFoot");
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><p>السلة فاضية.</p><a class="btn btn--ghost" href="#/shop" data-close>تصفّح النظارات</a></div>`;
      foot.innerHTML = ""; return;
    }
    body.innerHTML = cart.map((i, idx) => {
      const p = byId[i.id], v = variant(p, i.code);
      return `<div class="line">
        <a class="line__img" href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" data-close>${imgTag(v.img[0], p.model, "", "small")}</a>
        <div class="line__info">
          <a href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" data-close class="line__name">${esc(title(p))}</a>
          <span class="line__meta">${esc(p.model)} · ${esc(v.color)}</span>
          <div class="line__row">
            <div class="qty" data-idx="${idx}"><button data-q="-1" aria-label="أقل">−</button><span>${i.qty}</span><button data-q="1" aria-label="أكتر">+</button></div>
            <span class="line__price">${money(p.price * i.qty)}</span>
          </div>
        </div>
        <button class="line__rm" data-rm="${idx}" aria-label="حذف">×</button>
      </div>`;
    }).join("");
    const save = cartWas(cart) - cartTotal(cart);
    foot.innerHTML = `
      <div class="sum-row"><span>الإجمالي</span><strong>${money(cartTotal(cart))}</strong></div>
      ${save > 0 ? `<div class="sum-save">وفّرت ${money(save)}</div>` : ""}
      <a class="btn btn--gold btn--block" href="#/checkout" data-close>إتمام الطلب</a>
      <p class="drawer__note">الدفع عند الاستلام · الشحن لكل المحافظات</p>`;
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
  const inTray = (id, code) => tray.some(t => t.id === id && t.code === code);
  function toggleTray(id, code) {
    const p = byId[id], v = variant(p, code);
    if (inTray(id, v.code)) { tray = tray.filter(t => !(t.id === id && t.code === v.code)); saveTray(); return false; }
    if (tray.length >= S.tryHome.maxFrames) { toast(`تقدر تختار ${S.tryHome.maxFrames} نظارات بس للتجربة المنزلية. شيل واحدة الأول.`); return null; }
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
      const slots = Array.from({ length: S.tryHome.maxFrames }, (_, k) => {
        const t = tray[k]; if (!t) return `<span class="slot"></span>`;
        const p = byId[t.id], v = variant(p, t.code);
        return `<span class="slot slot--full">${imgTag(v.img[0], p.model, "", "small")}</span>`;
      }).join("");
      el.innerHTML = `<div class="try-tray__in">
        <div class="try-tray__txt"><strong>التجربة المنزلية</strong><span>${tray.length} من ${S.tryHome.maxFrames} نظارات</span></div>
        <div class="try-tray__slots">${slots}</div>
        <a class="btn btn--gold btn--sm" href="#/try-home">احجز التجربة</a></div>`;
      el.hidden = false; document.body.classList.add("has-tray");
    }
    // sync any visible try buttons
    $$("[data-try]").forEach(btn => {
      const card = btn.closest("[data-id]");
      const on = inTray(card.dataset.id, card.dataset.code);
      btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on);
      if (btn.dataset.label) btn.querySelector("span").textContent = on ? "في قائمة التجربة ✓" : "جرّبها في البيت";
    });
  }

  /* ---------------- product card ---------------- */
  const tryIcon = `<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><circle cx="9.5" cy="15" r="1.6"/><circle cx="14.5" cy="15" r="1.6"/><path d="M11.1 15h1.8"/></svg>`;
  function card(p, eager = false) {
    const v = p.variants[0];
    return `<article class="card" data-id="${p.id}" data-code="${esc(v.code)}">
      <a class="card__media" href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" aria-label="${esc(title(p) + " " + p.model)}">
        ${imgTag(v.img[0], `${title(p)} ${p.model} ${v.color}`, "card__img", "card", eager)}
        ${v.img[1] ? imgTag(v.img[1], "", "card__img2") : ""}
        <span class="tag" dir="ltr">-${pct(p)}%</span>
        ${p.best ? `<span class="tag tag--dark">الأكثر مبيعًا</span>` : ""}
      </a>
      <button class="card__try" data-try aria-pressed="false" aria-label="أضف للتجربة المنزلية" title="جرّبها في البيت">${tryIcon}</button>
      ${swatches(p, v.code)}
      <div class="card__info">
        <a href="#/p/${p.id}?c=${encodeURIComponent(v.code)}" class="card__title">${esc(title(p))}</a>
        <div class="card__model"><span>${esc(p.model)}</span> · <span class="card__colour">${esc(v.color)}</span>${p.variants.length > 1 ? ` <em>· ${p.variants.length} ألوان</em>` : ""}</div>
        <div class="price"><strong>${money(p.price)}</strong><s>${money(p.was)}</s></div>
      </div>
      <button class="card__add" data-add>أضف للسلة</button>
    </article>`;
  }
  const grid = (list, eagerN = 0) => `<div class="grid">${list.map((p, i) => card(p, i < eagerN)).join("")}</div>`;

  function selectCardVariant(cardEl, code) {
    const p = byId[cardEl.dataset.id], v = variant(p, code);
    cardEl.dataset.code = v.code;
    setImg($(".card__img", cardEl), v.img[0]);
    const i2 = $(".card__img2", cardEl);
    if (i2) v.img[1] ? (setImg(i2, v.img[1]), i2.hidden = false) : (i2.hidden = true);
    $(".card__img", cardEl).alt = `${title(p)} ${p.model} ${v.color}`;
    $(".card__colour", cardEl).textContent = v.color;
    $$("a[href^='#/p/']", cardEl).forEach(a => a.href = `#/p/${p.id}?c=${encodeURIComponent(v.code)}`);
    $$(".sw", cardEl).forEach(s => s.setAttribute("aria-checked", s.dataset.code === v.code));
    renderTrayBits();
  }

  /* ---------------- description ---------------- */
  const SHAPE_COPY = {
    square: "خطوط واضحة وحضور قوي؛ بتدي ملامح الوش تحديد وثقة، ومناسبة جدًا للوش الدائري والبيضاوي.",
    round: "إطار دائري ناعم بلمسة ريترو؛ بيوازن الوش المربع والطويل ويدي إطلالة هادية وراقية.",
    cat: "زوايا مرفوعة لفوق بتبرز العينين وتدي لمسة أنوثة وجرأة؛ اختيار مثالي للوش البيضاوي وشكل القلب.",
    aviator: "التصميم الأيقوني الخالد؛ خفيف وكلاسيك وبيليق على أغلب أشكال الوش.",
    rect: "خطوط مستطيلة عملية وراقية؛ مناسبة للشغل واليوم الطويل، وبتليق على الوش الدائري والبيضاوي.",
    hex: "زوايا هندسية مختلفة بتلفت النظر من غير مبالغة؛ لمسة موضة واثقة.",
    metal: "إطار معدن كامل رفيع وخفيف؛ شكل نضيف وأنيق يعيش معاك سنين.",
    rimless: "من غير إطار حوالين العدسة؛ أخف إحساس على الوش وشكل شيك جدًا.",
    classic: "تصميم كلاسيك متوازن يناسب أغلب أشكال الوش ويتلبس مع أي ستايل."
  };
  const TYPE_COPY = {
    sun: "نظارة شمس من مجموعة Zercon بتشطيب أنيق، تكمّل لبسك في الشغل والسفر والخروج.",
    optical: "إطار طبي من مجموعة Zercon، تقدر تركّب عليه عدسات طبية بمقاسك؛ بعد الطلب ابعت لنا الروشتة على واتساب ونأكد معاك نوع العدسات وسعرها."
  };

  /* ---------------- views ---------------- */
  const sectionHead = (eyebrow, h, link) => `<div class="sec-head"><div><span class="eyebrow">${eyebrow}</span><h2>${h}</h2></div>${link ? `<a class="link-arrow" href="${link[1]}">${link[0]}</a>` : ""}</div>`;

  function viewHome() {
    const best = P.filter(p => p.best).slice(0, 8);
    const hero = byId["es-3709"] || P[0];
    const newSun = P.filter(p => p.type === "sun" && p.model.startsWith("ES")).slice(0, 8);
    const optical = P.filter(p => p.type === "optical" && p.variants.length > 1).slice(0, 8);
    const pick = id => byId[id] ? byId[id].variants[0].img[0] : P[0].variants[0].img[0];
    return `
    <section class="hero">
      <div class="hero__text">
        <span class="eyebrow">مجموعة الشتاء ٢٠٢٦</span>
        <h1>نظارتك<br><em>بتتكلم عنك.</em></h1>
        <p>إطارات طبية ونظارات شمس بتصميمات راقية وألوان متعددة. اختار، جرّب في البيت، وادفع عند الاستلام.</p>
        <div class="hero__cta">
          <a class="btn btn--gold" href="#/shop">تسوّق المجموعة</a>
          <a class="btn btn--line" href="#/try-home">جرّب ٥ نظارات في البيت</a>
        </div>
        <div class="hero__offer"><b>${esc(S.offerLabel)}</b><span>السعر بعد الخصم ظاهر على كل نظارة</span></div>
      </div>
      <div class="hero__visual">
        <div class="hero__ring"></div>
        ${imgTag(hero.variants[0].img[0], "نظارة شمس أفييتور من Vision Hub", "hero__img", "big", true)}
        <div class="hero__chip"><span>${esc(hero.model)}</span><b>${money(hero.price)}</b></div>
      </div>
    </section>

    <section class="trust">
      <div><b>الدفع عند الاستلام</b><span>ادفع لما النظارة توصلك</span></div>
      <div><b>تجربة منزلية</b><span>لحد ${S.tryHome.maxFrames} نظارات · ${S.tryHome.fee} ج.م</span></div>
      <div><b>عدسات طبية بمقاسك</b><span>ابعت الروشتة ونجهزها</span></div>
      <div><b>فرعنا</b><span>${esc(S.address)}</span></div>
    </section>

    <section class="wrap">
      <div class="cats">
        <a class="cat" href="#/shop?type=optical">${imgTag(pick("es-3d-9012"), "نظارات طبية")}<span><small>إطارات</small>نظارات طبية</span></a>
        <a class="cat" href="#/shop?type=sun">${imgTag(pick("es-3707"), "نظارات شمسية")}<span><small>صيف وشتا</small>نظارات شمسية</span></a>
        <a class="cat" href="#/shop?gender=w">${imgTag(pick("es-2706"), "حريمي")}<span><small>لها</small>حريمي</span></a>
        <a class="cat" href="#/shop?gender=m">${imgTag(pick("an1017"), "رجالي")}<span><small>له</small>رجالي</span></a>
      </div>
    </section>

    <section class="wrap">
      ${sectionHead("الأكثر طلبًا", "اختيارات عملائنا", ["عرض الكل", "#/shop?sort=best"])}
      <div class="best-grid">${grid(best, 4)}</div>
    </section>

    <section class="offer-band">
      <div class="offer-band__in">
        <span class="eyebrow eyebrow--light">عرض لفترة محدودة</span>
        <h2>${esc(S.offerLabel)}</h2>
        <p>طبية وشمسية، كل الموديلات وكل الألوان. السعر اللي تشوفه هو السعر النهائي للإطار.</p>
        <a class="btn btn--gold" href="#/offers">شوف العروض</a>
      </div>
    </section>

    <section class="wrap">
      ${sectionHead("جديد", "نظارات شمس وصلت حالًا", ["كل الشمسية", "#/shop?type=sun"])}
      ${grid(newSun)}
    </section>

    <section class="try-feature">
      <div class="try-feature__text">
        <span class="eyebrow">خدمة حصرية</span>
        <h2>جرّب في البيت<br><em>قبل ما تقرر.</em></h2>
        <ol class="steps">
          <li><b>اختار لحد ${S.tryHome.maxFrames} نظارات</b><span>دوس على علامة البيت على أي نظارة.</span></li>
          <li><b>بنوصلهم لحد عندك</b><span>جرّبهم براحتك قدام المراية ومع أهلك.</span></li>
          <li><b>خلّي اللي عجبتك بس</b><span>بتدفع تمنها + ${S.tryHome.fee} ج.م رسوم الخدمة، والباقي يرجع مع المندوب.</span></li>
        </ol>
        <a class="btn btn--dark" href="#/try-home">ابدأ التجربة المنزلية</a>
      </div>
      <div class="try-feature__art">
        ${["es-3404", "sa815", "an2002", "es-3d-10188", "es-3707"].filter(id => byId[id]).map(id => `<div>${imgTag(byId[id].variants[0].img[0], "")}</div>`).join("")}
      </div>
    </section>

    <section class="wrap">
      ${sectionHead("إطارات طبية", "بألوان تختار منها", ["كل الطبية", "#/shop?type=optical"])}
      ${grid(optical)}
    </section>

    <section class="wrap shapes-sec">
      ${sectionHead("دوّر بالشكل", "إيه الشكل اللي يليق عليك؟")}
      <div class="shape-chips">
        ${Object.entries(SHAPES).map(([k, v]) => `<a href="#/shop?shape=${k}">${v}</a>`).join("")}
      </div>
    </section>`;
  }

  function parseQuery(q) { return Object.fromEntries(new URLSearchParams(q || "")); }
  function filterList(f) {
    let list = P.slice();
    if (f.type) list = list.filter(p => p.type === f.type);
    if (f.gender === "w") list = list.filter(p => p.gender !== "m");
    if (f.gender === "m") list = list.filter(p => p.gender !== "w");
    if (f.shape) list = list.filter(p => p.shape === f.shape);
    if (f.q) {
      const q = f.q.trim().toLowerCase().replace(/\s+/g, " ");
      const n = s => s.toLowerCase().replace(/[\s-]+/g, "");
      list = list.filter(p => {
        const hay = [p.model, title(p), SHAPES[p.shape], forWho(p), ...p.variants.map(v => v.color + " " + v.code)].join(" ").toLowerCase();
        return q.split(" ").every(w => hay.includes(w) || n(hay).includes(n(w)));
      });
    }
    if (f.sort === "low") list.sort((a, b) => a.price - b.price);
    else if (f.sort === "high") list.sort((a, b) => b.price - a.price);
    else if (f.sort === "colors") list.sort((a, b) => b.variants.length - a.variants.length);
    else list.sort((a, b) => (b.best - a.best));
    return list;
  }
  function viewShop(f, offers = false) {
    const list = filterList(f);
    const qs = o => "#/" + (offers ? "offers" : "shop") + "?" + new URLSearchParams(Object.fromEntries(Object.entries({ ...f, ...o }).filter(([, v]) => v))).toString();
    const chip = (label, key, val) => `<a class="chip ${(f[key] || "") === val ? "on" : ""}" href="${qs({ [key]: val })}">${label}</a>`;
    let h = "كل النظارات";
    if (f.type) h = f.type === "sun" ? "نظارات شمسية" : "نظارات طبية";
    if (f.gender) h += f.gender === "w" ? " · حريمي" : " · رجالي";
    if (f.shape) h += " · " + SHAPES[f.shape];
    if (f.q) h = `نتائج البحث: “${esc(f.q)}”`;
    return `
    ${offers ? `<section class="offers-hero"><span class="eyebrow eyebrow--light">العروض</span><h1>${esc(S.offerLabel)}</h1><p>الخصم محسوب في السعر اللي قدامك على كل نظارة. السعر القديم مشطوب جنبه.</p></section>` : ""}
    <section class="wrap shop">
      <div class="shop__head">
        <h1 class="page-title">${offers ? "كل العروض" : h}</h1>
        <span class="muted">${list.length} موديل</span>
      </div>
      <div class="filters">
        <div class="chips">${chip("الكل", "type", "")}${chip("طبية", "type", "optical")}${chip("شمسية", "type", "sun")}</div>
        <div class="chips">${chip("الجميع", "gender", "")}${chip("حريمي", "gender", "w")}${chip("رجالي", "gender", "m")}</div>
        <div class="chips chips--scroll">${chip("كل الأشكال", "shape", "")}${Object.entries(SHAPES).map(([k, v]) => chip(v, "shape", k)).join("")}</div>
        <label class="sort">ترتيب
          <select id="sortSel">
            <option value="">الأكثر مبيعًا</option>
            <option value="low" ${f.sort === "low" ? "selected" : ""}>السعر: من الأقل</option>
            <option value="high" ${f.sort === "high" ? "selected" : ""}>السعر: من الأعلى</option>
            <option value="colors" ${f.sort === "colors" ? "selected" : ""}>ألوان أكتر</option>
          </select>
        </label>
      </div>
      ${list.length ? grid(list, 4) : `<div class="empty"><p>مفيش نظارات بالمواصفات دي.</p><a class="btn btn--ghost" href="#/shop">امسح الفلاتر</a></div>`}
    </section>`;
  }

  function viewProduct(id, q) {
    const p = byId[id]; if (!p) return viewNotFound();
    const v = variant(p, q.c);
    track("ViewContent", { value: p.price, content_ids: [p.id + "-" + v.code], content_type: "product" });
    const related = P.filter(x => x.id !== p.id && x.type === p.type && (x.shape === p.shape || x.gender === p.gender)).slice(0, 4);
    return `
    <section class="wrap pdp" data-id="${p.id}" data-code="${esc(v.code)}">
      <nav class="crumbs"><a href="#/">الرئيسية</a><span>/</span><a href="#/shop?type=${p.type}">${p.type === "sun" ? "نظارات شمسية" : "نظارات طبية"}</a><span>/</span><b>${esc(p.model)}</b></nav>
      <div class="pdp__grid">
        <div class="gallery">
          <div class="gallery__main">${imgTag(v.img[0], `${title(p)} ${p.model} ${v.color}`, "gallery__img", "big", true)}<span class="tag" dir="ltr">-${pct(p)}%</span></div>
          <div class="gallery__thumbs">${v.img.map((u, k) => `<button class="thumb ${k ? "" : "on"}" data-img="${k}">${imgTag(u, "", "", "small")}</button>`).join("")}</div>
        </div>
        <div class="pdp__info">
          <span class="eyebrow">Zercon · ${esc(p.model)}</span>
          <h1>${esc(title(p))}</h1>
          <div class="price price--lg"><strong>${money(p.price)}</strong><s>${money(p.was)}</s><span class="save">وفّر ${money(p.was - p.price)}</span></div>
          <div class="pdp__colour"><span>اللون:</span> <b class="pdp__colour-name">${esc(v.color)}</b> <small class="muted">(${p.variants.length} ${p.variants.length > 1 ? "ألوان" : "لون"})</small></div>
          ${swatches(p, v.code, "lg")}
          <p class="pdp__desc">${TYPE_COPY[p.type]} ${SHAPE_COPY[p.shape]}</p>
          <div class="buy">
            <div class="qty qty--lg" id="pdpQty"><button data-pq="-1" aria-label="أقل">−</button><span>1</span><button data-pq="1" aria-label="أكتر">+</button></div>
            <button class="btn btn--line btn--grow" data-pdp-add>أضف للسلة</button>
          </div>
          <button class="btn btn--gold btn--block btn--big" data-buy-now>اشتري الآن · الدفع عند الاستلام</button>
          <button class="btn btn--try btn--block" data-try data-label><span>جرّبها في البيت</span></button>
          <ul class="specs">
            <li><span>الموديل</span><b>${esc(p.model)} · ${esc(v.code)}</b></li>
            <li><span>النوع</span><b>${p.type === "sun" ? "نظارة شمس" : "إطار طبي"}</b></li>
            <li><span>الشكل</span><b>${SHAPES[p.shape]}</b></li>
            <li><span>مناسبة لـ</span><b>${forWho(p)}</b></li>
          </ul>
          <details class="acc" open><summary>الشحن والدفع</summary><p>الشحن لكل محافظات مصر والدفع عند الاستلام. هنكلمك نأكد الطلب والعنوان قبل الشحن.</p></details>
          ${p.type === "optical" ? `<details class="acc"><summary>العدسات الطبية</summary><p>السعر ده للإطار. لو محتاج عدسات بمقاسك ابعت الروشتة على واتساب بعد الطلب ونقولك الأنواع والأسعار قبل التجهيز.</p></details>` : ""}
          <details class="acc"><summary>عايز تشوفها على الطبيعة؟</summary><p>زورنا في ${esc(S.address)}، أو اطلبها ضمن <a href="#/try-home">التجربة المنزلية</a> وجرّبها في بيتك.</p></details>
        </div>
      </div>
    </section>
    ${related.length ? `<section class="wrap">${sectionHead("ممكن تعجبك كمان", "موديلات قريبة")}${grid(related)}</section>` : ""}`;
  }

  const GOVS = ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "مطروح", "شمال سيناء", "جنوب سيناء", "الوادي الجديد"];
  const formFields = (extra = "") => `
    <div class="field"><label for="f_name">الاسم بالكامل</label><input id="f_name" name="name" required autocomplete="name"></div>
    <div class="field"><label for="f_phone">رقم الموبايل</label><input id="f_phone" name="phone" required inputmode="tel" autocomplete="tel" pattern="^(\\+?20|0)?1[0125][0-9]{8}$" placeholder="01xxxxxxxxx"><small class="err">اكتب رقم موبايل مصري صحيح (11 رقم)</small></div>
    <div class="field-row">
      <div class="field"><label for="f_gov">المحافظة</label><select id="f_gov" name="gov" required><option value="">اختار</option>${GOVS.map(g => `<option>${g}</option>`).join("")}</select></div>
      <div class="field"><label for="f_area">المنطقة</label><input id="f_area" name="area" required></div>
    </div>
    <div class="field"><label for="f_addr">العنوان بالتفصيل</label><input id="f_addr" name="address" required placeholder="الشارع، رقم العمارة، الدور، الشقة، علامة مميزة" autocomplete="street-address"></div>
    ${extra}
    <div class="field"><label for="f_notes">ملاحظات (اختياري)</label><textarea id="f_notes" name="notes" rows="2"></textarea></div>`;

  let buyNow = null; // {id, code, qty} — bypasses the cart
  function viewCheckout() {
    const items = buyNow ? [buyNow] : cart;
    if (!items.length) return `<section class="wrap narrow"><div class="empty"><h1 class="page-title">السلة فاضية</h1><a class="btn btn--gold" href="#/shop">تسوّق النظارات</a></div></section>`;
    track("InitiateCheckout", { value: cartTotal(items), num_items: items.reduce((s, i) => s + i.qty, 0) });
    const ship = S.shippingFee && !(S.freeShippingOver && cartTotal(items) >= S.freeShippingOver) ? S.shippingFee : 0;
    return `
    <section class="wrap checkout">
      <h1 class="page-title">إتمام الطلب</h1>
      <div class="checkout__grid">
        <form id="orderForm" class="form" novalidate>
          <h3>بيانات التوصيل</h3>
          ${formFields()}
          <div class="pay"><h3>طريقة الدفع</h3>
            <label class="radio on"><input type="radio" name="pay" value="cod" checked> <span><b>الدفع عند الاستلام</b><small>ادفع كاش للمندوب لما الطلب يوصلك</small></span></label>
          </div>
          <button class="btn btn--gold btn--block btn--big" type="submit">تأكيد الطلب · ${money(cartTotal(items) + ship)}</button>
          <p class="muted small">هنكلمك على الرقم ده عشان نأكد الطلب. هيتفتح واتساب برسالة فيها تفاصيل طلبك، دوس إرسال.</p>
        </form>
        <aside class="summary">
          <h3>طلبك ${buyNow ? `<a class="small" href="#/checkout" data-clear-buynow>(رجوع للسلة)</a>` : ""}</h3>
          ${items.map(i => { const p = byId[i.id], v = variant(p, i.code); return `<div class="sline">${imgTag(v.img[0], p.model, "", "small")}<div><b>${esc(title(p))}</b><span>${esc(p.model)} · ${esc(v.color)} × ${i.qty}</span></div><strong>${money(p.price * i.qty)}</strong></div>`; }).join("")}
          <div class="sum-row"><span>المجموع</span><span>${money(cartTotal(items))}</span></div>
          <div class="sum-row"><span>الشحن</span><span>${ship ? money(ship) : (S.shippingFee ? "مجاني" : "يحدد عند التأكيد")}</span></div>
          <div class="sum-row sum-row--total"><span>الإجمالي</span><strong>${money(cartTotal(items) + ship)}</strong></div>
          <div class="sum-save">وفّرت ${money(cartWas(items) - cartTotal(items))}</div>
        </aside>
      </div>
    </section>`;
  }

  function viewTryHome() {
    const slots = Array.from({ length: S.tryHome.maxFrames }, (_, k) => {
      const t = tray[k];
      if (!t) return `<a class="tslot tslot--empty" href="#/shop"><span>+</span><small>أضف نظارة</small></a>`;
      const p = byId[t.id], v = variant(p, t.code);
      return `<div class="tslot">${imgTag(v.img[0], p.model, "", "small")}<b>${esc(p.model)}</b><small>${esc(v.color)}</small><button data-untray="${k}" aria-label="شيل">×</button></div>`;
    }).join("");
    const suggestions = P.filter(p => p.best && !tray.some(t => t.id === p.id)).slice(0, 8);
    return `
    <section class="try-hero">
      <span class="eyebrow eyebrow--light">التجربة المنزلية</span>
      <h1>اختار لحد ${S.tryHome.maxFrames} نظارات<br><em>وجرّبهم في بيتك.</em></h1>
      <p>بدون أي التزام: بتدفع بس تمن النظارة اللي هتختارها + ${S.tryHome.fee} ج.م رسوم الخدمة. الباقي يرجع مع المندوب.</p>
    </section>
    <section class="wrap narrow">
      <ol class="steps steps--row">
        <li><b>١. اختار</b><span>دوس على علامة البيت على أي نظارة في الموقع.</span></li>
        <li><b>٢. احجز</b><span>اكتب عنوانك ورقمك تحت.</span></li>
        <li><b>٣. جرّب واختار</b><span>المندوب يستناك تختار، وتدفع اللي هتخليه بس.</span></li>
      </ol>
      <h2 class="h-sm">نظاراتك للتجربة (${tray.length}/${S.tryHome.maxFrames})</h2>
      <div class="tslots">${slots}</div>
      ${tray.length ? `
      <form id="tryForm" class="form form--card" novalidate>
        <h3>بيانات الزيارة</h3>
        ${formFields(`<div class="field"><label for="f_time">أنسب وقت للزيارة</label><select id="f_time" name="time"><option>أي وقت</option><option>الصبح (10 – 2)</option><option>بعد الضهر (2 – 6)</option><option>بالليل (6 – 10)</option></select></div>`)}
        <div class="sum-row"><span>رسوم الخدمة</span><strong>${S.tryHome.fee} ج.م</strong></div>
        <button class="btn btn--gold btn--block btn--big" type="submit">احجز التجربة المنزلية</button>
        <p class="muted small">الطلب ده منفصل عن عربة التسوق. هيتفتح واتساب برسالة فيها النظارات اللي اخترتها.</p>
      </form>` : `<div class="empty"><p>لسه مختارتش نظارات للتجربة. دوس على علامة البيت على أي نظارة.</p></div>`}
    </section>
    <section class="wrap">${sectionHead("اقتراحات", "ابدأ بالأكثر طلبًا", ["كل النظارات", "#/shop"])}${grid(suggestions)}</section>`;
  }

  function viewDone(q) {
    return `<section class="wrap narrow done">
      <div class="done__mark">✓</div>
      <h1 class="page-title">${q.k === "try" ? "تم حجز التجربة المنزلية" : "تم استلام طلبك"}</h1>
      <p>رقم الطلب: <b>${esc(q.n || "")}</b></p>
      <p class="muted">لو واتساب ما اتفتحش، <a href="${esc(sessionStorage.getItem("vh_last_wa") || "#")}" target="_blank" rel="noopener">دوس هنا وابعت الرسالة</a>. هنكلمك خلال ساعات العمل لتأكيد ${q.k === "try" ? "ميعاد الزيارة" : "الطلب"}.</p>
      <a class="btn btn--line" href="#/shop">كمّل تسوّق</a>
    </section>`;
  }
  const viewNotFound = () => `<section class="wrap narrow"><div class="empty"><h1 class="page-title">الصفحة مش موجودة</h1><a class="btn btn--gold" href="#/">الرئيسية</a></div></section>`;

  /* ---------------- order submission ---------------- */
  function validate(form) {
    let ok = true;
    $$("input,select", form).forEach(el => {
      const bad = !el.checkValidity();
      el.closest(".field")?.classList.toggle("invalid", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }
  function sendOrder(kind, form, items) {
    const d = Object.fromEntries(new FormData(form));
    const no = "VH-" + Date.now().toString(36).toUpperCase().slice(-6);
    const lines = items.map((i, k) => { const p = byId[i.id], v = variant(p, i.code); return `${k + 1}) ${p.model} – ${v.color} (${v.code})${kind === "order" ? ` × ${i.qty} = ${money(p.price * i.qty)}` : ` – ${money(p.price)}`}`; });
    const total = cartTotal(items);
    const msg = [
      kind === "order" ? `🛍️ طلب جديد من الموقع – ${no}` : `🏠 حجز تجربة منزلية – ${no}`,
      "", ...lines, "",
      kind === "order" ? `الإجمالي: ${money(total)} (الدفع عند الاستلام)` : `رسوم الخدمة: ${S.tryHome.fee} ج.م`,
      "", `الاسم: ${d.name}`, `الموبايل: ${d.phone}`, `العنوان: ${d.gov} – ${d.area} – ${d.address}`,
      d.time ? `وقت الزيارة: ${d.time}` : "", d.notes ? `ملاحظات: ${d.notes}` : ""
    ].filter(x => x !== "").join("\n").replace(/\n\n\n/g, "\n\n");
    const wa = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
    sessionStorage.setItem("vh_last_wa", wa);
    if (S.orderWebhook) {
      fetch(S.orderWebhook, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ no, kind, ...d, items: items.map(i => ({ model: byId[i.id].model, code: i.code, color: variant(byId[i.id], i.code).color, qty: i.qty || 1, price: byId[i.id].price })), total, date: new Date().toISOString() }) }).catch(() => { });
    }
    if (kind === "order") track("Purchase", { value: total, num_items: items.reduce((s, i) => s + i.qty, 0) });
    else track("Lead", { value: S.tryHome.fee });
    window.open(wa, "_blank", "noopener");
    if (kind === "order") { if (buyNow) buyNow = null; else { cart = []; saveCart(); } }
    else { tray = []; saveTray(); }
    location.hash = `#/done?n=${no}&k=${kind === "order" ? "order" : "try"}`;
  }

  /* ---------------- chrome: top bar & footer ---------------- */
  $("#topbar").innerHTML = `<div class="marquee"><span>${esc(S.offerLabel)}</span><i>✦</i><span>الدفع عند الاستلام</span><i>✦</i><span>جرّب لحد ${S.tryHome.maxFrames} نظارات في البيت</span><i>✦</i><span>الشحن لكل المحافظات</span></div>`;
  $("#footer").innerHTML = `
    <div class="footer__in">
      <div class="footer__brand"><a href="#/" class="logo logo--light"><span class="logo__mark">VISION</span><span class="logo__sub">HUB</span></a><p>نظارات طبية وشمسية بتصميمات راقية. اختار لونك وجرّب في بيتك.</p></div>
      <div><h4>تسوّق</h4><a href="#/shop?type=optical">نظارات طبية</a><a href="#/shop?type=sun">نظارات شمسية</a><a href="#/offers">العروض</a><a href="#/try-home">التجربة المنزلية</a></div>
      <div><h4>تواصل معنا</h4><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">واتساب: ${esc(S.phone)}</a><a href="tel:${esc(S.phone)}">اتصل: ${esc(S.phone)}</a><a href="${esc(S.mapsUrl)}" target="_blank" rel="noopener">${esc(S.address)}</a></div>
      <div><h4>تابعنا</h4><a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a><a href="${esc(S.facebook)}" target="_blank" rel="noopener">Facebook</a></div>
    </div>
    <div class="footer__bottom">© ${new Date().getFullYear()} Vision Hub. كل الحقوق محفوظة.</div>`;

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
    else if (parts[0] === "done") html = viewDone(q);
    else html = viewNotFound();
    if (parts[0] !== "checkout" && parts[0] !== "done") buyNow = null;
    app.innerHTML = html;
    closeAll(); $("#search").hidden = true; $("#toast").classList.remove("show");
    $$(".nav a").forEach(a => a.classList.toggle("active", location.hash.startsWith(a.getAttribute("href").split("?")[0]) && a.getAttribute("href") === location.hash));
    renderTrayBits();
    if (!route.first) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    route.first = false;
  }
  route.first = true;
  window.addEventListener("hashchange", route);

  /* ---------------- events (delegated) ---------------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const sw = t.closest(".sw");
    if (sw) {
      e.preventDefault();
      const host = sw.closest("[data-id]");
      if (host.classList.contains("pdp")) {
        const p = byId[host.dataset.id], v = variant(p, sw.dataset.code);
        history.replaceState(null, "", `#/p/${p.id}?c=${encodeURIComponent(v.code)}`);
        host.dataset.code = v.code;
        setImg($(".gallery__img", host), v.img[0], "big");
        $(".gallery__img", host).alt = `${title(p)} ${p.model} ${v.color}`;
        $(".gallery__thumbs", host).innerHTML = v.img.map((u, k) => `<button class="thumb ${k ? "" : "on"}" data-img="${k}">${imgTag(u, "", "", "small")}</button>`).join("");
        $(".pdp__colour-name", host).textContent = v.color;
        $(".specs li b", host).textContent = `${p.model} · ${v.code}`;
        $$(".sw", host).forEach(s => s.setAttribute("aria-checked", s.dataset.code === v.code));
        renderTrayBits();
      } else selectCardVariant(host, sw.dataset.code);
      return;
    }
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
      buyNow = { id: c.dataset.id, code: c.dataset.code, qty: +$("#pdpQty span").textContent };
      location.hash = "#/checkout"; return;
    }
    if (t.closest("[data-clear-buynow]")) { buyNow = null; route(); e.preventDefault(); return; }
    const pq = t.closest("[data-pq]");
    if (pq) { const s = $("#pdpQty span"); s.textContent = Math.max(1, Math.min(10, +s.textContent + +pq.dataset.pq)); return; }
    const tr = t.closest("[data-try]");
    if (tr) {
      e.preventDefault();
      const c = tr.closest("[data-id]"); const r = toggleTray(c.dataset.id, c.dataset.code);
      if (r === true) toast(`اتضافت للتجربة المنزلية (${tray.length}/${S.tryHome.maxFrames})<a class="toast__act" href="#/try-home">احجز</a>`);
      return;
    }
    const un = t.closest("[data-untray]");
    if (un) { tray.splice(+un.dataset.untray, 1); saveTray(); route(); return; }
    const q = t.closest(".qty[data-idx] button");
    if (q) { const i = +q.parentElement.dataset.idx; cart[i].qty += +q.dataset.q; if (cart[i].qty < 1) cart.splice(i, 1); else cart[i].qty = Math.min(cart[i].qty, 10); saveCart(); return; }
    const rm = t.closest("[data-rm]");
    if (rm) { cart.splice(+rm.dataset.rm, 1); saveCart(); return; }
    if (t.closest("[data-open-cart]") || t.closest("#cartBtn")) { openCart(); return; }
    if (t.closest("[data-close]") || t.id === "overlay") { closeAll(); return; }
    if (t.closest("#menuBtn")) { const m = $("#mobileNav"); m.hidden = !m.hidden; return; }
    if (t.closest("#searchBtn")) { const s = $("#search"); s.hidden = !s.hidden; if (!s.hidden) $("#searchInput").focus(); return; }
    if (t.closest("#mobileNav a")) { $("#mobileNav").hidden = true; }
  });
  document.addEventListener("change", e => {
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

  /* header shadow on scroll */
  window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 10), { passive: true });

  renderCartBits();
  route();
})();
