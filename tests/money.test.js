// Run with:  node --test
// No test framework to install — Node ships one, and the store's totals()
// takes its inputs as arguments exactly so these can call it directly.

import test from "node:test";
import assert from "node:assert/strict";

// The store reads localStorage when it loads. In Node there isn't one, so
// give it a tiny stand-in before importing.
globalThis.localStorage = {
  _d: {}, getItem(k) { return this._d[k] ?? null; },
  setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; },
};
const { totals, money, couponProblem, couponValue, discountPercent } = await import("../js/store.js");
const { couponByCode, PRODUCTS } = await import("../js/data.js");

const TODAY = new Date("2026-12-19T12:00:00");
const item = (productId, variantId, qty = 1) => ({ productId, variantId, qty });
// chaat mix 500g = ₹429 (MRP ₹599) · mysore pak 250g = ₹379 (MRP ₹475)
// bhel puffs 90g = ₹99 · shaadi classic = ₹1,299 · pantry 100 = ₹4,199

test("Indian digit grouping", () => {
  assert.equal(money(99), "₹99");
  assert.equal(money(1299), "₹1,299");
  assert.equal(money(12499), "₹12,499");
  assert.equal(money(123456), "₹1,23,456"); // lakh grouping, not ₹123,456
});

test("discount percentage rounds the way a shopper expects", () => {
  assert.equal(discountPercent(199, 260), 23);
  assert.equal(discountPercent(100, 100), 0);
});

test("an empty bag costs nothing and doesn't charge delivery", () => {
  const t = totals([], null, TODAY);
  assert.deepEqual([t.totalMrp, t.deliveryFee, t.payable, t.freeDeliveryGap], [0, 0, 0, 0]);
});

test("totals add up: MRP, discount, delivery, payable", () => {
  const t = totals([item("chandni-chaat-mix", "500g"), item("mysore-pak", "250g")], null, TODAY);
  assert.equal(t.totalMrp, 599 + 475);
  assert.equal(t.sellingTotal, 429 + 379);
  assert.equal(t.productDiscount, t.totalMrp - t.sellingTotal);
  assert.equal(t.deliveryFee, 49);            // ₹808, short of ₹999
  assert.equal(t.freeDeliveryGap, 999 - 808);
  assert.equal(t.payable, 808 + 49);
});

test("quantity multiplies the line, not the delivery fee", () => {
  const t = totals([item("cheese-bhel-puffs", "90g", 3)], null, TODAY);
  assert.equal(t.sellingTotal, 297);
  assert.equal(t.deliveryFee, 49);
});

test("delivery turns free at ₹999, and the gap is exact below it", () => {
  const free = totals([item("shaadi-dabba", "classic")], null, TODAY); // ₹1,299
  assert.equal(free.deliveryFee, 0);
  assert.equal(free.freeDeliveryGap, 0);
  // 749 + 249 = ₹998, one rupee short
  const nearly = totals([item("chandni-chaat-mix", "1kg"), item("kala-namak-makhana", "100g")], null, TODAY);
  assert.equal(nearly.sellingTotal, 998);
  assert.equal(nearly.deliveryFee, 49);
  assert.equal(nearly.freeDeliveryGap, 1);
});

test("flat coupon comes straight off", () => {
  const t = totals([item("shaadi-dabba", "classic")], "GALI100", TODAY);
  assert.equal(t.couponDiscount, 100);
  assert.equal(t.payable, 1199);
});

test("percentage coupon respects its cap", () => {
  // 20% of ₹4,199 would be ₹839; CHAAT20 caps at ₹250
  assert.equal(couponValue(couponByCode("CHAAT20"), 4199), 250);
  assert.equal(couponValue(couponByCode("CHAAT20"), 1000), 200);
  assert.equal(couponValue(couponByCode("MITHAI15"), 999), 149); // floor, whole rupees
  const t = totals([item("office-pantry", "100")], "CHAAT20", TODAY);
  assert.equal(t.couponDiscount, 250);
});

test("a coupon below its minimum doesn't apply, and says why", () => {
  const t = totals([item("cheese-bhel-puffs", "90g")], "GALI100", TODAY);
  assert.equal(t.couponDiscount, 0);
  assert.match(t.couponProblem, /add ₹500 more/);
});

test("an expired coupon is refused even on a big bag", () => {
  const problem = couponProblem(couponByCode("MONSOON75"), 5000, TODAY);
  assert.match(problem, /expired/);
  assert.equal(totals([item("office-pantry", "100")], "MONSOON75", TODAY).couponDiscount, 0);
});

test("a coupon that stops qualifying drops out of the bill", () => {
  // GALI100 needs ₹599. Shrink the bag under it and the discount must go,
  // rather than lingering because it was valid when it was applied.
  const big = totals([item("mysore-pak", "500g")], "GALI100", TODAY);
  assert.equal(big.couponDiscount, 100);
  const small = totals([item("mysore-pak", "250g")], "GALI100", TODAY);
  assert.equal(small.couponDiscount, 0);
  assert.ok(small.couponProblem);
  assert.equal(small.payable, 379 + 49);
});

test("the coupon can pull a bag back under the free-delivery line", () => {
  // ₹1,299 − ₹500 isn't reachable (DABBA500 needs ₹2,499), so use ₹1,048 − ₹100.
  const t = totals([item("chandni-chaat-mix", "1kg"), item("agra-petha", "400g")], "GALI100", TODAY);
  assert.equal(t.sellingTotal, 1048);
  assert.equal(t.deliveryFee, 49);          // ₹948 after the coupon
  assert.equal(t.freeDeliveryGap, 51);
});

test("cash on delivery only under ₹5,000", () => {
  assert.equal(totals([item("office-pantry", "100")], null, TODAY).codAllowed, true);   // ₹4,199
  assert.equal(totals([item("office-pantry", "100"), item("shaadi-dabba", "classic")], null, TODAY).codAllowed, false); // ₹5,498
  // A coupon can bring a bag back into COD range
  const t = totals([item("office-pantry", "100"), item("mysore-pak", "500g")], "DABBA500", TODAY);
  assert.equal(t.payable, 4199 + 699 - 500);
  assert.equal(t.codAllowed, true);
});

test("every product has variants priced below MRP", () => {
  assert.ok(PRODUCTS.length >= 12);
  for (const p of PRODUCTS) {
    assert.ok(p.variants.length >= 2, p.id);
    for (const v of p.variants) assert.ok(v.price < v.mrp, `${p.id}/${v.id}`);
  }
});
