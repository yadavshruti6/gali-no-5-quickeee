// Screen 4 — checkout and payment.
//
// This screen looks different on purpose. The shop can be loud; the moment
// someone types a card number, loud reads as untrustworthy. So the pattern
// goes away, the cards go white, and every label says exactly what it wants.
//
// Nothing typed here is stored. The draft below lives in memory for as long
// as the tab does, purely so switching address doesn't wipe the form, and
// it's cleared the moment a payment finishes.

import { SAVED_ADDRESSES, BANKS_QUICK, BANKS_ALL, UPI_APPS } from "../data.js";
import { totals, money, COD_LIMIT } from "../store.js";
import { esc, priceBreakdown } from "../components.js";
import { packetArt } from "../art.js";
import * as V from "../validation.js";
import { finishOrder, failOrder } from "./result.js";

let addresses = [...SAVED_ADDRESSES];
const draft = {
  method: "upi", upiApp: "Google Pay", upiId: "", bank: "",
  card: "", expiry: "", cvv: "", name: "",
  addressId: "home", pickingAddress: false, addingAddress: false,
};
const touched = new Set();
let processing = false;

export function renderCheckout(root, rerender) {
  const t = totals();
  if (!t.lines.length) { location.hash = "#/bag"; return; }
  if (draft.method === "cod" && !t.codAllowed) draft.method = "upi";
  const address = addresses.find((a) => a.id === draft.addressId) || addresses[0];

  root.innerHTML = `
  <div class="checkout"><div class="wrap">
    <a class="back-link" href="#/bag">← Back to your bag</a>
    <h1 style="font-size:clamp(1.7rem,4vw,2.3rem);margin:.3rem 0 1.4rem">Checkout</h1>
    <div class="split">
      <div>
        <section class="card panel" aria-labelledby="addr-h">
          <h2 id="addr-h"><span class="step-no">1</span> Delivery address</h2>
          ${draft.addingAddress ? addressForm() : `
            <div class="address-card">
              <div style="flex:1">
                <p style="margin:0"><strong>${esc(address.name)}</strong> <span class="address-tag">${esc(address.label)}</span></p>
                <p class="muted" style="margin:.2rem 0 0">${esc(address.line)}, ${esc(address.city)} — ${esc(address.pin)}<br>Phone ${esc(address.phone)}</p>
              </div>
              <button class="btn btn-ghost" data-pick-address aria-expanded="${draft.pickingAddress}">Change</button>
            </div>
            ${draft.pickingAddress ? `
              <div style="margin-top:1rem" role="radiogroup" aria-label="Saved addresses">
                ${addresses.map((a) => `
                  <label class="choice">
                    <input type="radio" name="address" value="${a.id}" ${a.id === draft.addressId ? "checked" : ""} />
                    <span class="choice-body"><span class="choice-title">${esc(a.name)} <span class="address-tag">${esc(a.label)}</span></span>
                    <span class="choice-note">${esc(a.line)}, ${esc(a.city)} — ${esc(a.pin)}</span></span>
                  </label>`).join("")}
                <button class="link-btn" data-add-address style="margin-top:.4rem">+ Add a new address</button>
              </div>` : ""}`}
        </section>

        <section class="card panel" aria-labelledby="pay-h">
          <h2 id="pay-h"><span class="step-no">2</span> How would you like to pay?</h2>
          <div role="radiogroup" aria-label="Payment method">
            ${method("upi", "UPI", "Google Pay, PhonePe, Paytm or any UPI ID", upiForm())}
            ${method("card", "Card", "Visa, Mastercard and RuPay, credit or debit", cardForm())}
            ${method("netbanking", "Net banking", "You'll pick your bank and sign in there", bankForm())}
            ${method("cod", "Cash on delivery",
              t.codAllowed ? `Pay ${money(t.payable)} in cash or by UPI when the dabba arrives`
                           : `Available on orders under ${money(COD_LIMIT)} — this one is ${money(t.payable)}`,
              "", !t.codAllowed)}
          </div>
          <p class="secure-note">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
            <span>This is a demo, so no payment is taken. Card details never leave this tab and are never saved.</span>
          </p>
        </section>
      </div>

      <aside class="card summary" aria-label="Order summary">
        <h2 style="font-family:var(--body);font-weight:800;font-size:1.05rem">Order summary</h2>
        <div class="summary-lines">
          ${t.lines.map((l) => `<div>
            <span class="art">${packetArt(l.product, { small: true })}</span>
            <span style="flex:1">${esc(l.product.name)}<br><span class="muted">${esc(l.variant.label)} × ${l.qty}</span></span>
            <strong>${money(l.linePrice)}</strong></div>`).join("")}
        </div>
        ${priceBreakdown(t)}
        <p class="muted" style="font-size:.9rem;margin:0">Delivering to ${esc(address.city)} — ${esc(address.pin)}</p>
        <div class="pay-bar">
          <details class="pay-details">
            <summary><strong>${money(t.payable)}</strong> <span class="muted">View bill</span></summary>
            <div class="pay-details-body">${priceBreakdown(t)}</div>
          </details>
          <button class="btn btn-chilli btn-block" data-pay></button>
        </div>
      </aside>
    </div>
  </div></div>`;

  wire(root, rerender, t, address);
}

const method = (id, title, note, form, disabled = false) => `
  <div class="choice ${disabled ? "is-disabled" : ""}" data-method="${id}">
    <input type="radio" name="method" id="m-${id}" value="${id}" ${draft.method === id ? "checked" : ""} ${disabled ? "disabled" : ""} />
    <div class="choice-body">
      <label class="choice-title" for="m-${id}">${title}</label>
      <p class="choice-note" style="margin:.1rem 0 0">${note}</p>
      <div class="method-form" data-form="${id}" ${draft.method === id && form ? "" : "hidden"}>${form}</div>
    </div>
  </div>`;

const field = (id, label, attrs = "", hint = "") => `
  <div class="field">
    <label for="${id}">${label}</label>
    <input id="${id}" ${attrs} />
    <p class="error" data-error="${id}" role="alert" hidden></p>
    ${hint}
  </div>`;

const upiForm = () => `
  <div class="pills" role="group" aria-label="UPI app">
    ${UPI_APPS.map((a) => `<button type="button" class="pill" data-upi-app="${a}" aria-pressed="${draft.upiApp === a}">${a}</button>`).join("")}
  </div>
  ${field("upiId", "Your UPI ID", `value="${esc(draft.upiId)}" placeholder="yourname@okaxis" autocomplete="off" inputmode="email" spellcheck="false"`)}
  <p class="hint">Demo tip: any well-formed ID works. Try <strong>fail@upi</strong> to see what a declined payment looks like.</p>`;

const cardForm = () => `
  ${field("card", 'Card number <span class="card-network" data-network></span>',
    `value="${esc(draft.card)}" placeholder="1234 5678 9012 3456" inputmode="numeric" autocomplete="cc-number" spellcheck="false"`)}
  <div class="form-grid two">
    ${field("expiry", "Expiry (MM/YY)", `value="${esc(draft.expiry)}" placeholder="08/28" inputmode="numeric" autocomplete="cc-exp"`)}
    ${field("cvv", "CVV", `value="${esc(draft.cvv)}" placeholder="123" inputmode="numeric" type="password" maxlength="3" autocomplete="cc-csc"`)}
  </div>
  ${field("name", "Name on the card", `value="${esc(draft.name)}" placeholder="ANANYA SHARMA" autocomplete="cc-name"`)}
  <p class="hint">Demo card: <strong>4111 1111 1111 1111</strong>, any future date, any 3-digit CVV.</p>`;

const bankForm = () => `
  <div class="pills" role="group" aria-label="Popular banks">
    ${BANKS_QUICK.map((b) => `<button type="button" class="pill" data-bank="${esc(b)}" aria-pressed="${draft.bank === b}">${esc(b)}</button>`).join("")}
  </div>
  <div class="field">
    <label for="bank">Or choose from all banks</label>
    <select id="bank">
      <option value="">Select your bank</option>
      ${BANKS_ALL.map((b) => `<option ${draft.bank === b ? "selected" : ""}>${esc(b)}</option>`).join("")}
    </select>
  </div>`;

const addressForm = () => `
  <form data-address-form novalidate>
    <div class="form-grid two">
      ${field("a-name", "Full name", 'autocomplete="name"')}
      ${field("a-phone", "Phone (10 digits)", 'inputmode="numeric" autocomplete="tel" maxlength="10"')}
    </div>
    <div style="height:.8rem"></div>
    ${field("a-line", "Flat, building and street", 'autocomplete="street-address"')}
    <div style="height:.8rem"></div>
    <div class="form-grid two">
      ${field("a-city", "City")}
      ${field("a-pin", "PIN code", 'inputmode="numeric" maxlength="6" autocomplete="postal-code"')}
    </div>
    <p class="error" data-address-error role="alert" hidden></p>
    <div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap">
      <button class="btn btn-chilli" type="submit">Save and deliver here</button>
      <button class="btn btn-ghost" type="button" data-cancel-address>Cancel</button>
    </div>
  </form>`;

// Is the chosen method ready to pay? One function, so the button, its label
// and the submit guard can never disagree.
function methodReady(t) {
  switch (draft.method) {
    case "upi": return !V.upiProblem(draft.upiId);
    case "card": return !V.cardNumberProblem(draft.card) && !V.expiryProblem(draft.expiry)
                      && !V.cvvProblem(draft.cvv) && !V.nameProblem(draft.name);
    case "netbanking": return Boolean(draft.bank);
    case "cod": return t.codAllowed;
  }
}

function wire(root, rerender, t, address) {
  const payButton = root.querySelector("[data-pay]");
  const refreshPayButton = () => {
    const ready = methodReady(t);
    payButton.disabled = !ready || processing;
    payButton.innerHTML = processing
      ? `<span class="spinner" aria-hidden="true"></span> Talking to your bank…`
      : draft.method === "cod"
        ? `Place order · ${money(t.payable)} on delivery`
        : `Pay ${money(t.payable)}`;
    payButton.setAttribute("aria-busy", String(processing));
  };

  const showError = (id, problem) => {
    const el = root.querySelector(`[data-error="${id}"]`);
    if (!el) return;
    const show = Boolean(problem && touched.has(id));
    el.hidden = !show; el.textContent = show ? problem : "";
    root.querySelector(`#${id}`)?.setAttribute("aria-invalid", String(show));
  };
  const validateAll = () => {
    showError("upiId", V.upiProblem(draft.upiId));
    showError("card", V.cardNumberProblem(draft.card));
    showError("expiry", V.expiryProblem(draft.expiry));
    showError("cvv", V.cvvProblem(draft.cvv));
    showError("name", V.nameProblem(draft.name));
    const net = root.querySelector("[data-network]");
    if (net) net.textContent = V.cardNetwork(draft.card) ? `· ${V.cardNetwork(draft.card)}` : "";
    refreshPayButton();
  };

  // Typing: format as they go, complain only after they've left the field.
  const bind = (id, key, format = (v) => v) => {
    const input = root.querySelector(`#${id}`);
    if (!input) return;
    input.addEventListener("input", () => { input.value = format(input.value); draft[key] = input.value; validateAll(); });
    input.addEventListener("blur", () => { touched.add(id); validateAll(); });
  };
  bind("upiId", "upiId");
  bind("card", "card", V.groupCardNumber);
  bind("expiry", "expiry", V.formatExpiry);
  bind("cvv", "cvv", (v) => V.digitsOnly(v).slice(0, 3));
  bind("name", "name");

  root.querySelectorAll('input[name="method"]').forEach((radio) =>
    radio.addEventListener("change", () => { draft.method = radio.value; rerender(); }));
  root.querySelectorAll("[data-upi-app]").forEach((b) =>
    b.addEventListener("click", () => { draft.upiApp = b.dataset.upiApp; rerender(); }));
  root.querySelectorAll("[data-bank]").forEach((b) =>
    b.addEventListener("click", () => { draft.bank = b.dataset.bank === "Kotak" ? "Kotak Mahindra Bank" : b.dataset.bank; rerender(); }));
  root.querySelector("#bank")?.addEventListener("change", (e) => { draft.bank = e.target.value; validateAll(); });

  root.querySelector("[data-pick-address]")?.addEventListener("click", () => {
    draft.pickingAddress = !draft.pickingAddress; rerender();
  });
  root.querySelectorAll('input[name="address"]').forEach((r) =>
    r.addEventListener("change", () => { draft.addressId = r.value; draft.pickingAddress = false; rerender(); }));
  root.querySelector("[data-add-address]")?.addEventListener("click", () => { draft.addingAddress = true; rerender(); });
  root.querySelector("[data-cancel-address]")?.addEventListener("click", () => { draft.addingAddress = false; rerender(); });
  root.querySelector("[data-address-form]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const get = (id) => root.querySelector(`#${id}`).value.trim();
    const a = { name: get("a-name"), phone: get("a-phone"), line: get("a-line"), city: get("a-city"), pin: get("a-pin") };
    const problem = !a.name || !a.line || !a.city ? "We need a name, a street address and a city."
      : !/^\d{6}$/.test(a.pin) ? "A PIN code is 6 digits."
      : !/^\d{10}$/.test(a.phone) ? "A phone number is 10 digits, without +91." : "";
    const el = root.querySelector("[data-address-error]");
    if (problem) { el.hidden = false; el.textContent = problem; return; }
    addresses = [...addresses, { ...a, id: `a${addresses.length}`, label: "New", phone: `${a.phone.slice(0,2)}••• ••${a.phone.slice(-3)}` }];
    draft.addressId = addresses.at(-1).id;
    draft.addingAddress = draft.pickingAddress = false;
    rerender();
  });

  payButton.addEventListener("click", () => {
    // The guard matters more than the disabled attribute: a fast double
    // tap, or Enter held down, must not place two orders.
    if (processing || !methodReady(t)) return;
    processing = true;
    root.querySelectorAll("input, select, button").forEach((el) => { if (el !== payButton) el.disabled = true; });
    refreshPayButton();

    const methodLabel = {
      upi: `UPI · ${draft.upiApp}`,
      card: `${V.cardNetwork(draft.card)} card`,
      netbanking: `Net banking · ${draft.bank}`,
      cod: "Cash on delivery",
    }[draft.method];
    const willFail = draft.method === "upi" && draft.upiId.trim().toLowerCase() === "fail@upi";

    setTimeout(() => {
      processing = false;
      // Card details go the moment we're done with them.
      Object.assign(draft, { card: "", expiry: "", cvv: "", name: "" });
      touched.clear();
      if (willFail) { failOrder(t, methodLabel); location.hash = "#/payment-failed"; }
      else { finishOrder(t, methodLabel, address); location.hash = "#/success"; }
    }, 1700);
  });

  validateAll();
}
