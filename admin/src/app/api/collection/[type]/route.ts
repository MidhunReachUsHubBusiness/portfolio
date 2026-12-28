import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import {
  CmsError,
  createCollectionItem,
  listCollection,
  type CollectionType,
} from "@/lib/cms-service";

const VALID_COLLECTIONS = new Set<CollectionType>([
  "projects",
  "experiences",
  "education",
  "skillCategories",
  "skills",
  "learning",
  "achievements",
]);

function assertCollection(raw: string): CollectionType {
  if (!VALID_COLLECTIONS.has(raw as CollectionType)) {
    throw new CmsError("Unknown collection type", 404);
  }
  return raw as CollectionType;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(req, async () => {
    const type = assertCollection((await context.params).type);
    const items = await listCollection(type);
    return NextResponse.json({ items });
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const type = assertCollection((await context.params).type);
      const body = (await req.json()) as {
        data?: unknown;
        publishImmediately?: boolean;
      };
      const item = await createCollectionItem({
        type,
        input: body.data,
        publishImmediately: Boolean(body.publishImmediately),
        actor,
      });
      return NextResponse.json({ item }, { status: 201 });
    },
    { mutate: true },
  );
}
