import { test, expect } from "@playwright/test";

const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function signedDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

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
  const body = (await res.json()) as { error?: string };
  expect(body.error ?? "").toMatch(/apply for membership/i);
});

test("apply pages expose the review-first forms", async ({ page }) => {
  await page.goto("/apply/associate");
  await expect(page.getByRole("heading", { name: "Associate membership application" })).toBeVisible();
  await page.goto("/apply/corporate");
  await expect(page.getByRole("heading", { name: "Corporate membership application" })).toBeVisible();
});

test("admin can submit, review, and convert an application", async ({ page, request }) => {
  test.skip(process.env.E2E_CRM_WRITE !== "1", "Write path disabled against production");
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  test.skip(!adminEmail || !adminPassword, "Admin credentials not configured");

  const email = `e2e-apply-${Date.now()}@example.com`;
  const submit = await request.post("/api/applications", {
    multipart: {
      payload: JSON.stringify({
        typeCode: "associate",
        contactFirstName: "E2E",
        contactLastName: "Applicant",
        contactEmail: email,
        contactPhone: "+264 81 000 0000",
        declarationAccepted: true,
        answers: {
          idNumber: "90010100123",
          residentialAddress: "45 Independence Avenue, Windhoek",
          occupation: "Tester",
          nationality: "Namibia",
          persona: "Professional",
          industry: "Technology / Software",
          whyJoin: "To exercise the review path in Playwright.",
          learnGain: ["Blockchain education and knowledge"],
          participation: ["Attend Association events and programs"],
          blockchainInvolved: "Exploring",
          signatureDataUrl: `data:image/png;base64,${PNG}`,
          signedDate: signedDate(),
        },
      }),
      doc_identity: {
        name: "id.png",
        mimeType: "image/png",
        buffer: Buffer.from(PNG, "base64"),
      },
    },
  });
  expect(submit.status()).toBe(201);
  const created = (await submit.json()) as { id: string };
  expect(created.id).toBeTruthy();

  await page.goto("/login");
  await page.getByLabel("Email").fill(adminEmail!);
  await page.getByLabel("Password").fill(adminPassword!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/overview/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Applications to review" })).toBeVisible();

  await page.goto(`/admin/applications/${created.id}`);
  await page.getByRole("button", { name: /mark under review/i }).click();
  await expect(page.getByText("Current status: Under review")).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: /mark approved/i }).click();
  await expect(page.getByText("Current status: Approved")).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Create pending membership" }).click();
  await expect(page.getByText("Current status: Fee due")).toBeVisible({ timeout: 10_000 });
});
