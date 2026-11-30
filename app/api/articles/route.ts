import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ArticleModel } from "@/lib/models";
import { articleSchema } from "@/lib/validators";
import { escapeRegex, fail, ok, readJson, requireAdmin, statusFilter } from "@/lib/api";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import { readingTimeMinutes, slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
  } catch {
    return ok([]);
  }
  const sp = req.nextUrl.searchParams;
  const status = sp.get("status");
  const category = sp.get("category");
  const tag = sp.get("tag");
  const q = sp.get("q")?.trim().slice(0, 100);
  const featured = sp.get("featured");
  const limit = Math.min(Math.max(Number(sp.get("limit")) || 50, 1), 100);

  const session = await requireAdmin();
  const filter: Record<string, unknown> = {};
  const st = statusFilter(status, !!session);
  if (st) filter.status = st;
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  if (featured === "true") filter.featured = true;
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }

  const docs = await ArticleModel.find(filter)
    .sort({ featured: -1, publishedAt: -1, updatedAt: -1 })
    .limit(limit)
    .lean();

  return ok(docs);
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  await connectDB();
  const body = await readJson(req);
  if (!body) return fail("Invalid JSON body");
  body.slug = body.slug || slugify(String(body.title || ""));
  if (typeof body.body === "string") body.body = sanitizeArticleHtml(body.body);
  body.readingTimeMin = body.readingTimeMin || readingTimeMinutes(String(body.body || ""));
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid payload");
  const exists = await ArticleModel.findOne({ slug: parsed.data.slug }).lean();
  if (exists) return fail("Slug already exists", 409);
  if (parsed.data.status === "published" && !parsed.data.publishedAt) {
    parsed.data.publishedAt = new Date();
  }
  const doc = await ArticleModel.create(parsed.data);
  return ok(doc);
}
