// The router. Hash routes, so the whole thing works from a plain static
// host (GitHub Pages included) with no rewrite rules and no server.

import { subscribe } from "./store.js";
import { renderHeader } from "./components.js";
import { renderListing } from "./screens/listing.js";
import { renderBag } from "./screens/bag.js";
import { renderCoupons } from "./screens/coupons.js";
import { renderCheckout } from "./screens/checkout.js";
import { renderSuccess, renderFailure } from "./screens/result.js";

const root = document.querySelector("#app");
const routes = { "": renderListing, "/": renderListing, "/bag": renderBag, "/coupons": renderCoupons, "/checkout": renderCheckout,
  "/success": renderSuccess, "/payment-failed": renderFailure };

function render({ scroll = false } = {}) {
  renderHeader();
  const path = location.hash.replace(/^#/, "") || "/";
  (routes[path] || renderListing)(root, () => render());
  if (scroll) window.scrollTo({ top: 0 });
}

// The header follows the store on its own. Screens re-render themselves
// when they change something, which keeps scroll position and focus sane
// on the listing when you add a snack to the bag.
subscribe(renderHeader);
window.addEventListener("hashchange", () => render({ scroll: true }));
render();
