import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ArticleModel } from "@/lib/models";
import { articleSchema } from "@/lib/validators";
import { fail, isValidId, ok, readJson, requireAdmin } from "@/lib/api";
import { readingTimeMinutes } from "@/lib/utils";
import { sanitizeArticleHtml } from "@/lib/sanitize";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  const doc = await ArticleModel.findById(id).lean();
  if (!doc) return fail("Not found", 404);
  return ok(doc);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  const body = await readJson(req);
  if (!body) return fail("Invalid JSON body");
  if (typeof body.body === "string") {
    body.body = sanitizeArticleHtml(body.body);
    body.readingTimeMin = readingTimeMinutes(body.body as string);
  }
  const parsed = articleSchema.partial().safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid payload");
  const data = parsed.data as Record<string, unknown>;
  if (data.status === "published") {
    const existing = await ArticleModel.findById(id).lean();
    if (existing && !existing.publishedAt) data.publishedAt = new Date();
  }
  const doc = await ArticleModel.findByIdAndUpdate(id, data, { new: true });
  if (!doc) return fail("Not found", 404);
  return ok(doc);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  await ArticleModel.findByIdAndDelete(id);
  return ok({ deleted: true });
}
