const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../server");
const { estimatePower } = require("../catalog");
let server, base;
before(async () => {
  server = createApp({ env: {} }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));
const post = (route, data) =>
  fetch(`${base}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
const enquiry = {
  name: "Demo Visitor",
  email: "visitor@example.com",
  interest: "one",
  message: "A fictional test enquiry.",
  consent: true,
};

test("all four assignment pages and .html aliases render with shared navigation", async () => {
  for (const route of [
    "/",
    "/index.html",
    "/about",
    "/about.html",
    "/gallery",
    "/gallery.html",
    "/contact",
    "/contact.html",
  ]) {
    const response = await fetch(base + route);
    assert.equal(response.status, 200, route);
    const html = await response.text();
    assert.match(html, /<main id="main"/);
    assert.match(html, /aria-current="page"/);
    assert.ok(!html.includes("<%"), "EJS must render on the server");
  }
});
test("static assets and gallery images are served with security headers", async () => {
  for (const asset of [
    "/styles.css",
    "/app.js",
    "/assets/hero.webp",
    "/assets/studio.webp",
    "/assets/work.webp",
    "/assets/favicon.svg",
  ]) {
    const response = await fetch(base + asset);
    assert.equal(response.status, 200, asset);
    assert.ok(response.headers.get("content-security-policy"));
    assert.equal(response.headers.get("x-powered-by"), null);
  }
});
test("catalog is explicitly a concept with three products", async () => {
  const response = await fetch(base + "/api/products");
  const data = await response.json();
  assert.equal(data.concept, true);
  assert.equal(data.products.length, 3);
});
test("planner calculates Wh, allows conversion loss and chooses the smallest suitable model", async () => {
  const response = await post("/api/power-estimate", {
    devices: ["laptop", "router"],
    hours: 4,
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.loadWatts, 77);
  assert.equal(result.energyWh, 308);
  assert.equal(result.requiredCapacityWh, 363);
  assert.equal(result.product.id, "one");
  assert.equal(
    estimatePower({ devices: ["light"], hours: 1 }).product.id,
    "go",
  );
  assert.equal(
    estimatePower({ devices: ["laptop", "router", "light", "fan"], hours: 12 })
      .product.id,
    "max",
  );
});
test("planner rejects duplicate, unknown and inherited device IDs and invalid hours", async () => {
  for (const data of [
    null,
    {},
    { devices: [], hours: 4 },
    { devices: ["laptop", "laptop"], hours: 4 },
    { devices: ["toString"], hours: 4 },
    { devices: ["microwave"], hours: 4 },
    { devices: ["laptop"], hours: "4" },
    { devices: ["laptop"], hours: 0 },
    { devices: ["laptop"], hours: 13 },
  ]) {
    const response = await post("/api/power-estimate", data);
    assert.equal(response.status, data === null ? 400 : 422);
  }
});
test("demo enquiry is validated but explicitly not sent or stored", async () => {
  const response = await post("/api/enquiries", enquiry);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.mode, "demo");
  assert.match(data.message, /Nothing was sent or stored/);
});
test("invalid contact data gets field-specific server feedback", async () => {
  const response = await post("/api/enquiries", {
    name: "A",
    email: "invalid",
    interest: "unknown",
    message: "short",
    consent: false,
  });
  assert.equal(response.status, 422);
  const data = await response.json();
  assert.deepEqual(Object.keys(data.fields).sort(), [
    "consent",
    "email",
    "interest",
    "message",
    "name",
  ]);
});
test("spam honeypot rejects a filled field", async () => {
  const response = await post("/api/enquiries", {
    ...enquiry,
    website: "spam",
  });
  assert.equal(response.status, 422);
});
test("enquiry limiter blocks requests after the allowance", async () => {
  await post("/api/enquiries", enquiry);
  await post("/api/enquiries", enquiry);
  const response = await post("/api/enquiries", enquiry);
  assert.equal(response.status, 429);
});
test("unknown routes return real 404 statuses", async () => {
  const page = await fetch(base + "/missing");
  assert.equal(page.status, 404);
  assert.match(await page.text(), /off the grid/);
  const api = await fetch(base + "/api/missing");
  assert.equal(api.status, 404);
  assert.match((await api.json()).message, /not found/);
});
test("invalid JSON and oversized bodies receive safe errors", async () => {
  let response = await fetch(base + "/api/power-estimate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  assert.equal(response.status, 400);
  response = await post("/api/power-estimate", { payload: "a".repeat(14000) });
  assert.equal(response.status, 413);
});
test("optional live email configuration uses a provider stub and handles failure honestly", async () => {
  let sent;
  const live = createApp({
    env: {
      RESEND_API_KEY: "fake-test-key",
      CONTACT_FROM: "test@example.com",
      CONTACT_TO: "owner@example.com",
    },
    fetch: async (url, options) => {
      sent = JSON.parse(options.body);
      return { ok: true };
    },
  }).listen(0, "127.0.0.1");
  await new Promise((resolve) => live.once("listening", resolve));
  const response = await fetch(
    `http://127.0.0.1:${live.address().port}/api/enquiries`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    },
  );
  assert.equal(response.status, 202);
  assert.equal(sent.reply_to, enquiry.email);
  await new Promise((resolve) => live.close(resolve));
  const failed = createApp({
    env: {
      RESEND_API_KEY: "fake-test-key",
      CONTACT_FROM: "test@example.com",
      CONTACT_TO: "owner@example.com",
    },
    fetch: async () => ({ ok: false }),
  }).listen(0, "127.0.0.1");
  await new Promise((resolve) => failed.once("listening", resolve));
  const errorResponse = await fetch(
    `http://127.0.0.1:${failed.address().port}/api/enquiries`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    },
  );
  assert.equal(errorResponse.status, 503);
  assert.ok(!(await errorResponse.text()).includes("fake-test-key"));
  await new Promise((resolve) => failed.close(resolve));
});
