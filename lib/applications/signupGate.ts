import { billingTierFor, type ApplicationTypeCode } from "./catalog";

export const PAYABLE_APPLICATION_STATUSES = ["approved", "fee_due"] as const;

export type SignupGateInput = {
  requestedTier: string;
  application: {
    statusCode: string;
    typeCode: string;
    persona?: string;
  } | null;
  pendingMembership: { tier: string } | null;
};

export type SignupGateResult =
  | { ok: true; source: "pending_membership" | "application" }
  | { ok: false; status: 403; error: string };

export function isPayableApplicationStatus(status: string): boolean {
  return (PAYABLE_APPLICATION_STATUSES as readonly string[]).includes(status);
}

export function evaluateSignupEligibility(input: SignupGateInput): SignupGateResult {
  if (input.pendingMembership) {
    if (input.pendingMembership.tier !== input.requestedTier) {
      return {
        ok: false,
        status: 403,
        error: "Choose the fee band that matches your approved membership.",
      };
    }
    return { ok: true, source: "pending_membership" };
  }

  if (!input.application) {
    return {
      ok: false,
      status: 403,
      error: "Apply for membership and wait for BAN approval before paying.",
    };
  }

  if (!isPayableApplicationStatus(input.application.statusCode)) {
    return {
      ok: false,
      status: 403,
      error: "Your application is still under review. You can pay after BAN approves it.",
    };
  }

  const typeCode = input.application.typeCode as ApplicationTypeCode;
  if (typeCode !== "corporate" && typeCode !== "associate") {
    return {
      ok: false,
      status: 403,
      error: "Apply for membership and wait for BAN approval before paying.",
    };
  }

  const expected = billingTierFor(typeCode, input.application.persona);
  if (expected !== input.requestedTier) {
    return {
      ok: false,
      status: 403,
      error: "Choose the fee band that matches your approved application.",
    };
  }

  return { ok: true, source: "application" };
}
