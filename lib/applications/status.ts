import type { ApplicationStatusCode } from "./catalog";

/**
 * Free status transitions. Activation is never free — only Adumo webhook
 * or admin manual-pay may move an application to `activated`.
 * `fee_due` is set by convert, not by a status button.
 */
const TRANSITIONS: Record<ApplicationStatusCode, ApplicationStatusCode[]> = {
  submitted: ["under_review", "withdrawn"],
  under_review: ["more_info", "approved", "rejected"],
  more_info: ["under_review", "withdrawn"],
  approved: [],
  fee_due: ["withdrawn"],
  activated: [],
  rejected: [],
  withdrawn: [],
};

export function canTransition(from: ApplicationStatusCode, to: ApplicationStatusCode): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function nextStatuses(from: ApplicationStatusCode): ApplicationStatusCode[] {
  return TRANSITIONS[from] ?? [];
}

export function isApplicationStatus(value: string): value is ApplicationStatusCode {
  return value in TRANSITIONS;
}
