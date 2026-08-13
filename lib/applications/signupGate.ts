export const PAYABLE_APPLICATION_STATUSES = ["approved", "fee_due"] as const;

export type SignupGateInput = {
  application: {
    statusCode: string;
    typeCode: string;
    membershipId?: string | null;
  } | null;
  pendingMembership: { id: string; planCode: string; amountNad: number } | null;
};

export type SignupGateResult =
  | { ok: true; source: "pending_membership" | "application" }
  | { ok: false; status: 403; error: string };

export function isPayableApplicationStatus(status: string): boolean {
  return (PAYABLE_APPLICATION_STATUSES as readonly string[]).includes(status);
}

export function evaluateSignupEligibility(input: SignupGateInput): SignupGateResult {
  if (input.pendingMembership) {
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

  if (input.application.typeCode !== "corporate" && input.application.typeCode !== "associate") {
    return {
      ok: false,
      status: 403,
      error: "Apply for membership and wait for BAN approval before paying.",
    };
  }

  if (input.application.membershipId) {
    return {
      ok: false,
      status: 403,
      error: "Your membership is being prepared. Try again shortly or contact BAN.",
    };
  }

  return {
    ok: false,
    status: 403,
    error: "BAN must create your membership offer before you can pay. Contact us if this persists.",
  };
}
