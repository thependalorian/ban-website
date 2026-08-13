import { describe, expect, it } from "vitest";
import { FALLBACK_PLANS, planAtLeast, planRank } from "@/lib/memberships/plans";

describe("planRank", () => {
  it("ranks plans by sort order", () => {
    expect(planRank(FALLBACK_PLANS, "associate_student")).toBeLessThan(planRank(FALLBACK_PLANS, "associate_standard"));
  });

  it("ranks unknown/absent plans as 0", () => {
    expect(planRank(FALLBACK_PLANS, undefined)).toBe(0);
  });
});

describe("planAtLeast", () => {
  it("allows access when no minimum is set", () => {
    expect(planAtLeast(FALLBACK_PLANS, undefined, null)).toBe(true);
  });

  it("compares plan sort order", () => {
    expect(planAtLeast(FALLBACK_PLANS, "corporate_standard", "associate_student")).toBe(true);
    expect(planAtLeast(FALLBACK_PLANS, "associate_student", "corporate_standard")).toBe(false);
    expect(planAtLeast(FALLBACK_PLANS, "associate_standard", "associate_standard")).toBe(true);
  });
});
