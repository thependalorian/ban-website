import sanitize from "sanitize-html";

// Server-side HTML sanitization for WYSIWYG output before it is persisted.
// Rendered publicly via dangerouslySetInnerHTML, so the allowlist is strict:
// no scripts, no event handlers, no javascript: URLs, ever.
export function sanitizeBody(html: string): string {
  return sanitize(html, {
    allowedTags: [
      "p", "br", "hr", "blockquote", "pre", "code",
      "h1", "h2", "h3", "h4",
      "ul", "ol", "li",
      "strong", "b", "em", "i", "u", "s",
      "a", "img", "figure", "figcaption",
      "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": [],
    },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      a: sanitize.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
    disallowedTagsMode: "discard",
  });
}
