import assert from "node:assert/strict";
import test from "node:test";
import { clientIp, looksLikeBot } from "../src/server/security.ts";
import { checkFile } from "../src/server/validate.ts";
import { publicUrl } from "../src/lib/site.ts";

const headers = (h) => new Headers(h);

test("a visitor can't pick their own IP off Vercel (rate limits hold)", () => {
  const h = headers({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.1, 192.0.2.44" });
  assert.equal(clientIp(h, { vercel: false, cloudflare: false }), "192.0.2.44");
  assert.equal(clientIp(h, { vercel: true, cloudflare: false }), "203.0.113.9");
  const cf = headers({ "cf-connecting-ip": "203.0.113.5", "x-forwarded-for": "203.0.113.5, 172.68.0.1" });
  assert.equal(clientIp(cf, { vercel: false, cloudflare: false }), "172.68.0.1");
  assert.equal(clientIp(cf, { vercel: false, cloudflare: true }), "203.0.113.5");
});

test("bots: hidden field filled, sent too fast, or no timing at all", () => {
  assert.equal(looksLikeBot({ website: "x", elapsed: 9000 }, 2500), true);
  assert.equal(looksLikeBot({ elapsed: 400 }, 2500), true);
  assert.equal(looksLikeBot({}, 2500), true);
  assert.equal(looksLikeBot({ elapsed: "abc" }, 2500), true);
  assert.equal(looksLikeBot({ website: "", elapsed: 9000 }, 2500), false);
});

const file = (name, bytes) => new File([new Uint8Array(bytes)], name);
const text = (s) => [...new TextEncoder().encode(s)];

test("artwork must really be the type its name says", async () => {
  const max = 4e6;
  assert.equal(await checkFile(file("logo.png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]), max), null);
  assert.equal(await checkFile(file("art.pdf", text("%PDF-1.7\n")), max), null);
  assert.equal(await checkFile(file("art.ai", text("%PDF-1.5\n")), max), null);
  assert.equal(await checkFile(file("old.eps", text("%!PS-Adobe-3.0 EPSF")), max), null);
  assert.equal(await checkFile(file("photo.jpg", [0xff, 0xd8, 0xff, 0xe0, 0, 0]), max), null);
  assert.equal(await checkFile(file("scan.tif", [0x49, 0x49, 0x2a, 0x00, 8]), max), null);
  assert.equal(await checkFile(file("layers.psd", [0x38, 0x42, 0x50, 0x53, 0, 1]), max), null);
  assert.equal(await checkFile(file("files.zip", [0x50, 0x4b, 0x03, 0x04, 0]), max), null);
  assert.equal(await checkFile(file("logo.svg", text('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>')), max), null);
  assert.match(await checkFile(file("virus.png", text("MZ\x90\0 a program")), max), /isn't a real \.png/);
  assert.match(await checkFile(file("fake.pdf", text("<html>")), max), /isn't a real \.pdf/);
  assert.match(await checkFile(file("run.exe", text("MZ")), max), /We take/);
  assert.match(await checkFile(file("empty.png", []), max), /empty/);
});

test("this computer's address is never taken as the public site", () => {
  assert.equal(publicUrl("http://localhost:3000"), "");
  assert.equal(publicUrl("http://127.0.0.1:3100/"), "");
  assert.equal(publicUrl("https://labelbros.com/"), "https://labelbros.com");
  assert.equal(publicUrl(undefined), "");
});

test("an admin session cookie can't be forged or reused after it expires", async () => {
  process.env.SESSION_SECRET = "a-test-secret-that-is-long-enough-123456";
  process.env.ADMIN_PASSWORD_HASH = "scrypt:16384:8:1:c2FsdA:aGFzaA";
  const { makeToken, verifyToken } = await import("../src/server/session-token.ts");
  const token = makeToken();
  assert.equal(verifyToken(token), true);
  assert.equal(verifyToken(token.replace(/.$/, (c) => (c === "A" ? "B" : "A"))), false);
  assert.equal(verifyToken(`9999999999999.${token.split(".")[1]}.forged`), false);
  assert.equal(verifyToken(makeToken(Date.now() - 9 * 3600_000)), false);
  process.env.ADMIN_PASSWORD_HASH = "scrypt:16384:8:1:c2FsdA:bmV3";
  assert.equal(verifyToken(token), false, "changing the password signs everyone out");
});
