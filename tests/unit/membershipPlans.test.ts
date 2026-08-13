import { describe, expect, it } from "vitest";
import {
  FALLBACK_PLANS,
  planAtLeast,
  planForCode,
  planLabel,
  plansForApplicationType,
  publishedPlans,
  validatePlanForApplication,
} from "@/lib/memberships/plans";

describe("membership plans", () => {
  it("filters plans by application type", () => {
    const associate = plansForApplicationType(FALLBACK_PLANS, "associate");
    expect(associate.every((p) => p.meta.application_types.includes("associate"))).toBe(true);
    expect(associate.length).toBeGreaterThan(0);
  });

  it("returns published plans only", () => {
    const published = publishedPlans(FALLBACK_PLANS);
    expect(published.every((p) => p.meta.published)).toBe(true);
    expect(published).toHaveLength(0);
  });

  it("resolves plan labels", () => {
    expect(planLabel(FALLBACK_PLANS, "associate_standard")).toContain("Individual");
    expect(planForCode(FALLBACK_PLANS, "missing")).toBeUndefined();
  });

  it("validates plan against application type", () => {
    const ok = validatePlanForApplication(FALLBACK_PLANS, "associate_standard", "associate");
    expect(ok.ok).toBe(true);
    const bad = validatePlanForApplication(FALLBACK_PLANS, "corporate_standard", "associate");
    expect(bad.ok).toBe(false);
  });

  it("ranks plans by sort order for gating", () => {
    expect(planAtLeast(FALLBACK_PLANS, "corporate_standard", "associate_student")).toBe(true);
    expect(planAtLeast(FALLBACK_PLANS, "associate_student", "corporate_standard")).toBe(false);
  });
});
