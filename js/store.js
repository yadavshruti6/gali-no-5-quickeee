// The single source of truth.
//
// Every screen reads the bag, the coupon and the totals from here, and
// nothing else keeps its own copy. That's the whole trick behind "the
// numbers agree on every screen": there is only one place they can come
// from, and totals() is a pure function of the bag plus the coupon.

import { PRODUCTS, COUPONS, productById, couponByCode } from "./data.js";

export const FREE_DELIVERY_AT = 999; // ₹999 or more ships free
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000; // cash on delivery only under ₹5,000
const STORAGE_KEY = "gali-no-5-bag-v1";

// state.items: [{ productId, variantId, qty }] — ids only, never prices.
// Prices always come fresh from data.js, so a stale bag in localStorage
// can never show a price the shop no longer charges.
let state = load() || { items: [], couponCode: null };
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    // Drop anything that no longer exists in the catalogue.
    const items = (saved.items || []).filter((i) => {
      const p = productById(i.productId);
      return p && p.variants.some((v) => v.id === i.variantId) && i.qty > 0;
    });
    return { items, couponCode: couponByCode(saved.couponCode) ? saved.couponCode : null };
  } catch {
    return null; // private mode, corrupted JSON — start with an empty bag
  }
}

function commit() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* storage unavailable; the bag still works for this visit */ }
  listeners.forEach((fn) => fn());
}

export const subscribe = (fn) => listeners.add(fn);
export const getState = () => state;

// ---------- bag actions ----------

export function addToBag(productId, variantId) {
  const existing = state.items.find(
    (i) => i.productId === productId && i.variantId === variantId
  );
  if (existing) existing.qty = Math.min(existing.qty + 1, 10);
  else state.items.push({ productId, variantId, qty: 1 });
  commit();
}

export function setQty(productId, variantId, qty) {
  const item = state.items.find(
    (i) => i.productId === productId && i.variantId === variantId
  );
  if (!item) return;
  if (qty < 1) state.items = state.items.filter((i) => i !== item);
  else item.qty = Math.min(qty, 10);
  commit();
}

export function removeItem(productId, variantId) {
  state.items = state.items.filter(
    (i) => !(i.productId === productId && i.variantId === variantId)
  );
  commit();
}

export function changeVariant(productId, fromVariantId, toVariantId) {
  if (fromVariantId === toVariantId) return;
  const item = state.items.find(
    (i) => i.productId === productId && i.variantId === fromVariantId
  );
  if (!item) return;
  // If the bag already holds the target variant, merge the two lines
  // instead of showing the same product twice.
  const twin = state.items.find(
    (i) => i.productId === productId && i.variantId === toVariantId
  );
  if (twin) {
    twin.qty = Math.min(twin.qty + item.qty, 10);
    state.items = state.items.filter((i) => i !== item);
  } else {
    item.variantId = toVariantId;
  }
  commit();
}

export function applyCoupon(code) {
  state.couponCode = code; // one coupon at a time, by construction
  commit();
}
export function removeCoupon() {
  state.couponCode = null;
  commit();
}
export function clearBag() {
  state = { items: [], couponCode: null };
  commit();
}

// ---------- reading the bag ----------

// Join the stored ids back up with the catalogue.
export function bagLines(items = state.items) {
  return items.map((i) => {
    const product = productById(i.productId);
    const variant = product.variants.find((v) => v.id === i.variantId);
    return { ...i, product, variant, linePrice: variant.price * i.qty, lineMrp: variant.mrp * i.qty };
  });
}

export const bagCount = () => state.items.reduce((n, i) => n + i.qty, 0);

// Why can't this coupon be used on this bag? Returns null when it's fine.
// The coupons screen, the manual-entry box and totals() all ask this one
// function, so they can never disagree about the reason.
export function couponProblem(coupon, sellingTotal, today = new Date()) {
  if (!coupon) return "That code doesn't exist. Check the spelling and try again.";
  const expiry = new Date(coupon.expires + "T23:59:59");
  if (today > expiry) return `This coupon expired on ${formatDate(coupon.expires)}.`;
  if (sellingTotal < coupon.minOrder)
    return `Needs a bag of ${money(coupon.minOrder)} or more — add ${money(coupon.minOrder - sellingTotal)} more.`;
  return null;
}

export function couponValue(coupon, sellingTotal) {
  if (coupon.kind === "flat") return Math.min(coupon.amount, sellingTotal);
  // Percentage, rounded down to whole rupees, then held to the cap.
  return Math.min(Math.floor((sellingTotal * coupon.percent) / 100), coupon.cap);
}

// The one money calculation in the whole app.
// It takes its inputs as arguments (with the live state as the default)
// purely so the tests can call it with bags they've made up.
export function totals(items = state.items, couponCode = state.couponCode, today = new Date()) {
  const lines = bagLines(items);
  const totalMrp = lines.reduce((n, l) => n + l.lineMrp, 0);
  const sellingTotal = lines.reduce((n, l) => n + l.linePrice, 0);
  const productDiscount = totalMrp - sellingTotal;

  const coupon = couponCode ? couponByCode(couponCode) : null;
  // A coupon can stop qualifying after the bag shrinks. Rather than
  // quietly keeping the discount, we drop it to zero and surface the
  // reason, so the bag screen can tell the person what happened.
  const problem = coupon ? couponProblem(coupon, sellingTotal, today) : null;
  const couponDiscount = coupon && !problem ? couponValue(coupon, sellingTotal) : 0;

  const afterCoupon = sellingTotal - couponDiscount;
  const deliveryFee =
    lines.length === 0 ? 0 : afterCoupon >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE;

  return {
    lines, totalMrp, sellingTotal, productDiscount,
    coupon, couponDiscount, couponProblem: problem,
    deliveryFee,
    freeDeliveryGap: lines.length && deliveryFee ? FREE_DELIVERY_AT - afterCoupon : 0,
    payable: afterCoupon + deliveryFee,
    codAllowed: afterCoupon + deliveryFee < COD_LIMIT,
    saved: productDiscount + couponDiscount,
  };
}

// ---------- formatting ----------

// Indian digit grouping: ₹1,299 and ₹12,499, not ₹12,499.00 or 12499.
// Intl already knows the lakh/crore grouping, so we let it do the work.
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const money = (n) => "₹" + inr.format(n);

export const discountPercent = (price, mrp) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

export function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export { PRODUCTS, COUPONS };
