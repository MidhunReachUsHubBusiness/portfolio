import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import {
  archiveCollectionItem,
  CmsError,
  deleteCollectionItem,
  discardCollectionDraft,
  duplicateProject,
  getCollectionItem,
  updateCollectionItem,
  type CollectionType,
} from "@/lib/cms-service";
import { connectDB } from "@portfolio/cms/db";
import {
  AchievementModel,
  EducationModel,
  ExperienceModel,
  LearningModel,
  ProjectModel,
  SkillCategoryModel,
  SkillModel,
} from "@portfolio/cms/models";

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
  context: { params: Promise<{ type: string; id: string }> },
) {
  return withAdmin(req, async () => {
    const { type: rawType, id } = await context.params;
    const type = assertCollection(rawType);
    const item = await getCollectionItem(type, id);
    return NextResponse.json({ item });
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const { type: rawType, id } = await context.params;
      const type = assertCollection(rawType);
      const body = (await req.json()) as {
        mode?: "draft" | "publish";
        data?: unknown;
        expectedVersion?: number;
      };
      const result = await updateCollectionItem({
        type,
        id,
        mode: body.mode === "publish" ? "publish" : "draft",
        input: body.data,
        expectedVersion: body.expectedVersion,
        actor,
      });
      return NextResponse.json(result);
    },
    { mutate: true },
  );
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const { type: rawType, id } = await context.params;
      const type = assertCollection(rawType);
      const body = (await req.json()) as {
        action: "discard" | "archive" | "restore_draft" | "duplicate";
      };

      if (body.action === "discard") {
        const item = await discardCollectionDraft(type, id, actor);
        return NextResponse.json({ item });
      }
      if (body.action === "archive") {
        const item = await archiveCollectionItem(type, id, actor);
        return NextResponse.json({ item });
      }
      if (body.action === "duplicate") {
        if (type !== "projects") {
          throw new CmsError("Duplication is supported for projects", 400);
        }
        const item = await duplicateProject(id, actor);
        return NextResponse.json({ item }, { status: 201 });
      }
      if (body.action === "restore_draft") {
        await connectDB();
        const modelMap = {
          projects: ProjectModel,
          experiences: ExperienceModel,
          education: EducationModel,
          skillCategories: SkillCategoryModel,
          skills: SkillModel,
          learning: LearningModel,
          achievements: AchievementModel,
        } as const;
        const doc = await modelMap[type].findById(id);
        if (!doc) throw new CmsError("Item not found", 404);
        doc.status = "draft";
        doc.updatedBy = actor.email;
        await doc.save();
        const item = await getCollectionItem(type, id);
        return NextResponse.json({ item });
      }
      throw new CmsError("Unsupported action", 400);
    },
    { mutate: true },
  );
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> },
) {
  return withAdmin(
    req,
    async (actor) => {
      const { type: rawType, id } = await context.params;
      const type = assertCollection(rawType);
      const result = await deleteCollectionItem(type, id, actor);
      return NextResponse.json(result);
    },
    { mutate: true },
  );
}
