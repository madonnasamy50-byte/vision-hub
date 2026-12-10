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
  offerLabelEn: "20% off all eyewear",
  offerLabel: "خصم 20% على كل النظارات",   // shown in the top bar and on the offers page
  shippingFee: 0,                    // 0 = "يحدد عند تأكيد الطلب". Put a number (e.g. 60) to add it to the total.
  freeShippingOver: 0,               // e.g. 3000 → free shipping above 3000. 0 = off.

  tryHome: {
    maxFrames: 5,                    // how many frames a customer can pick for home try-on
    fee: 150                         // service fee in EGP
  },

  // Videos on the home page: Google Drive file IDs (the part after /d/ in the link).
  // Each file must be shared as "Anyone with the link".
  videos: [
    "1Idk3k8hTs7ki42pffWgf--8N-lsP67br",
    "1m3TLxVb58_WX8DJK2oizeOts5Z41JErR",
    "13Pkh9BKqRpvOiL3TClZzHduvxNjq0kUC"
  ],

  // "Visit our store" video (how to reach the branch) — Google Drive file ID.
  storeVideo: "1M920RS9PLAl_ONGoE-JfEnoHy5rHeGYU",

  // Optional: Google Apps Script web-app URL that saves every order into a Google Sheet.
  // Leave empty to send orders by WhatsApp only.
  orderWebhook: "",

  // Optional: Meta (Facebook) Pixel ID — fires ViewContent, AddToCart, InitiateCheckout, Purchase, Lead.
  metaPixelId: ""
};
