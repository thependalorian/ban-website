import { describe, it, expect } from "vitest";
import { APPLICATION_STATUS_CODES, CRM_ACTIVITY_CODES } from "@/lib/applications/catalog";
import { FALLBACK_CATALOG } from "@/lib/applications/catalogShape";
import { catalogFromRows } from "@/lib/applications/catalogShape";
import { isApplicationStatus } from "@/lib/applications/status";

describe("application catalog", () => {
  it("does not use an unused draft status", () => {
    expect(APPLICATION_STATUS_CODES).not.toContain("draft");
    expect(FALLBACK_CATALOG.applicationStatuses.some((item) => item.code === "draft")).toBe(false);
    expect(isApplicationStatus("draft")).toBe(false);
  });

  it("aligns activity codes with the type_definition seed", () => {
    expect([...CRM_ACTIVITY_CODES]).toEqual([
      "note",
      "call",
      "email",
      "review",
      "status_change",
      "document_request",
    ]);
    expect(FALLBACK_CATALOG.activityKinds.map((item) => item.code)).toEqual([...CRM_ACTIVITY_CODES]);
  });

  it("prefers type_definition rows over the fallback for a domain", () => {
    const catalog = catalogFromRows([
      { domain: "persona", code: "Student", label: "Student", sortOrder: 1 },
      { domain: "persona", code: "Fellow", label: "Fellow", sortOrder: 2 },
    ]);
    expect(catalog.personas).toEqual([
      { code: "Student", label: "Student" },
      { code: "Fellow", label: "Fellow" },
    ]);
    expect(catalog.industries).toEqual(FALLBACK_CATALOG.industries);
  });
});
