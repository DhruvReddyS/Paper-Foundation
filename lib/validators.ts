import { z } from "zod";

// Absolute http(s) URL only — rejects javascript:, data:, etc.
const httpUrl = z
  .string()
  .max(2048)
  .url()
  .refine((u) => /^https?:\/\//i.test(u), { message: "URL must start with http:// or https://" });
const optionalHttpUrl = httpUrl.or(z.literal("")).optional().default("");
const tagList = z.array(z.string().max(60)).max(30).default([]);

const ArticleCategory = z.enum([
  "forests",
  "recycling",
  "digital-vs-paper",
  "industry",
  "circularity",
  "policy",
  "research",
]);

export const referenceSchema = z.object({
  title: z.string().min(2).max(500),
  org: z.string().min(2).max(200),
  url: httpUrl,
  note: z.string().max(1000).optional().default(""),
});

export const articleSchema = z.object({
  title: z.string().min(4).max(300),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  category: ArticleCategory,
  author: z.string().max(120).default("Paper Foundation Editorial"),
  coverImage: z
    .object({
      url: optionalHttpUrl,
      publicId: z.string().max(300).optional().default(""),
      alt: z.string().max(300).optional().default(""),
    })
    .optional(),
  excerpt: z.string().min(20).max(400),
  body: z.string().min(40).max(500_000),
  references: z.array(referenceSchema).max(200).default([]),
  tags: tagList,
  quickRead: z.boolean().default(false),
  featured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  publishedAt: z.string().datetime().optional().or(z.date().optional()),
  seo: z
    .object({
      title: z.string().max(200).optional().default(""),
      description: z.string().max(400).optional().default(""),
      ogImage: optionalHttpUrl,
    })
    .optional(),
  readingTimeMin: z.number().int().positive().max(600).default(5),
});

export const mythSchema = z.object({
  myth: z.string().min(4).max(500),
  fact: z.string().min(4).max(1000),
  explanation: z.string().min(20).max(10_000),
  category: z.enum([
    "forests",
    "recycling",
    "digital-vs-paper",
    "industry",
    "circularity",
  ]),
  sources: z
    .array(z.object({ org: z.string().max(200), url: httpUrl }))
    .max(50)
    .default([]),
  status: z.enum(["draft", "published"]).default("draft"),
  featured: z.boolean().default(false),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
});

export const resourceSchema = z.object({
  title: z.string().min(4).max(300),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  type: z.enum(["report", "guide", "infographic", "dataset", "policy"]),
  org: z.string().min(2).max(200),
  year: z.number().int().min(1900).max(2100).optional(),
  fileUrl: httpUrl,
  fileSize: z.string().max(40).optional().default(""),
  thumbnail: optionalHttpUrl,
  summary: z.string().min(20).max(5000),
  tags: tagList,
  status: z.enum(["draft", "published"]).default("draft"),
});

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  org: z.string().max(200).optional().default(""),
  type: z.enum(["partnership", "press", "general", "volunteer", "research"]).default("general"),
  message: z.string().min(10).max(4000),
  // honeypot
  website: z.string().max(0).optional(),
});

export const subscriberSchema = z.object({
  email: z.string().trim().email().max(254),
  source: z.string().max(60).optional().default("homepage"),
  consent: z.literal(true),
});

export const bulkActionSchema = z.object({
  ids: z.array(z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id")).min(1).max(500),
  action: z.enum(["publish", "unpublish", "delete", "feature", "unfeature"]),
});
