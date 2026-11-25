import assert from "node:assert/strict";
import test from "node:test";
import { customerMessages, mailLink, waLink, waNumber } from "../src/app/admin/messages.ts";

test("phone numbers become wa.me numbers with the country code", () => {
  assert.equal(waNumber("416 555 0199"), "14165550199"); // Canada/US, typed without the 1
  assert.equal(waNumber("(647) 549-7017"), "16475497017");
  assert.equal(waNumber("1-416-555-0199"), "14165550199");
  assert.equal(waNumber("+1 416 555 0199"), "14165550199");
  assert.equal(waNumber("+44 20 7946 0958"), "442079460958"); // written with its own country code
  assert.equal(waNumber("0044 20 7946 0958"), "442079460958");
  assert.equal(waNumber("+91 98765 43210"), "919876543210");
  assert.equal(waNumber(""), null);
  assert.equal(waNumber(null), null);
  assert.equal(waNumber("12345"), null);
});

test("links carry the message typed out", () => {
  assert.equal(waLink("416 555 0199", "Hi & thanks"), "https://wa.me/14165550199?text=Hi%20%26%20thanks");
  assert.equal(waLink("", "Hi"), null);
  assert.equal(mailLink("sam@example.com", "Order LB-ABC123", "Line one\nLine two"), "mailto:sam@example.com?subject=Order%20LB-ABC123&body=Line%20one%0ALine%20two");
});

const order = { ref: "LB-ABC123", kind: "order", status: "paid", name: "Sam Lee", email: "sam@example.com", phone: "416 555 0199", summary: "500 custom labels", amount: "$212 CAD", paid: true };

test("an order gets a message per step, the current one marked", () => {
  const m = customerMessages(order, "https://labelbros.ca/proof/tok");
  assert.deepEqual(m.map((x) => x.id), ["received", "proof", "printing", "shipped"]);
  assert.equal(m.find((x) => x.now)?.id, "received");
  assert.match(m[0].text, /^Hi Sam, thanks for your order LB-ABC123/);
  assert.match(m[0].text, /\$212 CAD/);
  assert.match(m[1].text, /https:\/\/labelbros\.ca\/proof\/tok/);
  assert.equal(customerMessages({ ...order, status: "printing" }, null).find((x) => x.now)?.id, "printing");
  assert.equal(customerMessages({ ...order, status: "done" }, null).find((x) => x.now)?.id, "shipped");
});

test("no proof link, no proof message; an unpaid WhatsApp order says payment comes in the chat", () => {
  assert.ok(!customerMessages(order, null).some((x) => x.id === "proof"));
  const chat = customerMessages({ ...order, status: "whatsapp", paid: false }, null)[0];
  assert.match(chat.text, /how to pay here/);
  assert.ok(chat.now);
});

test("sample kits skip proofs and printing; enquiries get none", () => {
  assert.deepEqual(customerMessages({ ...order, kind: "sample_kit" }, "x").map((x) => x.id), ["received", "shipped"]);
  assert.deepEqual(customerMessages({ ...order, kind: "quote" }, null), []);
});
