// Pieces more than one screen needs: the header, the price breakdown, the
// toast. The breakdown especially — bag, checkout and the receipt all
// render this same function, so they can't drift apart.

import { money, bagCount, FREE_DELIVERY_AT } from "./store.js";

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let lastCount = bagCount();
export function renderHeader() {
  const count = bagCount();
  const bumped = count > lastCount;
  lastCount = count;
  document.querySelector("#site-header").innerHTML = `
    <div class="truck-border" aria-hidden="true"></div>
    <div class="wrap header-inner">
      <a class="brand" href="#/">
        <span class="brand-mark">Gali No. 5</span>
        <span class="brand-sub">Street food, packed</span>
      </a>
      <div class="header-spacer"></div>
      <a class="bag-button" href="#/bag" aria-label="Your bag, ${count} item${count === 1 ? "" : "s"}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8z"/>
          <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>
        </svg>
        Bag <span class="bag-count ${bumped ? "bump" : ""}">${count}</span>
      </a>
    </div>`;
}

let toastTimer;
export function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

export function priceBreakdown(t, { grandLabel = "Amount payable" } = {}) {
  return `
    <dl class="bill">
      <div><dt>Total MRP</dt><dd>${money(t.totalMrp)}</dd></div>
      <div class="minus"><dt>Discount on MRP</dt><dd>− ${money(t.productDiscount)}</dd></div>
      ${t.couponDiscount ? `<div class="minus"><dt>Coupon ${esc(t.coupon.code)}</dt><dd>− ${money(t.couponDiscount)}</dd></div>` : ""}
      <div><dt>Delivery</dt><dd>${t.deliveryFee ? money(t.deliveryFee) : '<span class="off">FREE</span>'}</dd></div>
      <div class="grand"><dt>${grandLabel}</dt><dd>${money(t.payable)}</dd></div>
    </dl>
    ${t.saved ? `<p class="saving">You're saving ${money(t.saved)} on this dabba</p>` : ""}`;
}

export function freeDeliveryBar(t) {
  if (!t.lines.length) return "";
  const reached = t.deliveryFee === 0;
  const pct = reached ? 100 : Math.min(100, Math.round(((FREE_DELIVERY_AT - t.freeDeliveryGap) / FREE_DELIVERY_AT) * 100));
  return `
    <div class="free-bar">
      <p>${reached
        ? `Delivery's on us — your bag crossed ${money(FREE_DELIVERY_AT)}.`
        : `Add <strong>${money(t.freeDeliveryGap)} more</strong> for free delivery.`}</p>
      <div class="free-track" role="progressbar" aria-valuemin="0" aria-valuemax="${FREE_DELIVERY_AT}"
           aria-valuenow="${FREE_DELIVERY_AT - t.freeDeliveryGap}" aria-label="Progress towards free delivery">
        <div class="free-fill" style="width:${pct}%"></div>
      </div>
    </div>`;
}
