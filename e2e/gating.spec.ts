import { test, expect } from "@playwright/test";

// Journey guardrails: unauthenticated users never reach gated surfaces.

const gated = [
  "/portal/dashboard",
  "/portal/directory",
  "/portal/resources",
  "/portal/settings",
  "/admin/overview",
  "/admin/media",
  "/admin/content",
];

for (const path of gated) {
  test(`unauthenticated ${path} redirects to login`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
  });
}

test("write APIs reject unauthenticated requests", async ({ request }) => {
  const upload = await request.post("/api/media/upload", { multipart: { kind: "avatar" } });
  expect([401, 403]).toContain(upload.status());

  const adminContent = await request.post("/api/admin/content", { data: { title: "x" } });
  expect([401, 403]).toContain(adminContent.status());

  const account = await request.post("/api/account", { data: { fullName: "Nope" } });
  expect([401, 403]).toContain(account.status());
});

test("signup without an approved application is refused", async ({ request }) => {
  const res = await request.post("/api/signup", {
    data: {
      tier: { id: "individual" },
      fullName: "No Application",
      email: `no-app-${Date.now()}@example.com`,
      password: "longenough123",
    },
  });
  expect(res.status()).toBe(403);
});

// Journey guardrail: signup is server-authoritative — bad payloads never persist.
test("signup API rejects invalid payloads", async ({ request }) => {
  // Unknown tier id (blocks client-side price manipulation via fake tiers).
  const badTier = await request.post("/api/signup", {
    data: { tier: { id: "free", price: "N$1" }, fullName: "Attacker", email: "a@b.com", password: "longenough" },
  });
  expect(badTier.status()).toBe(400);

  // Short password: the member could never be served; reject up front.
  const shortPw = await request.post("/api/signup", {
    data: { tier: { id: "individual" }, fullName: "Test", email: "t@example.com", password: "short" },
  });
  expect(shortPw.status()).toBe(400);

  // Missing name.
  const noName = await request.post("/api/signup", {
    data: { tier: { id: "student" }, email: "t@example.com", password: "longenough" },
  });
  expect(noName.status()).toBe(400);
});

// C2 regression: anonymous signup must never modify an established account.
test("signup with an existing account's email is refused", async ({ request }) => {
  const email = process.env.E2E_MEMBER_EMAIL;
  test.skip(!email, "E2E member not configured");
  const res = await request.post("/api/signup", {
    data: {
      tier: { id: "individual" },
      fullName: "Impersonator",
      email,
      password: "longenough123",
    },
  });
  expect(res.status()).toBe(409);
});

test("lead triage API is admin-only", async ({ request }) => {
  const res = await request.patch("/api/admin/leads/00000000-0000-0000-0000-000000000000", {
    data: { status: "closed" },
  });
  expect([401, 403]).toContain(res.status());
});

test("gated media proxy rejects anonymous access to private media", async ({ request }) => {
  // Nonexistent id: must not 500; unauthenticated should get 401/403/404.
  const res = await request.get("/api/media/00000000-0000-0000-0000-000000000000");
  expect([401, 403, 404]).toContain(res.status());
});
