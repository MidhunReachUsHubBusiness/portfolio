import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

function safeSecretMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.REVALIDATION_SECRET?.trim() || "";
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Revalidation secret is not configured" },
      { status: 500 },
    );
  }

  const headerSecret =
    req.headers.get("x-revalidation-secret")?.trim() ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!safeSecretMatch(headerSecret, expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { tags?: string[] };
  const tags = Array.isArray(body.tags) && body.tags.length > 0
    ? body.tags
    : ["portfolio"];

  for (const tag of new Set(["portfolio", ...tags])) {
    revalidateTag(tag, { expire: 0 });
  }
  revalidatePath("/", "layout");
  revalidatePath("/[section]", "page");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");

  return NextResponse.json({
    revalidated: true,
    tags,
    timestamp: Date.now(),
  });
}
