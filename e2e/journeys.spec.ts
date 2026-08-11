import { test, expect } from "@playwright/test";

// Journey: prospective member goes from pricing to the review application.
test("membership tier CTA opens the matching application form", async ({ page }) => {
  await page.goto("/membership");
  await page.getByRole("link", { name: "Apply as Individual" }).click();
  await expect(page).toHaveURL(/\/apply\/associate\?tier=individual/);
  await expect(page.getByRole("heading", { name: "Associate membership application" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit application" })).toBeVisible();
});

test("signup without a tier keeps payment disabled", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("button", { name: "Proceed to Payment" })).toBeDisabled();
});

// Journey: visitor asks a question. Client-side validation guards the form.
test("contact form validates before submitting", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: /Send message/ }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
  // FAQ section present.
  await expect(page.getByRole("heading", { name: "Common questions" })).toBeVisible();
});

// Journey: visitor subscribes to the newsletter (validation path only; no data written).
test("newsletter rejects an invalid email", async ({ page }) => {
  await page.goto("/");
  await page.locator("#newsletter-email").fill("not-an-email");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
});

// Journey: visitor reads a published article end-to-end.
test("news list links through to an article", async ({ page }) => {
  await page.goto("/news");
  const first = page.locator("a[href^='/news/']").first();
  if ((await first.count()) === 0) test.skip(true, "No published news yet");
  await first.click();
  await expect(page).toHaveURL(/\/news\/.+/);
  await expect(page.locator("h1").first()).toBeVisible();
});
