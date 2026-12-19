import test from "node:test";
import assert from "node:assert/strict";
import * as V from "../js/validation.js";

const TODAY = new Date("2026-12-19T12:00:00");

test("UPI ids", () => {
  assert.equal(V.upiProblem("ananya.sharma@okaxis"), null);
  assert.equal(V.upiProblem("fail@upi"), null); // well-formed; the bank declines it
  assert.ok(V.upiProblem("ananya"));
  assert.ok(V.upiProblem("ananya@"));
  assert.ok(V.upiProblem(""));
  assert.ok(V.upiProblem("two words@okaxis"));
});

test("card networks from the opening digits", () => {
  assert.equal(V.cardNetwork("4111 1111"), "Visa");
  assert.equal(V.cardNetwork("5555 5555"), "Mastercard");
  assert.equal(V.cardNetwork("2223 0000"), "Mastercard"); // the 2-series range
  assert.equal(V.cardNetwork("6070 1234"), "RuPay");
  assert.equal(V.cardNetwork("6521"), "RuPay");
  assert.equal(V.cardNetwork(""), "");
});

test("the Luhn check catches a mistyped digit", () => {
  assert.equal(V.cardNumberProblem("4111 1111 1111 1111"), null);
  assert.equal(V.cardNumberProblem("5555 5555 5555 4444"), null);
  assert.ok(V.cardNumberProblem("4111 1111 1111 1112"));
  assert.match(V.cardNumberProblem("4111 1111"), /8 digits/);
});

test("expiry, including the end of the expiry month", () => {
  assert.equal(V.expiryProblem("12/26", TODAY), null); // still good in December
  assert.ok(V.expiryProblem("11/26", TODAY));
  assert.ok(V.expiryProblem("13/28", TODAY));
  assert.ok(V.expiryProblem("8/28", TODAY));
});

test("CVV and name", () => {
  assert.equal(V.cvvProblem("123"), null);
  assert.ok(V.cvvProblem("12"));
  assert.ok(V.cvvProblem("abc"));
  assert.equal(V.nameProblem("Ananya Sharma"), null);
  assert.ok(V.nameProblem(" "));
});

test("formatting while typing", () => {
  assert.equal(V.groupCardNumber("4111111111111111"), "4111 1111 1111 1111");
  assert.equal(V.groupCardNumber("4111-1111x"), "4111 1111");
  assert.equal(V.formatExpiry("0828"), "08/28");
  assert.equal(V.formatExpiry("08"), "08");
});
