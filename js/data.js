// All the mock data lives here, and only here.
// Screens never hard-code a product or a coupon; they read these arrays.
// Prices are whole rupees. That keeps the money maths exact, with no
// floating-point rounding surprises to explain away.

export const CATEGORIES = ["All", "Namkeen", "Makhana & puffs", "Chips & crisps", "Mithai & sweet"];

// Each product carries its own colours and a motif name. The artwork in
// art.js turns those into a packet illustration, so the shop needs no
// image files and nothing is hotlinked from anywhere else.
export const PRODUCTS = [
  {
    id: "chandni-chaat-mix", brand: "Purani Dilli Co.", name: "Chandni Chowk Chaat Mix",
    category: "Namkeen", spice: 2, rating: 4.8, tag: "Bestseller",
    blurb: "Papdi shards, aloo laccha and that imli tang you get standing at the thela.",
    colours: ["#f7c948", "#c1272d", "#146b54"], motif: "chilli",
    variants: [
      { id: "200g", label: "200 g pouch", price: 199, mrp: 260 },
      { id: "500g", label: "500 g jar", price: 429, mrp: 599 },
      { id: "1kg", label: "1 kg family dabba", price: 749, mrp: 1099 },
    ],
  },
  {
    id: "kala-namak-makhana", brand: "Mithila Farms", name: "Kala Namak Makhana",
    category: "Makhana & puffs", spice: 1, rating: 4.7, tag: "",
    blurb: "Fox nuts roasted in ghee with black salt and a whisper of black pepper.",
    colours: ["#fdf0d5", "#146b54", "#f5a300"], motif: "lotus",
    variants: [
      { id: "100g", label: "100 g pouch", price: 249, mrp: 325 },
      { id: "250g", label: "250 g jar", price: 549, mrp: 749 },
    ],
  },
  {
    id: "kolkata-jhal-muri", brand: "Howrah Bridge Foods", name: "Jhal Muri, Train-Wala Style",
    category: "Namkeen", spice: 3, rating: 4.6, tag: "Extra jhal",
    blurb: "Mustard oil, green chilli and chanachur. Shaken, never stirred, just like on the local.",
    colours: ["#f5a300", "#1d140e", "#c1272d"], motif: "chilli",
    variants: [
      { id: "180g", label: "180 g pouch", price: 149, mrp: 199 },
      { id: "450g", label: "450 g tin", price: 329, mrp: 459 },
    ],
  },
  {
    id: "indore-sev", brand: "Sarafa Bazaar", name: "Indore Laung Sev",
    category: "Namkeen", spice: 2, rating: 4.9, tag: "",
    blurb: "Clove-kissed sev from the night bazaar. Put it on poha, or don't pretend you will.",
    colours: ["#ffe3b3", "#d81159", "#1d140e"], motif: "sun",
    variants: [
      { id: "250g", label: "250 g pouch", price: 179, mrp: 230 },
      { id: "750g", label: "750 g jar", price: 449, mrp: 640 },
    ],
  },
  {
    id: "banarasi-tamatar-chips", brand: "Ghat Kinare", name: "Banarasi Tamatar Chips",
    category: "Chips & crisps", spice: 1, rating: 4.5, tag: "New",
    blurb: "Kettle chips dusted with tamatar chaat masala — sweet first, then the kick arrives.",
    colours: ["#ffd9c0", "#c1272d", "#f5a300"], motif: "sun",
    variants: [
      { id: "130g", label: "130 g pack", price: 129, mrp: 170 },
      { id: "6pack", label: "Pack of 6", price: 649, mrp: 1020 },
    ],
  },
  {
    id: "mysore-banana-chips", brand: "Malabar Coast", name: "Coconut Oil Banana Chips",
    category: "Chips & crisps", spice: 0, rating: 4.8, tag: "",
    blurb: "Raw banana, coconut oil, salt, curry leaf. Four ingredients, no arguments.",
    colours: ["#e8f3d8", "#146b54", "#f7c948"], motif: "leaf",
    variants: [
      { id: "200g", label: "200 g pouch", price: 219, mrp: 280 },
      { id: "500g", label: "500 g tin", price: 479, mrp: 650 },
    ],
  },
  {
    id: "amritsari-papad", brand: "Hall Bazaar", name: "Amritsari Masala Papad",
    category: "Chips & crisps", spice: 3, rating: 4.4, tag: "",
    blurb: "Hand-rolled, sun-dried, and honestly too spicy for most people. You'll manage.",
    colours: ["#fbe3c5", "#8c2f0e", "#c1272d"], motif: "chilli",
    variants: [
      { id: "200g", label: "200 g (12 papad)", price: 159, mrp: 210 },
      { id: "500g", label: "500 g (30 papad)", price: 349, mrp: 499 },
    ],
  },
  {
    id: "pudina-makhana", brand: "Mithila Farms", name: "Pudina Pudina Makhana",
    category: "Makhana & puffs", spice: 1, rating: 4.6, tag: "",
    blurb: "Mint and amchur, so it tastes like the green chutney everyone fights over.",
    colours: ["#d9efdd", "#0f5c46", "#d81159"], motif: "leaf",
    variants: [
      { id: "100g", label: "100 g pouch", price: 259, mrp: 340 },
      { id: "250g", label: "250 g jar", price: 569, mrp: 799 },
    ],
  },
  {
    id: "cheese-bhel-puffs", brand: "Chowpatty & Sons", name: "Bhel Puri Puffs",
    category: "Makhana & puffs", spice: 2, rating: 4.3, tag: "Kids steal these",
    blurb: "Bhel flavours on a jowar puff. No soggy murmura, no chutney on your shirt.",
    colours: ["#ffe0ec", "#d81159", "#146b54"], motif: "star",
    variants: [
      { id: "90g", label: "90 g pack", price: 99, mrp: 140 },
      { id: "8pack", label: "Pack of 8", price: 679, mrp: 1120 },
    ],
  },
  {
    id: "lucknowi-namak-pare", brand: "Aminabad Bakery", name: "Ajwain Namak Pare",
    category: "Namkeen", spice: 0, rating: 4.7, tag: "",
    blurb: "Flaky, carom-seeded, made for chai. Nani would approve, then hide the dabba.",
    colours: ["#f7ead2", "#7a4a12", "#146b54"], motif: "star",
    variants: [
      { id: "300g", label: "300 g jar", price: 229, mrp: 300 },
      { id: "800g", label: "800 g dabba", price: 529, mrp: 760 },
    ],
  },
  {
    id: "agra-petha", brand: "Panchhi Gali", name: "Kesar Angoori Petha",
    category: "Mithai & sweet", spice: 0, rating: 4.6, tag: "",
    blurb: "Bite-size petha with saffron, the way you buy it at Agra Cantt five minutes before the train.",
    colours: ["#fff3cf", "#f5a300", "#c1272d"], motif: "sun",
    variants: [
      { id: "400g", label: "400 g box", price: 299, mrp: 399 },
      { id: "1kg", label: "1 kg box", price: 649, mrp: 899 },
    ],
  },
  {
    id: "mysore-pak", brand: "Devaraja Market", name: "Ghee Mysore Pak",
    category: "Mithai & sweet", spice: 0, rating: 4.9, tag: "Melts, honestly",
    blurb: "Soft-set, ghee-heavy, cut thick. One piece is a plan; three is what happens.",
    colours: ["#ffe9b8", "#8c2f0e", "#f5a300"], motif: "lotus",
    variants: [
      { id: "250g", label: "250 g box", price: 379, mrp: 475 },
      { id: "500g", label: "500 g box", price: 699, mrp: 950 },
    ],
  },
  {
    id: "til-gajak", brand: "Morena Mandi", name: "Til Gajak, Jaggery",
    category: "Mithai & sweet", spice: 0, rating: 4.5, tag: "Winter only",
    blurb: "Sesame and gur, pounded till it flakes. Winter in a tin, basically.",
    colours: ["#f3e2c7", "#5c3a10", "#d81159"], motif: "star",
    variants: [
      { id: "250g", label: "250 g tin", price: 269, mrp: 350 },
      { id: "600g", label: "600 g tin", price: 579, mrp: 820 },
    ],
  },
  {
    id: "shaadi-dabba", brand: "Gali No. 5", name: "The Shaadi-Wala Dabba",
    category: "Mithai & sweet", spice: 1, rating: 5.0, tag: "Gifting",
    blurb: "Twelve things in a hand-painted tin: sev, petha, makhana, gajak and the good papad.",
    colours: ["#f7c948", "#d81159", "#146b54"], motif: "lotus",
    variants: [
      { id: "classic", label: "Classic tin · 1.8 kg", price: 1299, mrp: 1899 },
      { id: "grand", label: "Grand tin · 3.5 kg", price: 2499, mrp: 3599 },
    ],
  },
  {
    id: "office-pantry", brand: "Gali No. 5", name: "Office Pantry Crate",
    category: "Namkeen", spice: 2, rating: 4.7, tag: "Bulk",
    blurb: "Forty single-serve pouches for the 4 p.m. slump. HR will take the credit; let them.",
    colours: ["#e2ecff", "#1d3a8a", "#f5a300"], motif: "star",
    variants: [
      { id: "40", label: "40 pouches", price: 1899, mrp: 2600 },
      { id: "100", label: "100 pouches", price: 4199, mrp: 6500 },
    ],
  },
];

// Two shapes of coupon, because the brief asks for both:
//   flat    → a fixed amount off
//   percent → a percentage off, but never more than `cap`
// `minOrder` is checked against the selling-price total, before the coupon.
export const COUPONS = [
  {
    code: "PEHLI50", title: "₹50 off your first dabba",
    description: "A small welcome for new gali-walkers. Works on everything in the shop.",
    kind: "flat", amount: 50, minOrder: 299, expires: "2027-06-30",
  },
  {
    code: "GALI100", title: "₹100 off above ₹599",
    description: "Flat ₹100 off when your bag crosses ₹599, before delivery.",
    kind: "flat", amount: 100, minOrder: 599, expires: "2027-03-31",
  },
  {
    code: "CHAAT20", title: "20% off, up to ₹250",
    description: "Twenty percent off the bag, capped at ₹250. Best on a properly loaded dabba.",
    kind: "percent", percent: 20, cap: 250, minOrder: 999, expires: "2027-02-28",
  },
  {
    code: "MITHAI15", title: "15% off, up to ₹180",
    description: "Fifteen percent off, capped at ₹180. Named for mithai, works on the whole bag.",
    kind: "percent", percent: 15, cap: 180, minOrder: 749, expires: "2027-04-15",
  },
  {
    code: "DABBA500", title: "₹500 off above ₹2,499",
    description: "For gifting season and office pantries. Flat ₹500 off a serious bag.",
    kind: "flat", amount: 500, minOrder: 2499, expires: "2027-01-31",
  },
  {
    code: "MONSOON75", title: "₹75 off, pakoda season",
    description: "Our monsoon offer. The rains left, and so did this one.",
    kind: "flat", amount: 75, minOrder: 399, expires: "2026-11-30",
  },
];

export const SAVED_ADDRESSES = [
  {
    id: "home", label: "Home", name: "Ananya Sharma",
    line: "Flat 4B, Gulab Apartments, MG Road", city: "Bengaluru", pin: "560001",
    phone: "98••• ••210",
  },
  {
    id: "office", label: "Office", name: "Ananya Sharma",
    line: "3rd floor, Tower B, Manyata Tech Park", city: "Bengaluru", pin: "560045",
    phone: "98••• ••210",
  },
];

export const BANKS_QUICK = ["HDFC Bank", "SBI", "ICICI Bank", "Axis Bank", "Kotak"];
export const BANKS_ALL = [
  "HDFC Bank", "SBI", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank",
  "Bank of Baroda", "Punjab National Bank", "Canara Bank", "Union Bank of India",
  "IDFC FIRST Bank", "Yes Bank", "IndusInd Bank", "Federal Bank",
  "Bank of India", "Indian Bank", "AU Small Finance Bank",
];

export const UPI_APPS = ["Google Pay", "PhonePe", "Paytm", "BHIM"];

export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const couponByCode = (code) =>
  COUPONS.find((c) => c.code === String(code || "").trim().toUpperCase());
