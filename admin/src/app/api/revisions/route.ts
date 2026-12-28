import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { CmsError, restoreRevision } from "@/lib/cms-service";
import { connectDB } from "@portfolio/cms/db";
import { RevisionModel } from "@portfolio/cms/models";

export async function GET(req: NextRequest) {
  return withAdmin(req, async () => {
    await connectDB();
    const entityType = req.nextUrl.searchParams.get("entityType");
    const entityId = req.nextUrl.searchParams.get("entityId");
    const limit = Math.min(
      100,
      Math.max(1, Number(req.nextUrl.searchParams.get("limit") || 40)),
    );
    const filter: Record<string, unknown> = {};
    if (entityType) filter.entityType = entityType;
    if (entityId) filter.entityId = entityId;

    const docs = await RevisionModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      revisions: docs.map((d) => ({
        id: String(d._id),
        entityType: d.entityType,
        entityId: d.entityId,
        entityLabel: d.entityLabel,
        action: d.action,
        version: d.version,
        note: d.note || "",
        snapshot: d.snapshot,
        createdByEmail: d.createdByEmail,
        createdAt: d.createdAt.toISOString(),
      })),
    });
  });
}

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      const body = (await req.json()) as {
        revisionId?: string;
        publishImmediately?: boolean;
      };
      if (!body.revisionId) {
        throw new CmsError("revisionId is required", 400);
      }
      const result = await restoreRevision({
        revisionId: body.revisionId,
        publishImmediately: Boolean(body.publishImmediately),
        actor,
      });
      return NextResponse.json({ restored: true, result });
    },
    { mutate: true },
  );
}
