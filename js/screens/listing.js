// Screen 1 — the shop floor.

import { PRODUCTS, CATEGORIES } from "../data.js";
import { money, discountPercent, addToBag } from "../store.js";
import { packetArt, spiceMarks } from "../art.js";
import { esc, toast } from "../components.js";

// Filter choices live here, not in the store: they're about this screen,
// and nobody else needs them. Keeping them module-level means going to the
// bag and coming back doesn't reset what you were looking at.
const view = { category: "All", query: "", sort: "featured", heat: "any" };
let firstVisit = true;

const cheapest = (p) => Math.min(...p.variants.map((v) => v.price));
const bestOff = (p) => Math.max(...p.variants.map((v) => discountPercent(v.price, v.mrp)));

function visibleProducts() {
  const q = view.query.trim().toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (view.category === "All" || p.category === view.category) &&
    (view.heat === "any" || (view.heat === "mild" ? p.spice <= 1 : p.spice >= 2)) &&
    (!q || `${p.name} ${p.brand} ${p.category} ${p.blurb}`.toLowerCase().includes(q))
  );
  const sorters = {
    featured: (a, b) => b.rating - a.rating,
    "price-asc": (a, b) => cheapest(a) - cheapest(b),
    "price-desc": (a, b) => cheapest(b) - cheapest(a),
    discount: (a, b) => bestOff(b) - bestOff(a),
  };
  return list.sort(sorters[view.sort]);
}

function productCard(p) {
  const v = p.variants[0];
  return `
  <article class="card product" data-product="${p.id}">
    <div class="product-art">${packetArt(p)}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}</div>
    <div class="product-body">
      <p class="brand-name">${esc(p.brand)}</p>
      <h2>${esc(p.name)}</h2>
      <p class="blurb">${esc(p.blurb)}</p>
      <div class="meta-row"><span class="rating">★ ${p.rating.toFixed(1)}</span>${spiceMarks(p.spice)}</div>
      <p class="price-row" data-price-row>${priceRow(v)}</p>
      <div class="product-actions">
        <label class="visually-hidden" for="variant-${p.id}">Pack size for ${esc(p.name)}</label>
        <select class="variant" id="variant-${p.id}" data-variant>
          ${p.variants.map((x) => `<option value="${x.id}">${esc(x.label)} · ${money(x.price)}</option>`).join("")}
        </select>
        <button class="btn btn-chilli btn-block" data-add>Add to bag</button>
      </div>
    </div>
  </article>`;
}

const priceRow = (v) =>
  `<span class="price">${money(v.price)}</span> <span class="mrp">${money(v.mrp)}</span>
   <span class="off">${discountPercent(v.price, v.mrp)}% off</span>`;

export function renderListing(root, rerender) {
  // A short, honest loading state on the first visit only. Replaying it on
  // every filter tap would be theatre, and it makes the shop feel slow.
  if (firstVisit) {
    firstVisit = false;
    root.innerHTML = `${hero()}<div class="wrap"><p class="visually-hidden" role="status">Loading snacks…</p>
      <div class="grid" aria-hidden="true">${Array.from({ length: 8 }, () => `
        <div class="skeleton"><div style="aspect-ratio:4/3"></div>
        <div style="height:18px;margin:14px"></div><div style="height:14px;margin:14px;width:60%"></div>
        <div style="height:46px;margin:14px"></div></div>`).join("")}</div></div>`;
    setTimeout(() => { if (location.hash === "" || location.hash === "#/") renderListing(root, rerender); }, 650);
    return;
  }

  const list = visibleProducts();
  root.innerHTML = `
    ${hero()}
    <div class="wrap">
      <section class="toolbar" aria-label="Filter and sort snacks">
        <div class="chips" role="group" aria-label="Category">
          ${CATEGORIES.map((c) => `<button class="chip" data-category="${esc(c)}" aria-pressed="${view.category === c}">${esc(c)}</button>`).join("")}
        </div>
        <div class="toolbar-row">
          <div class="field" style="flex:1 1 220px">
            <label for="search">Search the gali</label>
            <input id="search" type="search" placeholder="makhana, sev, petha…" value="${esc(view.query)}" autocomplete="off" />
          </div>
          <div class="field">
            <label for="heat">Heat</label>
            <select id="heat">
              <option value="any" ${view.heat === "any" ? "selected" : ""}>Any heat</option>
              <option value="mild" ${view.heat === "mild" ? "selected" : ""}>Mild or sweet</option>
              <option value="hot" ${view.heat === "hot" ? "selected" : ""}>Properly spicy</option>
            </select>
          </div>
          <div class="field">
            <label for="sort">Sort by</label>
            <select id="sort">
              <option value="featured" ${view.sort === "featured" ? "selected" : ""}>Most loved</option>
              <option value="price-asc" ${view.sort === "price-asc" ? "selected" : ""}>Price: low to high</option>
              <option value="price-desc" ${view.sort === "price-desc" ? "selected" : ""}>Price: high to low</option>
              <option value="discount" ${view.sort === "discount" ? "selected" : ""}>Biggest discount</option>
            </select>
          </div>
          <p class="result-count" role="status">${list.length} snack${list.length === 1 ? "" : "s"}</p>
        </div>
      </section>

      ${list.length
        ? `<div class="grid">${list.map(productCard).join("")}</div>`
        : `<div class="card empty" style="margin:1.5rem 0 3.5rem">
             <h2>Is gali mein kuch nahi mila</h2>
             <p>Nothing matches that combination. The thela hasn't packed up — the filters are just being fussy.</p>
             <button class="btn btn-chilli" data-clear-filters>Clear search and filters</button>
           </div>`}
    </div>`;

  root.querySelectorAll("[data-category]").forEach((b) =>
    b.addEventListener("click", () => { view.category = b.dataset.category; rerender(); }));
  root.querySelector("#sort").addEventListener("change", (e) => { view.sort = e.target.value; rerender(); });
  root.querySelector("#heat").addEventListener("change", (e) => { view.heat = e.target.value; rerender(); });

  const search = root.querySelector("#search");
  search.addEventListener("input", () => {
    view.query = search.value;
    // Re-render, then put the caret back where the person left it.
    const at = search.selectionStart;
    rerender();
    const again = document.querySelector("#search");
    again.focus(); again.setSelectionRange(at, at);
  });
  root.querySelector("[data-clear-filters]")?.addEventListener("click", () => {
    Object.assign(view, { category: "All", query: "", heat: "any" }); rerender();
  });

  root.querySelectorAll("[data-product]").forEach((card) => {
    const product = PRODUCTS.find((p) => p.id === card.dataset.product);
    const select = card.querySelector("[data-variant]");
    select.addEventListener("change", () => {
      card.querySelector("[data-price-row]").innerHTML =
        priceRow(product.variants.find((v) => v.id === select.value));
    });
    card.querySelector("[data-add]").addEventListener("click", (e) => {
      addToBag(product.id, select.value); // the store re-renders the header count
      const variant = product.variants.find((v) => v.id === select.value);
      toast(`${product.name} (${variant.label}) is in your bag`);
      e.currentTarget.textContent = "Added ✓";
      setTimeout(() => { const b = card.querySelector("[data-add]"); if (b) b.textContent = "Add to bag"; }, 1200);
    });
  });
}

const hero = () => `
  <section class="hero">
    <div class="wrap hero-inner">
      <p class="eyebrow" style="color:var(--marigold)">गली नंबर ५ · est. wherever the thela stops</p>
      <h1>The thela, <em>packed</em> for your shelf.</h1>
      <p>Chaat mix from Chandni Chowk, laung sev from Sarafa, jhal muri that tastes like the Howrah local. Small batches, honest heat, no airport-gift-shop pricing.</p>
      <div class="hero-stamps">
        <span class="stamp">Free delivery over ₹999</span>
        <span class="stamp">Small batches</span>
        <span class="stamp">Cash on delivery under ₹5,000</span>
      </div>
    </div>
  </section>`;
