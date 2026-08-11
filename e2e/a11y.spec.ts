import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Accessibility gate (Phase 2): zero critical axe violations on key pages.
const pages = ["/", "/membership", "/apply", "/login", "/contact"];

for (const path of pages) {
  test(`axe scan: ${path} has no critical violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter((v) => v.impact === "critical");
    expect(
      critical.map((v) => `${v.id}: ${v.nodes.length} nodes`),
    ).toEqual([]);
  });
}
