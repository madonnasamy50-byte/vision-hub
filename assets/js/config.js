/* ============================================================
   Vision Hub — store settings. Change these values only.
   ============================================================ */
window.STORE = {
  name: "Vision Hub",
  whatsapp: "201063122722",          // WhatsApp number that receives orders (international format, no +)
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
  shippingFee: 0,                    // fallback only — used for a governorate missing from shippingRates below
  // Shipping price per governorate (EGP). Keys are the English governorate names.
  shippingRates: {
    "Cairo": 100, "Giza": 100,                                                     // القاهرة والجيزة
    "Alexandria": 120, "Qalyubia": 120, "Sharqia": 120, "Dakahlia": 120,           // الإسكندرية والدلتا والقناة
    "Gharbia": 120, "Monufia": 120, "Beheira": 120, "Kafr El Sheikh": 120,
    "Damietta": 120, "Port Said": 120, "Ismailia": 120, "Suez": 120,
    "Faiyum": 135, "Beni Suef": 135, "Minya": 135, "Asyut": 135,                  // الصعيد
    "Sohag": 135, "Qena": 135, "Luxor": 135, "Aswan": 135,
    "Red Sea": 190, "New Valley": 190,                                             // الوادي الجديد والبحر الأحمر
    "Matrouh": 190,                                                                // مطروح والساحل الشمالي
    "North Sinai": 190, "South Sinai": 190                                         // سيناء: not in the price list — set to 190
  },
  freeShippingOver: 0,               // e.g. 3000 → free shipping above 3000. 0 = off.

  tryHome: {
    maxFrames: 5,                    // how many frames a customer can pick for home try-on
    fee: 150,                        // service fee in EGP
    governorates: ["Cairo", "Giza"]  // Home Try-On is offered only here (English names). Empty [] = all Egypt
  },

  // Videos are stored in the GitHub repo (assets/video) and served fast through the jsDelivr CDN.
  // To add a video: put the .mp4 + a .jpg cover in assets/video, push, then add its name below
  // and update the commit id in mediaBase.
  mediaBase: "https://cdn.jsdelivr.net/gh/madonnasamy50-byte/vision-hub@538afcabaf0a8f8384d16ed5202e0ec3c21ad310/assets/video/",
  videos: ["reel-1", "reel-2", "reel-3"],      // home page reels (each needs NAME.mp4 + NAME.jpg)
  storeVideo: "store",                          // "Visit our store" directions video

  // Optional: Google Apps Script web-app URL that saves every order into a Google Sheet.
  // Leave empty to send orders by WhatsApp only.
  orderWebhook: "https://script.google.com/macros/s/AKfycbwhBO72Ts1NWN-DKAfZZuH1RA7_2OILVJHZYKGKYxahR8eLIBf17vPe_60Sx_r4wMGZ/exec",

  // Optional: Meta (Facebook) Pixel ID — fires ViewContent, AddToCart, InitiateCheckout, Purchase, Lead.
  metaPixelId: "1659231412650786",

  // Optional: Microsoft Clarity project ID (heatmaps + session recordings). From clarity.microsoft.com →
  // your project → Settings → Setup: the short code after "clarity.ms/tag/". Leave empty to turn it off.
  clarityId: ""
};
