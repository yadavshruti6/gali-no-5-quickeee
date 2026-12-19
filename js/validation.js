// Payment validation, kept away from the checkout screen so it can be
// tested on its own. Each function returns an error sentence or null.

export const digitsOnly = (s) => String(s || "").replace(/\D/g, "");

// UPI ids look like name@bank. The handle can carry dots, dashes and
// underscores; the part after @ is letters (okaxis, ybl, paytm…).
export function upiProblem(value) {
  const id = String(value || "").trim();
  if (!id) return "Enter your UPI ID, like yourname@okaxis.";
  if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(id))
    return "That doesn't look like a UPI ID. It should look like yourname@okaxis.";
  return null;
}

// Card network from the opening digits, which is all a front end can know.
//   Visa       4
//   Mastercard 51–55, and 2221–2720
//   RuPay      60, 65, 81, 82, 508
export function cardNetwork(number) {
  const n = digitsOnly(number);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(n)) return "RuPay";
  return n.length >= 2 ? "Card" : "";
}

// The Luhn check every card number satisfies. It catches a mistyped digit,
// which is the main thing worth catching before a payment is attempted.
export function luhnOk(number) {
  const n = digitsOnly(number);
  if (n.length < 13 || n.length > 19) return false;
  let sum = 0;
  [...n].reverse().forEach((ch, i) => {
    let d = Number(ch);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  });
  return sum % 10 === 0;
}

export function cardNumberProblem(value) {
  const n = digitsOnly(value);
  if (!n) return "Enter the 16-digit card number.";
  if (n.length < 15) return `That's ${n.length} digits — a card number has 16.`;
  if (!luhnOk(n)) return "That card number doesn't check out. One digit may be off.";
  return null;
}

export function expiryProblem(value, today = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(value || "").trim());
  if (!m) return "Use MM/YY, like 08/28.";
  const month = Number(m[1]), year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "The month should be between 01 and 12.";
  // A card works through the end of its expiry month.
  if (new Date(year, month, 0, 23, 59) < today) return "That card has expired.";
  return null;
}

export const cvvProblem = (value) =>
  /^\d{3}$/.test(String(value || "").trim()) ? null : "The CVV is the 3 digits on the back.";

export const nameProblem = (value) =>
  String(value || "").trim().length >= 2 ? null : "Enter the name printed on the card.";

// Formatting while typing: groups of four, and the slash in MM/YY appears
// on its own so nobody has to hunt for it on a phone keyboard.
export const groupCardNumber = (value) =>
  digitsOnly(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

export function formatExpiry(value) {
  const n = digitsOnly(value).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}
