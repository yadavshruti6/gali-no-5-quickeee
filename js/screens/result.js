// Screen 5 — what happened, and the failure path beside it.
//
// The order is kept in sessionStorage so a refresh on the success screen
// doesn't lose the receipt. It holds no payment details beyond a label
// like "Visa card": no number, no CVV, not even the last four digits.

import { money, clearBag } from "../store.js";
import { esc } from "../components.js";

const KEY = "gali-no-5-last-order";
let failure = null;

export function finishOrder(t, methodLabel, address) {
  const now = new Date();
  const delivery = new Date(now);
  delivery.setDate(delivery.getDate() + 3);
  const order = {
    id: "GN5-" + now.getFullYear() + "-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    payable: t.payable, totalMrp: t.totalMrp, productDiscount: t.productDiscount,
    couponDiscount: t.couponDiscount, couponCode: t.coupon?.code || null,
    deliveryFee: t.deliveryFee, method: methodLabel,
    placedAt: now.toISOString(), deliveryBy: delivery.toISOString(),
    city: address.city, pin: address.pin,
    items: t.lines.map((l) => ({
      name: l.product.name, variant: l.variant.label, qty: l.qty, linePrice: l.linePrice,
    })),
  };
  try { sessionStorage.setItem(KEY, JSON.stringify(order)); } catch { /* receipt just won't survive a refresh */ }
  return order;
}

export const failOrder = (t, methodLabel) => { failure = { payable: t.payable, method: methodLabel }; };

const readOrder = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
const longDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const dateTime = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

export function renderSuccess(root) {
  const o = readOrder();
  if (!o) { location.hash = "#/"; return; }
  const colours = ["#b81f26", "#f5a300", "#11634e", "#c20e54"];
  const confetti = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, d = 86 + (i % 3) * 26;
    return `<i style="background:${colours[i % 4]};--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(Math.sin(a) * d)}px;--r:${i * 47}deg"></i>`;
  }).join("");

  root.innerHTML = `
  <div class="wrap screen result">
    <div class="tick-wrap" aria-hidden="true">
      <svg viewBox="0 0 110 110" width="118" height="118">
        <circle class="tick-circle" cx="55" cy="55" r="48" fill="#e6f2ea" stroke="#11634e" stroke-width="4" stroke-linecap="round" transform="rotate(-90 55 55)"/>
        <path class="tick-mark" d="M34 57l14 14 28-30" fill="none" stroke="#11634e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="confetti">${confetti}</span>
    </div>
    <p class="eyebrow">Payment successful</p>
    <h1 style="font-size:clamp(2rem,6vw,3rem)">Your dabba is being packed</h1>
    <p class="muted" style="max-width:46ch;margin:.8rem auto 0">
      ${o.method === "Cash on delivery"
        ? `Keep <strong>${money(o.payable)}</strong> ready — cash or UPI, either's fine when it arrives.`
        : `We've got your <strong>${money(o.payable)}</strong>. The sev goes in last, so it doesn't get crushed.`}
    </p>

    <section class="card receipt" aria-label="Order receipt">
      <h2>Order ${esc(o.id)}</h2>
      <dl class="bill">
        <div><dt>Amount ${o.method === "Cash on delivery" ? "to pay" : "paid"}</dt><dd>${money(o.payable)}</dd></div>
        <div><dt>Payment method</dt><dd>${esc(o.method)}</dd></div>
        <div><dt>Placed</dt><dd>${dateTime(o.placedAt)}</dd></div>
        <div><dt>Delivering to</dt><dd>${esc(o.city)} — ${esc(o.pin)}</dd></div>
        <div><dt>Expected by</dt><dd>${longDate(o.deliveryBy)}</dd></div>
      </dl>
      <h3 style="margin:1.3rem 0 .5rem;font-size:1rem">What's inside</h3>
      <dl class="bill">
        ${o.items.map((i) => `<div><dt>${esc(i.name)}<br><small>${esc(i.variant)} × ${i.qty}</small></dt><dd>${money(i.linePrice)}</dd></div>`).join("")}
        ${o.couponDiscount ? `<div class="minus"><dt>Coupon ${esc(o.couponCode)}</dt><dd>− ${money(o.couponDiscount)}</dd></div>` : ""}
        <div><dt>Delivery</dt><dd>${o.deliveryFee ? money(o.deliveryFee) : "FREE"}</dd></div>
        <div class="grand"><dt>Total</dt><dd>${money(o.payable)}</dd></div>
      </dl>
      <p class="saving">You saved ${money(o.productDiscount + o.couponDiscount)} against MRP of ${money(o.totalMrp)}</p>
    </section>

    <button class="btn btn-chilli" data-continue style="min-width:240px">Continue shopping</button>
    <p class="muted" style="font-size:.9rem">This clears your bag — the receipt above is the record of the order.</p>
  </div>`;

  root.querySelector("[data-continue]").addEventListener("click", () => {
    clearBag();
    location.hash = "#/";
  });
}

export function renderFailure(root) {
  if (!failure) { location.hash = "#/checkout"; return; }
  root.innerHTML = `
  <div class="wrap screen result">
    <div class="tick-wrap" aria-hidden="true">
      <svg viewBox="0 0 110 110" width="118" height="118">
        <circle cx="55" cy="55" r="48" fill="#fdecea" stroke="#b81f26" stroke-width="4"/>
        <path d="M38 38l34 34M72 38L38 72" stroke="#b81f26" stroke-width="7" stroke-linecap="round"/>
      </svg>
    </div>
    <p class="eyebrow">Payment didn't go through</p>
    <h1 style="font-size:clamp(1.9rem,6vw,2.7rem)">Your bank said no</h1>
    <p class="muted" style="max-width:48ch;margin:.8rem auto 0">
      The ${esc(failure.method)} payment of <strong>${money(failure.payable)}</strong> was declined,
      so nothing was charged and your bag is exactly as you left it. This usually means a wrong
      UPI PIN, a limit, or a bank having a quiet afternoon.
    </p>
    <div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap;margin-top:1.8rem">
      <a class="btn btn-chilli" href="#/checkout">Try paying again</a>
      <a class="btn btn-ghost" href="#/bag">Back to your bag</a>
    </div>
  </div>`;
}
