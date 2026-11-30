import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";
import { authOptions } from "@/lib/auth";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    return null;
  }
  return session;
}

/** Parse a JSON body without throwing; returns `undefined` on malformed input. */
export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | undefined> {
  try {
    const body = await req.json();
    if (body === null || typeof body !== "object" || Array.isArray(body)) return undefined;
    return body as T;
  } catch {
    return undefined;
  }
}

/** True when `id` is a well-formed MongoDB ObjectId (prevents CastError 500s). */
export function isValidId(id: string) {
  return isValidObjectId(id) && /^[a-f0-9]{24}$/i.test(id);
}

/** Escape user input before using it inside a RegExp / Mongo $regex. */
export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const CONTENT_STATUSES = ["draft", "published"] as const;

/**
 * Resolve the status filter for list endpoints. Anonymous visitors only ever
 * see published content, regardless of the query string.
 */
export function statusFilter(requested: string | null, isAdmin: boolean): string | undefined {
  if (!isAdmin) return "published";
  if (requested && (CONTENT_STATUSES as readonly string[]).includes(requested)) return requested;
  return undefined;
}

export { clientIp, rateLimit } from "@/lib/rate-limit";
