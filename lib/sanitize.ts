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

/**
 * Prepare sanitized article HTML for display: give every <h2> a stable id (for the
 * "On this page" TOC) and turn <sup data-cite="n"> markers into citation buttons.
 * Runs on the server so React's hydration never wipes these changes.
 */
export function prepareArticleHtml(html: string): { html: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = [];
  const used = new Set<string>();
  let out = html.replace(/<h2(?:\s+id="[^"]*")?>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").trim();
    let base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
    let id = base;
    for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  out = out.replace(/<sup data-cite="(\d{1,3})">[\s\S]*?<\/sup>/g, (_m, n: string) =>
    `<sup data-cite="${n}"><button type="button" data-cite="${n}" class="text-forest font-semibold" aria-label="Citation ${n}">[${n}]</button></sup>`
  );
  return { html: out, toc };
}
