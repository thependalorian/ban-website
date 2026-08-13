import { describe, expect, it } from "vitest";
import { evaluateSignupEligibility } from "@/lib/applications/signupGate";

describe("evaluateSignupEligibility", () => {
  it("blocks signup without application or pending membership", () => {
    const result = evaluateSignupEligibility({ application: null, pendingMembership: null });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/apply for membership/i);
  });

  it("blocks signup when application is still under review", () => {
    const result = evaluateSignupEligibility({
      application: { statusCode: "submitted", typeCode: "associate", membershipId: null },
      pendingMembership: null,
    });
    expect(result.ok).toBe(false);
  });

  it("allows signup when a pending membership exists", () => {
    const result = evaluateSignupEligibility({
      application: null,
      pendingMembership: { id: "m1", planCode: "associate_standard", amountNad: 300 },
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.source).toBe("pending_membership");
  });

  it("blocks approved application without converted membership", () => {
    const result = evaluateSignupEligibility({
      application: { statusCode: "approved", typeCode: "associate", membershipId: null },
      pendingMembership: null,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/membership offer/i);
  });
});
