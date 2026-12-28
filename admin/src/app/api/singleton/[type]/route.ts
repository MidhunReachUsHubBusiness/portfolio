import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import {
  CmsError,
  discardSingletonDraft,
  getSingleton,
  updateSingleton,
  type SingletonType,
} from "@/lib/cms-service";

const VALID_TYPES = new Set<SingletonType>([
  "siteSettings",
  "seoSettings",
  "hero",
  "developerWorkspace",
  "about",
  "contactSettings",
]);

function assertType(raw: string): SingletonType {
  if (!VALID_TYPES.has(raw as SingletonType)) {
    throw new CmsError("Unknown content section", 404);
  }
  return raw as SingletonType;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(req, async () => {
    const type = assertType((await context.params).type);
    const item = await getSingleton(type);
    return NextResponse.json({ item });
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const type = assertType((await context.params).type);
      const body = (await req.json()) as {
        mode?: "draft" | "publish";
        data?: unknown;
        expectedVersion?: number;
      };
      const mode = body.mode === "publish" ? "publish" : "draft";
      const result = await updateSingleton({
        type,
        mode,
        input: body.data,
        expectedVersion: body.expectedVersion,
        actor,
      });
      return NextResponse.json(result);
    },
    { mutate: true },
  );
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const type = assertType((await context.params).type);
      const item = await discardSingletonDraft(type, actor);
      return NextResponse.json({ item });
    },
    { mutate: true },
  );
}
