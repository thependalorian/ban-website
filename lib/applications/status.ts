import type { ApplicationStatusCode } from "./catalog";

const TRANSITIONS: Record<ApplicationStatusCode, ApplicationStatusCode[]> = {
  draft: ["submitted", "withdrawn"],
  submitted: ["under_review", "withdrawn"],
  under_review: ["more_info", "approved", "rejected"],
  more_info: ["under_review", "withdrawn"],
  approved: ["fee_due", "activated"],
  fee_due: ["activated", "withdrawn"],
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
