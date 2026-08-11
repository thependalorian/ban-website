import { describe, it, expect } from "vitest";
import { tierRank, tierAtLeast } from "@/lib/tiers";

describe("tierRank", () => {
  it("ranks tiers in order", () => {
    expect(tierRank("student")).toBeLessThan(tierRank("individual"));
    expect(tierRank("individual")).toBeLessThan(tierRank("corporate"));
  });

  it("ranks unknown/absent tiers as 0", () => {
    expect(tierRank(undefined)).toBe(0);
    expect(tierRank(null)).toBe(0);
    expect(tierRank("vip")).toBe(0);
  });
});

describe("tierAtLeast", () => {
  it("passes when no minimum is required", () => {
    expect(tierAtLeast(undefined, null)).toBe(true);
  });

  it("enforces the minimum tier", () => {
    expect(tierAtLeast("student", "corporate")).toBe(false);
    expect(tierAtLeast("corporate", "student")).toBe(true);
    expect(tierAtLeast("individual", "individual")).toBe(true);
  });

  it("fails users with no tier when a minimum exists", () => {
    expect(tierAtLeast(null, "student")).toBe(false);
  });
});
