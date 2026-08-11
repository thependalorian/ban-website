import { describe, it, expect, vi, afterEach } from "vitest";
import { rateLimited, clientIp } from "@/lib/rateLimit";

afterEach(() => vi.useRealTimers());

describe("rateLimited", () => {
  it("allows requests under the limit", () => {
    for (let i = 0; i < 5; i++) {
      expect(rateLimited("t1:under", 5)).toBe(false);
    }
  });

  it("blocks the request over the limit", () => {
    for (let i = 0; i < 5; i++) rateLimited("t2:over", 5);
    expect(rateLimited("t2:over", 5)).toBe(true);
  });

  it("isolates buckets per key", () => {
    for (let i = 0; i < 5; i++) rateLimited("t3:a", 5);
    expect(rateLimited("t3:b", 5)).toBe(false);
  });

  it("resets after the window expires", () => {
    vi.useFakeTimers();
    for (let i = 0; i < 5; i++) rateLimited("t4:window", 5);
    expect(rateLimited("t4:window", 5)).toBe(true);
    vi.advanceTimersByTime(61_000);
    expect(rateLimited("t4:window", 5)).toBe(false);
  });
});

describe("clientIp", () => {
  it("takes the first hop of x-forwarded-for", () => {
    const req = new Request("https://x.test", {
      headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1" },
    });
    expect(clientIp(req)).toBe("203.0.113.7");
  });

  it("falls back when no header present", () => {
    expect(clientIp(new Request("https://x.test"))).toBe("unknown");
  });
});
