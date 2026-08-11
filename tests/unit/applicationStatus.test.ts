import { describe, it, expect } from "vitest";
import { canTransition, nextStatuses, isApplicationStatus } from "@/lib/applications/status";

describe("application status transitions", () => {
  it("allows the review path from submitted to activated", () => {
    expect(canTransition("submitted", "under_review")).toBe(true);
    expect(canTransition("under_review", "approved")).toBe(true);
    expect(canTransition("approved", "fee_due")).toBe(true);
    expect(canTransition("fee_due", "activated")).toBe(true);
  });

  it("blocks illegal jumps and terminal states", () => {
    expect(canTransition("submitted", "activated")).toBe(false);
    expect(canTransition("rejected", "approved")).toBe(false);
    expect(nextStatuses("activated")).toEqual([]);
  });

  it("recognises known status codes only", () => {
    expect(isApplicationStatus("under_review")).toBe(true);
    expect(isApplicationStatus("pending")).toBe(false);
  });
});
