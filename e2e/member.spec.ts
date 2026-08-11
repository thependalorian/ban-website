import { test, expect } from "@playwright/test";

// Journey: a member signs in and uses the portal end-to-end.
// Requires a seeded test member (E2E_MEMBER_EMAIL / E2E_MEMBER_PASSWORD in .env.e2e).

const email = process.env.E2E_MEMBER_EMAIL;
const password = process.env.E2E_MEMBER_PASSWORD;

test.describe("member portal journey", () => {
  test.skip(!email || !password, "E2E member credentials not configured");

  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    // Role-based redirect: members land on their dashboard, not /admin.
    await expect(page).toHaveURL(/\/portal\/dashboard/, { timeout: 15_000 });
  });

  test("dashboard greets the member with membership status", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Welcome");
    await expect(page.getByText(/Membership/i).first()).toBeVisible();
  });

  test("portal pages render for a signed-in member", async ({ page }) => {
    for (const path of [
      "/portal/membership",
      "/portal/directory",
      "/portal/resources",
      "/portal/events",
      "/portal/opportunities",
      "/portal/certificate",
    ]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    }
  });

  test("settings exposes profile, directory opt-in, and password change", async ({ page }) => {
    await page.goto("/portal/settings");
    await expect(page.getByText("Show me in the member directory")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save profile" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Update password" })).toBeVisible();
  });

  test("active member can download the certificate PDF", async ({ page }) => {
    await page.goto("/portal/certificate");
    const link = page.getByRole("link", { name: /Download PDF/ });
    await expect(link).toBeVisible();
    const res = await page.request.get("/api/portal/certificate");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
  });

  test("member cannot access the admin area", async ({ page }) => {
    await page.goto("/admin/overview");
    await expect(page).not.toHaveURL(/\/admin\/overview/);
  });
});
