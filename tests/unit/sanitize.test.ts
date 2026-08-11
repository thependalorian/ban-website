import { describe, it, expect } from "vitest";
import { sanitizeBody } from "@/lib/sanitize";

describe("sanitizeBody", () => {
  it("strips script tags", () => {
    expect(sanitizeBody('<p>hi</p><script>alert(1)</script>')).toBe("<p>hi</p>");
  });

  it("strips event handlers", () => {
    const out = sanitizeBody('<img src="https://x.test/a.png" onerror="alert(1)" alt="a">');
    expect(out).not.toContain("onerror");
    expect(out).toContain("src");
  });

  it("removes javascript: URLs", () => {
    const out = sanitizeBody('<a href="javascript:alert(1)">x</a>');
    expect(out).not.toContain("javascript:");
  });

  it("keeps allowlisted formatting", () => {
    const html = "<h2>T</h2><ul><li><strong>b</strong> and <em>i</em></li></ul><blockquote>q</blockquote>";
    expect(sanitizeBody(html)).toBe(html);
  });

  it("adds rel=noopener noreferrer to links", () => {
    const out = sanitizeBody('<a href="https://x.test">x</a>');
    expect(out).toContain('rel="noopener noreferrer"');
  });

  it("discards unknown tags but keeps their text", () => {
    expect(sanitizeBody("<marquee>hello</marquee>")).toBe("hello");
  });
});
