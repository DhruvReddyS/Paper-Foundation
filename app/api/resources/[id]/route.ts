import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { ResourceModel } from "@/lib/models";
import { resourceSchema } from "@/lib/validators";
import { fail, isValidId, ok, readJson, requireAdmin } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  const doc = await ResourceModel.findById(id).lean();
  if (!doc) return fail("Not found", 404);
  return ok(doc);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  const parsed = resourceSchema.partial().safeParse((await readJson(req)) ?? null);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid payload");
  const doc = await ResourceModel.findByIdAndUpdate(id, parsed.data, { new: true });
  if (!doc) return fail("Not found", 404);
  return ok(doc);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const { id } = await params;
  if (!isValidId(id)) return fail("Not found", 404);
  await connectDB();
  await ResourceModel.findByIdAndDelete(id);
  return ok({ deleted: true });
}
