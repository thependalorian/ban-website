import { describe, expect, it } from "vitest";
import { parseFeeAmount, parseFeeInteger } from "@/lib/memberships/fee";

describe("parseFeeAmount", () => {
  it("allows zero for scholarship/waive", () => {
    expect(parseFeeAmount(0)).toBe("0.00");
    expect(parseFeeAmount("0")).toBe("0.00");
    expect(parseFeeInteger(0)).toBe(0);
  });

  it("rejects negatives and invalid values", () => {
    expect(parseFeeAmount(-1)).toBeNull();
    expect(parseFeeAmount("abc")).toBeNull();
    expect(parseFeeAmount("")).toBeNull();
  });

  it("formats positive amounts", () => {
    expect(parseFeeAmount(300)).toBe("300.00");
    expect(parseFeeInteger("199.4")).toBe(199);
  });
});
