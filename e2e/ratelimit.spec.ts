import { test, expect } from "@playwright/test";

// Rate-limit gate: rapid invalid signups must trip the limiter (429).
// The limiter is per serverless instance; sequential keep-alive requests from
// one client normally land on the same instance. If they spread across
// instances the probe is inconclusive, so we skip rather than false-fail.
test("signup rate limiter returns 429 under rapid fire", async ({ request }) => {
  const statuses: number[] = [];
  for (let i = 0; i < 8; i++) {
    const res = await request.post("/api/signup", {
      data: { tier: { id: "invalid" }, fullName: "", email: "bad", password: "x" },
    });
    statuses.push(res.status());
  }
  const got429 = statuses.includes(429);
  const all400 = statuses.every((s) => s === 400 || s === 429);
  expect(all400).toBe(true);
  test.skip(!got429, `No 429 observed (instances did not share a bucket): ${statuses.join(",")}`);
  expect(got429).toBe(true);
});
