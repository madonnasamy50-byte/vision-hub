/* ============================================================
   Vision Hub — store settings. Change these values only.
   ============================================================ */
window.STORE = {
  name: "Vision Hub",
  whatsapp: "201063122722",          // WhatsApp number for the contact links (international format, no +)
  phone: "01063122722",
  address: "ذا ماركت مول – التجمع الخامس",
  addressEn: "The Market Mall, Fifth Settlement",
  mapsUrl: "https://maps.app.goo.gl/75T1hSEVFkjeC9WF6",
  facebook: "https://www.facebook.com/share/17psrz6YQB/",
  instagram: "https://www.instagram.com/visionhub.1",

  winter: true,                      // winter mood: falling snow + frosty colours. false = turn it off
  defaultLang: "en",                 // "en" or "ar" — the language a new visitor sees first
  offerPct: 50,                      // the sale % shown on the home banner (prices themselves are in products.js)
  offerLabelEn: "50% off all eyewear",
  offerLabel: "خصم 50% على كل النظارات",   // shown in the top bar and on the offers page
  shippingFee: 0,                    // fallback only — used for a governorate missing from shippingZones below
  // Shipping prices (EGP). Used at checkout AND in Home Try-On. govs = the English governorate names.
  shippingZones: [
    { en: "Greater Cairo", ar: "القاهرة الكبرى", fee: 120, govs: ["Cairo", "Giza", "Qalyubia"] },
    { en: "Delta, Alexandria & Canal", ar: "محافظات الدلتا وبحري", fee: 140,
      govs: ["Alexandria", "Sharqia", "Dakahlia", "Gharbia", "Monufia", "Beheira", "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia", "Suez"] },
    { en: "Upper Egypt", ar: "الصعيد", fee: 160, govs: ["Faiyum", "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan"] },
    // Price list names Hurghada only; Matrouh, Sinai and New Valley follow the same price
    { en: "Hurghada & remote governorates", ar: "الغردقة والمحافظات الحدودية", fee: 200, govs: ["Red Sea", "Matrouh", "North Sinai", "South Sinai", "New Valley"] }
  ],
  freeShippingOver: 0,               // e.g. 3000 → free shipping above 3000. 0 = off.

  tryHome: {
    maxFrames: 5,                    // how many frames a customer can pick for home try-on
    governorates: []                 // [] = all Egypt. To limit it: ["Cairo", "Giza"] (English names)
  },

  // Videos are stored in the GitHub repo (assets/video) and served fast through the jsDelivr CDN.
  // To add a video: put the .mp4 + a .jpg cover in assets/video, push, then add its name below
  // and update the commit id in mediaBase.
  mediaBase: "https://cdn.jsdelivr.net/gh/madonnasamy50-byte/vision-hub@538afcabaf0a8f8384d16ed5202e0ec3c21ad310/assets/video/",
  videos: ["reel-1", "reel-2", "reel-3"],      // home page reels (each needs NAME.mp4 + NAME.jpg)
  storeVideo: "store",                          // "Visit our store" directions video

  // REQUIRED: Google Apps Script web-app URL that saves every order into a Google Sheet.
  // This is the only place orders are sent; if it is empty, orders are lost.
  orderWebhook: "https://script.google.com/macros/s/AKfycbwhBO72Ts1NWN-DKAfZZuH1RA7_2OILVJHZYKGKYxahR8eLIBf17vPe_60Sx_r4wMGZ/exec",

  // Optional: Meta (Facebook) Pixel ID — fires ViewContent, AddToCart, InitiateCheckout, Purchase, Lead.
  metaPixelId: "1659231412650786",

  // Optional: Microsoft Clarity project ID (heatmaps + session recordings). From clarity.microsoft.com →
  // your project → Settings → Setup: the short code after "clarity.ms/tag/". Leave empty to turn it off.
  clarityId: "zxmha7j4ze"
};
