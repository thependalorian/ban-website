import { test, expect } from "@playwright/test";

test("admin can list, create, edit, and soft-delete a membership plan", async ({ page }) => {
  test.skip(process.env.E2E_CRM_WRITE !== "1", "Write path disabled against production");
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!adminEmail || !adminPassword, "Admin credentials not configured");

  const code = `e2e_plan_${Date.now()}`;
  const label = "E2E Test Plan";

  await page.goto("/login");
  await page.getByLabel("Email").fill(adminEmail!);
  await page.getByLabel("Password").fill(adminPassword!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/overview/, { timeout: 15_000 });

  await page.goto("/admin/plans");
  await expect(page.getByRole("heading", { name: "Membership plans" })).toBeVisible();

  const create = await page.request.post("/api/admin/plans", {
    data: {
      code,
      label,
      sortOrder: 99,
      meta: {
        application_types: ["associate"],
        amount_nad: "199.00",
        currency_code: "NAD",
        cadence: "monthly",
        who: "Playwright smoke test plan.",
        benefits: ["E2E benefit line"],
        published: false,
        featured: false,
        show_price: true,
      },
    },
  });
  expect(create.status()).toBe(201);

  await page.goto("/admin/plans");
  await expect(page.getByText(code)).toBeVisible({ timeout: 10_000 });

  const patch = await page.request.patch(`/api/admin/plans/${encodeURIComponent(code)}`, {
    data: {
      label: `${label} Updated`,
      sortOrder: 100,
      meta: {
        application_types: ["associate"],
        amount_nad: "249.00",
        currency_code: "NAD",
        cadence: "monthly",
        who: "Updated by Playwright.",
        benefits: ["Updated benefit"],
        published: false,
        featured: false,
        show_price: true,
      },
    },
  });
  expect(patch.status()).toBe(200);

  await page.goto(`/admin/plans/${encodeURIComponent(code)}/edit`);
  await expect(page.locator(`input[value="${label} Updated"]`)).toBeVisible({ timeout: 10_000 });

  const del = await page.request.delete(`/api/admin/plans/${encodeURIComponent(code)}`);
  expect(del.status()).toBe(200);
});
