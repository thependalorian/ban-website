import { describe, it, expect } from "vitest";
import { evaluateSignupEligibility, isPayableApplicationStatus } from "@/lib/applications/signupGate";

describe("evaluateSignupEligibility", () => {
  it("refuses signup when there is no application and no pending membership", () => {
    const result = evaluateSignupEligibility({
      requestedTier: "individual",
      application: null,
      pendingMembership: null,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(403);
      expect(result.error).toMatch(/apply for membership/i);
    }
  });

  it("refuses signup while the application is still under review", () => {
    const result = evaluateSignupEligibility({
      requestedTier: "individual",
      application: { statusCode: "submitted", typeCode: "associate", persona: "Professional" },
      pendingMembership: null,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(403);
  });

  it("allows an approved associate professional to pay the individual fee", () => {
    const result = evaluateSignupEligibility({
      requestedTier: "individual",
      application: { statusCode: "approved", typeCode: "associate", persona: "Professional" },
      pendingMembership: null,
    });
    expect(result).toEqual({ ok: true, source: "application" });
  });

  it("allows a converted pending membership and prefers that source", () => {
    const result = evaluateSignupEligibility({
      requestedTier: "corporate",
      application: { statusCode: "fee_due", typeCode: "corporate" },
      pendingMembership: { tier: "corporate" },
    });
    expect(result).toEqual({ ok: true, source: "pending_membership" });
  });

  it("rejects a fee band that does not match the approved application", () => {
    const result = evaluateSignupEligibility({
      requestedTier: "student",
      application: { statusCode: "approved", typeCode: "corporate" },
      pendingMembership: null,
    });
    expect(result.ok).toBe(false);
  });

  it("treats approved and fee_due as payable", () => {
    expect(isPayableApplicationStatus("approved")).toBe(true);
    expect(isPayableApplicationStatus("fee_due")).toBe(true);
    expect(isPayableApplicationStatus("submitted")).toBe(false);
  });
});
