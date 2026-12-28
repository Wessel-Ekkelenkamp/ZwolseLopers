// lib/sanitize.ts
import sanitizeHtml from "sanitize-html";

const POST_OPTIONS = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "strong", "em", "s", "code", "pre", "blockquote",
    "ul", "ol", "li",
    "a", "img", "figure", "figcaption",
    "br", "hr", "div", "span",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "class"],
    img: ["src", "alt", "width", "height", "class"],
    "*": ["class"],
  },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
} satisfies sanitizeHtml.IOptions;

export function sanitizePost(content: string | null | undefined) {
  return sanitizeHtml(content ?? "", POST_OPTIONS);
}

// For post cards. The whole card is a link, and HTML doesn't allow links inside links:
// the browser would restructure the markup and break hydration. Keeps the link text.
export function sanitizePostPreview(content: string | null | undefined) {
  return sanitizeHtml(content ?? "", {
    ...POST_OPTIONS,
    allowedTags: POST_OPTIONS.allowedTags.filter((tag) => tag !== "a"),
  });
}
