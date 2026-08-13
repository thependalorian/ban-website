import { describe, it, expect } from "vitest";
import { validateContentFields, CONTENT_TYPES } from "@/lib/contentValidation";
import { slugify } from "@/lib/slugify";

// Only non-DB branches are exercised here; the coverMediaId existence check
// hits Neon and is covered by e2e.
const KEYS = ["title", "summary", "body", "author", "published", "isPublished", "meta"] as const;

describe("validateContentFields", () => {
  it("accepts a valid draft and sanitizes the body", async () => {
    const { error, patch } = await validateContentFields(
      { title: "Hello World", body: "<p>ok</p><script>x()</script>", isPublished: true },
      KEYS,
    );
    expect(error).toBeUndefined();
    expect(patch.title).toBe("Hello World");
    expect(patch.body).toBe("<p>ok</p>");
    expect(patch.isPublished).toBe(true);
  });

  it("rejects short and overlong titles", async () => {
    expect((await validateContentFields({ title: "ab" }, KEYS)).error).toMatch(/Title/);
    expect((await validateContentFields({ title: "x".repeat(301) }, KEYS)).error).toMatch(/Title/);
  });

  it("rejects non-boolean isPublished", async () => {
    expect((await validateContentFields({ isPublished: "yes" }, KEYS)).error).toMatch(/isPublished/);
  });

  it("bounds summary and author lengths", async () => {
    expect((await validateContentFields({ summary: "x".repeat(2001) }, KEYS)).error).toMatch(/Summary/);
    expect((await validateContentFields({ author: "x".repeat(121) }, KEYS)).error).toMatch(/Author/);
  });

  it("allowlists meta keys and requires http(s) applyUrl", async () => {
    const bad = await validateContentFields({ meta: { applyUrl: "javascript:alert(1)" } }, KEYS);
    expect(bad.error).toMatch(/applyUrl/);

    const ok = await validateContentFields(
      { meta: { location: "Windhoek", applyUrl: "https://jobs.example.com", timing: "past", evil: "x" } },
      KEYS,
    );
    expect(ok.error).toBeUndefined();
    expect(ok.patch.meta).toEqual({
      location: "Windhoek",
      applyUrl: "https://jobs.example.com",
      timing: "past",
    });
  });

  it("only processes requested keys", async () => {
    const { patch } = await validateContentFields({ title: "Valid title", type: "hack" }, ["title"]);
    expect(Object.keys(patch)).toEqual(["title"]);
  });
});

describe("slugify", () => {
  it("normalizes to kebab-case", () => {
    expect(slugify("Hello, World! 2026")).toBe("hello-world-2026");
  });
});

describe("CONTENT_TYPES", () => {
  it("includes opportunity", () => {
    expect(CONTENT_TYPES).toContain("opportunity");
  });
});
