import { describe, expect, it } from "vitest";
import { validatePartnerFields } from "@/lib/partnerValidation";

describe("validatePartnerFields", () => {
  it("requires a sensible name", async () => {
    expect((await validatePartnerFields({ name: "A" })).error).toMatch(/Name/);
    const ok = await validatePartnerFields({ name: "Bank of Namibia" });
    expect(ok.error).toBeUndefined();
    expect(ok.patch.name).toBe("Bank of Namibia");
  });

  it("requires http(s) URLs when provided", async () => {
    expect((await validatePartnerFields({ url: "ftp://x" })).error).toMatch(/URL/);
    const cleared = await validatePartnerFields({ url: "" });
    expect(cleared.patch.url).toBeNull();
    const ok = await validatePartnerFields({ url: "https://example.com" });
    expect(ok.patch.url).toBe("https://example.com");
  });

  it("bounds sort order", async () => {
    expect((await validatePartnerFields({ sortOrder: -1 })).error).toMatch(/Sort/);
    expect((await validatePartnerFields({ sortOrder: 3 })).patch.sortOrder).toBe(3);
  });
});
