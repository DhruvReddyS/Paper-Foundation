import sanitizeHtml from "sanitize-html";

/** Allow-list matching what the Tiptap editor (StarterKit + Link + Superscript) produces. */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr",
    "h2", "h3", "h4",
    "strong", "b", "em", "i", "s", "u", "code", "pre",
    "blockquote", "ul", "ol", "li",
    "a", "sup", "sub",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    sup: ["data-cite"],
    h2: ["id"],
    h3: ["id"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, rel: "noopener noreferrer", ...(attribs.target ? { target: "_blank" } : {}) },
    }),
  },
};

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html || "", OPTIONS);
}

/** True only for absolute http(s) URLs — blocks javascript:, data:, etc. */
export function isHttpUrl(u: string | undefined | null): boolean {
  if (!u) return false;
  try {
    const p = new URL(u).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
}

/** Serialize JSON for embedding inside a <script> tag without allowing breakout. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(new RegExp("\\u2028", "g"), "\\u2028")
    .replace(new RegExp("\\u2029", "g"), "\\u2029");
}
