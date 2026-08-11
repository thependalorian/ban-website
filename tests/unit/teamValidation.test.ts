import { describe, it, expect } from "vitest";
import { validateTeamFields } from "@/lib/teamValidation";

describe("validateTeamFields", () => {
  it("accepts a valid member", () => {
    const { error, patch } = validateTeamFields({
      name: "Aminah Ndeulita",
      role: "Executive Director",
      bio: "Leads BAN.",
      sortOrder: 1,
    });
    expect(error).toBeUndefined();
    expect(patch).toEqual({
      name: "Aminah Ndeulita",
      role: "Executive Director",
      bio: "Leads BAN.",
      sortOrder: 1,
    });
  });

  it("rejects a too-short name", () => {
    expect(validateTeamFields({ name: "A" }).error).toMatch(/Name/);
  });

  it("rejects an overlong role", () => {
    expect(validateTeamFields({ role: "x".repeat(121) }).error).toMatch(/Role/);
  });

  it("rejects an overlong bio but allows null", () => {
    expect(validateTeamFields({ bio: "x".repeat(1001) }).error).toMatch(/Bio/);
    expect(validateTeamFields({ bio: null }).patch.bio).toBeNull();
  });

  it("bounds sortOrder to integers 0-999", () => {
    expect(validateTeamFields({ sortOrder: -1 }).error).toMatch(/Sort/);
    expect(validateTeamFields({ sortOrder: 1.5 }).error).toMatch(/Sort/);
    expect(validateTeamFields({ sortOrder: 1000 }).error).toMatch(/Sort/);
    expect(validateTeamFields({ sortOrder: 0 }).patch.sortOrder).toBe(0);
  });

  it("ignores unknown keys (no mass assignment)", () => {
    const { patch } = validateTeamFields({ name: "Valid Name", id: "hack", isAdmin: true });
    expect(Object.keys(patch)).toEqual(["name"]);
  });
});
