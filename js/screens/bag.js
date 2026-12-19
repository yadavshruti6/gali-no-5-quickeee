// Screen 2 — the bag.

import { totals, money, setQty, removeItem, changeVariant, removeCoupon, discountPercent } from "../store.js";
import { packetArt } from "../art.js";
import { esc, priceBreakdown, freeDeliveryBar, toast } from "../components.js";

export function renderBag(root, rerender) {
  const t = totals();

  if (!t.lines.length) {
    root.innerHTML = `
      <div class="wrap screen">
        <a class="back-link" href="#/">← Back to the snacks</a>
        <div class="card empty" style="margin-top:1rem">
          <h2>Your dabba is empty</h2>
          <p>Which, honestly, is a fixable problem. The chaat mix is right there, and delivery turns free once the bag crosses ₹999.</p>
          <a class="btn btn-chilli" href="#/">Browse the snacks</a>
        </div>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="wrap screen">
      <a class="back-link" href="#/">← Keep shopping</a>
      <div class="screen-head" style="margin:.4rem 0 1.4rem">
        <p class="eyebrow">Your dabba</p>
        <h1>${t.lines.reduce((n, l) => n + l.qty, 0)} things, well chosen</h1>
      </div>
      <div class="split">
        <section aria-label="Items in your bag">
          ${t.lines.map(line).join("")}
        </section>
        <aside class="card summary" aria-label="Price breakdown">
          <h2>The bill</h2>
          ${freeDeliveryBar(t)}
          ${t.coupon ? `
            <div class="coupon-applied">
              <span style="flex:1"><strong>${esc(t.coupon.code)}</strong><br>
                <span class="muted">${t.couponProblem ? "No longer applies" : `${esc(t.coupon.title)} · − ${money(t.couponDiscount)}`}</span></span>
              <button class="link-btn" data-remove-coupon>Remove</button>
            </div>
            ${t.couponProblem ? `<p class="error" role="alert" style="margin:-.4rem 0 .9rem">${esc(t.couponProblem)} The discount has come off the bill.</p>` : ""}`
          : `<a class="coupon-link" href="#/coupons"><span>Apply a coupon</span><span aria-hidden="true">→</span></a>`}
          ${t.coupon && !t.couponProblem ? `<a class="coupon-link" href="#/coupons"><span>See other coupons</span><span aria-hidden="true">→</span></a>` : ""}
          ${priceBreakdown(t)}
          <a class="btn btn-chilli btn-block" href="#/checkout">Place order · ${money(t.payable)}</a>
          <p class="muted" style="font-size:.9rem;text-align:center;margin:.7rem 0 0">UPI, card, net banking${t.codAllowed ? " or cash on delivery" : ""}. All mocked.</p>
        </aside>
      </div>
    </div>`;

  root.querySelectorAll("[data-line]").forEach((el) => {
    const [productId, variantId] = el.dataset.line.split("|");
    const qty = Number(el.querySelector("output").textContent);
    el.querySelector("[data-dec]").addEventListener("click", () => { setQty(productId, variantId, qty - 1); rerender(); });
    el.querySelector("[data-inc]").addEventListener("click", () => { setQty(productId, variantId, qty + 1); rerender(); });
    el.querySelector("[data-remove]").addEventListener("click", () => { removeItem(productId, variantId); toast("Removed from your bag"); rerender(); });
    el.querySelector("[data-variant]").addEventListener("change", (e) => {
      changeVariant(productId, variantId, e.target.value); rerender();
    });
  });
  root.querySelector("[data-remove-coupon]")?.addEventListener("click", () => { removeCoupon(); rerender(); });
}

const line = (l) => `
  <article class="card bag-line" data-line="${l.productId}|${l.variantId}">
    <div class="art">${packetArt(l.product, { small: true })}</div>
    <div>
      <p class="brand-name">${esc(l.product.brand)}</p>
      <h2>${esc(l.product.name)}</h2>
      <p class="price-row" style="margin:0">
        <span class="price">${money(l.variant.price)}</span>
        <span class="mrp">${money(l.variant.mrp)}</span>
        <span class="off">${discountPercent(l.variant.price, l.variant.mrp)}% off</span>
      </p>
      <div class="line-controls">
        <label class="visually-hidden" for="v-${l.productId}-${l.variantId}">Pack size for ${esc(l.product.name)}</label>
        <select id="v-${l.productId}-${l.variantId}" data-variant>
          ${l.product.variants.map((v) => `<option value="${v.id}" ${v.id === l.variantId ? "selected" : ""}>${esc(v.label)}</option>`).join("")}
        </select>
        <span class="stepper" role="group" aria-label="Quantity for ${esc(l.product.name)}">
          <button data-dec aria-label="One fewer ${esc(l.product.name)}">−</button>
          <output aria-live="polite">${l.qty}</output>
          <button data-inc aria-label="One more ${esc(l.product.name)}" ${l.qty >= 10 ? "disabled" : ""}>+</button>
        </span>
        <button class="link-btn" data-remove>Remove</button>
        <span class="line-total"><strong>${money(l.linePrice)}</strong>${l.qty > 1 ? `<br><span class="muted">${money(l.variant.price)} each</span>` : ""}</span>
      </div>
      ${l.qty >= 10 ? `<p class="muted" style="font-size:.88rem;margin:.4rem 0 0">Ten's the limit per pack — small batches, remember.</p>` : ""}
    </div>
  </article>`;
