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
  metaPixelId: "1659231412650786"
};
