# Gali No. 5 — street food, packed

A small Indian snack shop inspired by street food, built for the Quickeee
Software Development Intern assignment. Fifteen snacks, a bag, coupons, a
full checkout with four payment methods, and a receipt. There's no backend:
the catalogue is local data and every payment is mocked.

**Live site:** _(add the GitHub Pages link here once Pages is switched on)_

## Running it

You need a static file server, because the app uses ES modules and browsers
won't load those from `file://`. Nothing to install, though.

```bash
git clone https://github.com/yadavshruti6/gali-no-5-quickeee.git
cd gali-no-5-quickeee
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works just as well — `npx serve`, VS Code's Live Server, or
GitHub Pages, which is where the live version sits.

## Tests

```bash
node --test
```

Twenty tests, using the runner Node already ships with. They cover the money
rules (coupon caps and minimums, expiry, the free-delivery line either side
of one rupee, the cash-on-delivery limit, Indian digit grouping) and payment
validation (UPI IDs, card networks, the Luhn check, expiry months).

## Why plain HTML, CSS and JavaScript

React would have been comfortable, but it would also have meant a toolchain,
a build step and a deploy that depends on both. This app has five screens and
one piece of shared state, so ES modules turned out to be enough, and I can
point at any line in the repo and explain why it's there. Hash routing means
it runs on any static host with no rewrite rules.

The trade-off is real: re-rendering a screen means replacing its HTML, so I
had to think about scroll position and focus myself instead of getting it
free from a virtual DOM. The search box is where that shows most.

## How the code is arranged

| File | What it owns |
| --- | --- |
| `js/data.js` | Products, coupons, addresses, banks. The only place mock data lives. |
| `js/store.js` | The bag, the coupon, and `totals()` — the one money calculation in the app. |
| `js/validation.js` | UPI, card, expiry and CVV rules, kept apart so they can be tested alone. |
| `js/art.js` | Packet artwork drawn as SVG from each product's colours. No image files, no hotlinks. |
| `js/components.js` | Header, price breakdown, free-delivery bar, toast. |
| `js/screens/*.js` | One file per screen: listing, bag, coupons, checkout, result. |
| `js/app.js` | Hash router, about twenty lines. |

The important decision is in `store.js`. Every screen reads the bag and the
totals from there and nowhere else, which is why the numbers can't disagree
between screens. `totals()` is a pure function of the bag plus the coupon,
and it takes its inputs as arguments, so the tests can call it with bags
they've made up.

A few rules worth knowing:

- Delivery is ₹49, and free once the bag reaches ₹999 **after** the coupon.
  A coupon can pull a bag back under the line, and the bag screen says so
  rather than hiding it.
- Coupons are one at a time by construction — the store holds a single code.
  Percentage coupons carry a cap, and a coupon that stops qualifying after
  the bag shrinks drops out of the bill with the reason shown.
- Cash on delivery appears only under ₹5,000, with the reason in place when
  it doesn't.
- The bag stores ids, never prices, so a bag saved last week can't show a
  price the shop no longer charges. Card details are never stored at all.

## Trying the payment paths

- **UPI:** any well-formed ID works, like `ananya@okaxis`. Use `fail@upi` to
  see the declined-payment screen and its retry.
- **Card:** `4111 1111 1111 1111`, any future date, any 3-digit CVV. Try
  `6070…` and `5555…` to watch RuPay and Mastercard get detected.
- **Cash on delivery:** add two office pantry crates to cross ₹5,000 and
  watch the option explain why it's unavailable.

## Screenshots and demo

`screenshots/` has all five screens at desktop and mobile widths, plus the
card form. `demo-gali-no-5.mp4` walks the whole flow in just under a minute.

## A note on AI

The brief allows AI tools as long as I can explain the code, so I'll be
straight about it: I used Muse, an AI assistant, heavily while building
this — for drafting code, arguing through the design, and writing tests. I
kept the stack deliberately plain and the modules small because of that, and
I've read through the result until I could defend each decision. If something
in here looks too tidy, ask me about it on the call; I'd rather explain it
than have you wonder.

Fonts are Rozha One and Mukta from Google Fonts, under the SIL Open Font License.
