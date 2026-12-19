# Thought process

Shruti Yadav — Quickeee Software Development Intern assignment

## The shop, and why it isn't a template

The brief warned against a template with the logo swapped, and I took that
seriously enough to spend the first chunk of time on a concept rather than a
component. Gali No. 5 sells street-food snacks — chaat mix from Chandni
Chowk, laung sev from Sarafa Bazaar, jhal muri that tastes like the Howrah
local. That gave me something real to design from. The visual language comes
out of the printed stuff around Indian street food: truck-art borders, a
scalloped shamiana edge under the hero, dashed coupon stubs with the notches
punched out, a receipt with a torn bottom, rotated stamps.

Rozha One and Mukta carry a lot of that. Both were drawn for Devanagari
first, so the Hindi on the shop doesn't look like an afterthought. The packet artwork works the same way. I didn't want stock
photos of somebody else's snacks or hotlinks that might be dead by the time
anyone reviews this, so each product carries its own colours and a motif,
and `art.js` draws the packet as SVG.

Checkout is where I deliberately stopped. The pattern goes away, the cards
go white, the buttons lose their hard shadows and every label gets literal.
When someone is typing a card number, personality reads as untrustworthy,
and the brief asked for calm there. That contrast is probably my favourite
decision in the whole thing.

## The decisions I'd defend

**One store, one money function.** Every screen reads the bag, the coupon
and the totals from `store.js`, and `totals()` is a pure function of the bag
plus the coupon. The bag screen, the checkout summary, the mobile pay bar
and the receipt all render the same breakdown component. That's the whole
trick behind the numbers agreeing everywhere — there isn't a second place
they could come from.

**The coupon rules live in one function too.** `couponProblem()` returns
either a reason or null, and the coupons screen, the manual-entry box and
`totals()` all ask it. A coupon can't look available on one screen and then
quietly not apply on the next. It also handles the awkward case properly:
if the bag shrinks below a coupon's minimum after it was applied, the
discount comes off the bill and the bag screen explains why, instead of the
discount lingering because it was valid an hour ago.

**Ids in storage, never prices.** The saved bag holds product ids, variant
ids and quantities. Prices always come fresh from the catalogue, so a bag
sitting in localStorage can't show a price the shop no longer charges.
Anything that no longer exists gets dropped on load.

**Errors that say something.** "Invalid coupon" tells a person nothing, so
an unknown code, an expired code and a too-small bag each get their own
sentence, and the too-small one says exactly how much more is needed. Card
validation works the same way: a Luhn check catches a mistyped digit, and
the message says a digit may be off rather than blaming the whole card.

**Formatting while you type.** Card numbers group in fours, the slash in
MM/YY appears on its own, and errors only show after you've left a field.
Complaining mid-typing is how forms become exhausting.

## Trade-offs I made knowingly

Plain ES modules instead of React. Five screens and one piece of shared
state didn't need a toolchain, and I wanted a deploy that couldn't break.
What I gave up is the free reconciliation: re-rendering replaces a screen's
HTML, so scroll position and focus became my problem. The search box shows
it most clearly — after each keystroke I put the caret back where the person
left it.

Delivery turns free at ₹999 **after** the coupon, which means a coupon can
pull a bag back under the line. Real shops disagree about this one. I chose
the stricter reading and made the bag screen say "add ₹51 more" rather than
letting the fee reappear silently.

The loading state runs once, on the first visit. Replaying a skeleton on
every filter tap would be theatre, and it would make a fast shop feel slow.

The bag stays full on the success screen until you choose "Continue
shopping", because that's what the brief asked for. I'd normally clear it at
order placement, since a refresh-and-repay is a real risk, and that's worth
discussing.

## What I'd do with more time

- A product detail page with ingredients and the story behind each snack,
  because the concept earns it and the listing is doing a lot of work alone.
- Real search that understands "spicy" and "sweet", plus recently viewed.
- Address serviceability by PIN code, with delivery dates that change by
  city instead of a flat three days.
- An order history screen, which would also give the receipt somewhere to
  live after the session ends.
- Accessibility testing with an actual screen reader. I built with labels,
  focus states, tap targets and reduced-motion support, but I tested with a
  keyboard and my eyes, and that's not the same thing.
- Visual regression tests. I have twenty unit tests and I drove the full
  flow in a browser, but nothing would catch a CSS change that quietly
  breaks the mobile pay bar.

## On using AI

The brief allows it as long as I can explain every line, so here's the
honest version. I used Muse, an AI assistant, heavily — drafting code,
arguing about the design direction, and writing the tests. That shaped how
I built it: a plain stack, small modules, comments that explain why rather
than what, and no clever abstractions I'd struggle to defend. I read the
result through until the decisions were mine to explain, and the trade-offs
above are ones I can argue either way. Ask me about any of them on the call.
