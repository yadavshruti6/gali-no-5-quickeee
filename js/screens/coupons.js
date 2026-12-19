// Screen 3 — coupons.
//
// The split into available and unavailable isn't decided here. This screen
// asks couponProblem() in the store, which is the same function totals()
// uses, so a coupon can never look available and then quietly not apply.

import { COUPONS } from "../data.js";
import { totals, money, couponProblem, couponValue, applyCoupon, formatDate } from "../store.js";
import { esc, toast } from "../components.js";
import { couponByCode } from "../data.js";

let manualError = "";

export function renderCoupons(root, rerender) {
  const t = totals();
  const judged = COUPONS.map((c) => ({ coupon: c, problem: couponProblem(c, t.sellingTotal) }));
  const available = judged.filter((j) => !j.problem);
  const unavailable = judged.filter((j) => j.problem);

  root.innerHTML = `
    <div class="wrap screen">
      <a class="back-link" href="#/bag">← Back to your bag</a>
      <div class="screen-head" style="margin:.4rem 0 .6rem">
        <p class="eyebrow">Coupons</p>
        <h1>One coupon, chosen well</h1>
        <p class="muted" style="max-width:56ch">Your bag comes to <strong>${money(t.sellingTotal)}</strong> before delivery.
        Only one coupon applies at a time, so we've marked what each one actually saves you on this bag.</p>
      </div>

      <form class="manual-code" data-manual novalidate>
        <label class="visually-hidden" for="code">Enter a coupon code</label>
        <input id="code" name="code" placeholder="Have a code? Type it here" autocomplete="off"
               ${manualError ? 'aria-invalid="true" aria-describedby="code-error"' : ""} />
        <button class="btn" type="submit">Apply code</button>
      </form>
      ${manualError ? `<p class="error" id="code-error" role="alert">${esc(manualError)}</p>` : ""}

      <h2 style="font-family:var(--display);font-weight:400;margin:2rem 0 0">Available now</h2>
      ${available.length
        ? `<div class="coupon-list">${available.map((j) => card(j, t)).join("")}</div>`
        : `<p class="muted">Nothing qualifies on a bag this size yet. ${t.lines.length ? "A little more in the dabba will open the first one up." : "Your bag is empty, so there's nothing to discount."}</p>`}

      <h2 style="font-family:var(--display);font-weight:400;margin:1rem 0 0">Not available</h2>
      <div class="coupon-list">${unavailable.map((j) => card(j, t)).join("")}</div>
    </div>`;

  const use = (code) => {
    applyCoupon(code);
    manualError = "";
    toast(`${code} applied`);
    location.hash = "#/bag"; // straight back, with the new bill waiting
  };
  root.querySelectorAll("[data-apply]").forEach((b) =>
    b.addEventListener("click", () => use(b.dataset.apply)));

  root.querySelector("[data-manual]").addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = new FormData(e.target).get("code").trim();
    if (!typed) { manualError = "Type a code first — GALI100, say."; return rerender(); }
    const coupon = couponByCode(typed);
    // Unknown code, expired code and too-small bag each get their own
    // sentence, because "invalid coupon" tells a person nothing.
    const problem = coupon
      ? couponProblem(coupon, t.sellingTotal)
      : `“${typed.toUpperCase()}” isn't a code we know. Check the spelling, or pick one below.`;
    if (problem) { manualError = problem; return rerender(); }
    use(coupon.code);
  });
}

function card({ coupon: c, problem }, t) {
  const applied = t.coupon?.code === c.code && !t.couponProblem;
  return `
  <article class="coupon ${problem ? "is-off" : ""}">
    <div class="coupon-main">
      <span class="coupon-code">${esc(c.code)}</span>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.description)}</p>
      <p class="coupon-facts">
        Minimum bag ${money(c.minOrder)} · Expires ${formatDate(c.expires)}
        ${c.kind === "percent" ? ` · ${c.percent}% off, capped at ${money(c.cap)}` : ""}
      </p>
      ${problem
        ? `<p class="reason">${esc(problem)}</p>`
        : `<p class="coupon-facts" style="color:var(--mint)">Saves ${money(couponValue(c, t.sellingTotal))} on this bag</p>`}
    </div>
    <div class="coupon-stub">
      ${problem
        ? `<button class="btn btn-ghost" disabled>Apply</button>`
        : applied
          ? `<button class="btn btn-ghost" disabled>Applied ✓</button>`
          : `<button class="btn btn-chilli" data-apply="${esc(c.code)}">Apply</button>`}
    </div>
  </article>`;
}
