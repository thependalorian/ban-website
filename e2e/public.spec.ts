import { test, expect } from "@playwright/test";

// Journey: a visitor explores the marketing site.
// Every public page renders with its headline and the global chrome.

const pages: { path: string; h1: string | RegExp }[] = [
  { path: "/", h1: /Building Namibia.s blockchain future/ },
  { path: "/about", h1: /./ },
  { path: "/what-we-do", h1: "Six areas of work, one ecosystem" },
  { path: "/membership", h1: "Join the community shaping blockchain in Namibia" },
  { path: "/apply", h1: "Apply for membership" },
  { path: "/apply/corporate", h1: "Corporate membership application" },
  { path: "/apply/associate", h1: "Associate membership application" },
  { path: "/events", h1: "Where the ecosystem comes together" },
  { path: "/news", h1: "News and updates" },
  { path: "/regulation", h1: /./ },
  { path: "/contact", h1: "Get in touch" },
  { path: "/privacy", h1: /./ },
  { path: "/terms", h1: /./ },
  { path: "/cookies", h1: /./ },
  { path: "/disclaimer", h1: /./ },
];

for (const p of pages) {
  test(`renders ${p.path}`, async ({ page }) => {
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    if (typeof p.h1 === "string") {
      await expect(page.locator("h1").first()).toHaveText(p.h1);
    } else {
      await expect(page.locator("h1").first()).toHaveText(p.h1);
    }
    // Global chrome: footer newsletter capture present on every page.
    await expect(page.getByText("Stay in the loop")).toBeVisible();
  });
}

test("homepage shows facts band, pillars, membership paths, and summit band", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Programme pillars, from education to incubation")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What we do" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find your place in the ecosystem" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Namibia Blockchain Summit" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Apply as Associate|Apply as Corporate/i }).first()).toBeVisible();
});

test("legal disclaimer present in footer (VAA compliance)", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByText(/does not constitute financial, investment, legal, or tax advice/),
  ).toBeVisible();
});

// Mobile gate (Phase 2): no horizontal scroll at 375px on key pages.
for (const path of ["/", "/membership", "/apply", "/signup"]) {
  test(`no horizontal scroll at 375px: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);
  });
}
