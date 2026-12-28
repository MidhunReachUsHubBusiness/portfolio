import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import {
  CmsError,
  reorderCollectionItems,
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

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ type: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const { type } = await context.params;
      if (!VALID_COLLECTIONS.has(type as CollectionType)) {
        throw new CmsError("Unknown collection", 404);
      }
      const body = (await req.json()) as { orderedIds?: string[] };
      if (!Array.isArray(body.orderedIds)) {
        throw new CmsError("orderedIds array is required", 400);
      }
      const items = await reorderCollectionItems(
        type as CollectionType,
        body.orderedIds,
        actor,
      );
      return NextResponse.json({ items });
    },
    { mutate: true },
  );
}
